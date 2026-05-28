'use client';

import { useEffect, useRef, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

// ─── Types ────────────────────────────────────────────────────────────────────

type NetworkProfile = 'LTE' | '5G' | 'WIFI' | 'EDGE' | 'OFFLINE';
type SOSContactChannelState = 'pending' | 'sent' | 'failed';

interface EmergencyContact {
  name: string;
  phone: string;
  email: string;
}

interface TelemetryConfig {
  tripId: string;
  passengerId: string;
  operatorId: string;
  intervalMs?: number; // default 5000
}

interface SOSPayload {
  tripId: string;
  passengerId: string;
  passengerName: string;
  operatorId: string;
  audioTrackingActive: boolean;
  videoTrackingActive: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveNetworkProfile(): NetworkProfile {
  if (typeof navigator === 'undefined') return 'OFFLINE';
  const conn = (navigator as Navigator & {
    connection?: { effectiveType?: string; type?: string };
  }).connection;
  if (!conn) return 'LTE';
  const et = conn.effectiveType ?? '';
  const t = conn.type ?? '';
  if (t === 'wifi') return 'WIFI';
  if (et === '4g') return 'LTE';
  if (et === '3g' || et === '2g') return 'EDGE';
  if (et === 'slow-2g') return 'EDGE';
  return 'LTE';
}

function computeBearing(prev: GeolocationCoordinates, curr: GeolocationCoordinates): number {
  const φ1 = (prev.latitude * Math.PI) / 180;
  const φ2 = (curr.latitude * Math.PI) / 180;
  const Δλ = ((curr.longitude - prev.longitude) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function computeSpeedKmh(
  prev: GeolocationCoordinates,
  curr: GeolocationCoordinates,
  elapsedMs: number,
): number {
  if (curr.speed !== null && curr.speed !== undefined) return curr.speed * 3.6;
  const R = 6371000;
  const dLat = ((curr.latitude - prev.latitude) * Math.PI) / 180;
  const dLng = ((curr.longitude - prev.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((prev.latitude * Math.PI) / 180) *
      Math.cos((curr.latitude * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const distM = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (distM / (elapsedMs / 1000)) * 3.6;
}

/** Integrity score 0–100: degrades with low accuracy, weak signal, and EDGE/OFFLINE network */
function computeIntegrityScore(
  accuracyM: number,
  signalDbm: number,
  network: NetworkProfile,
): number {
  const accScore = Math.max(0, 40 - accuracyM / 2.5); // 40 pts max
  const sigScore = Math.max(0, Math.min(40, (signalDbm + 120) * 0.4)); // 40 pts max
  const netBonus: Record<NetworkProfile, number> = {
    '5G': 20, LTE: 15, WIFI: 18, EDGE: 5, OFFLINE: 0,
  };
  return Math.min(100, Math.round(accScore + sigScore + netBonus[network]));
}

function resolveSignalStrengthDbm(): number {
  const conn = (navigator as Navigator & {
    connection?: { effectiveType?: string };
  }).connection;
  const et = conn?.effectiveType ?? '4g';
  const map: Record<string, number> = { '4g': -75, '3g': -90, '2g': -105, 'slow-2g': -115 };
  return map[et] ?? -80;
}

async function resolveBatteryPct(): Promise<number> {
  try {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number }>;
    };
    if (nav.getBattery) {
      const bat = await nav.getBattery();
      return Math.round(bat.level * 100);
    }
  } catch {
    // API unavailable
  }
  return 100;
}

// ─── Emergency Contact Invariant ──────────────────────────────────────────────

/** Fetches and validates exactly 3 emergency contacts for a passenger */
async function resolveEmergencyContacts(
  passengerId: string,
): Promise<EmergencyContact[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('emergency_contacts')
    .select('name, phone, email')
    .eq('passenger_id', passengerId)
    .limit(3);

  if (error || !data || data.length < 3) {
    throw new Error(
      `EMERGENCY_CONTACT_INVARIANT_VIOLATION: passenger ${passengerId} has ${data?.length ?? 0}/3 contacts`,
    );
  }

  return data.slice(0, 3) as EmergencyContact[];
}

// ─── SOS Broadcast ────────────────────────────────────────────────────────────

export async function broadcastSOS(payload: SOSPayload): Promise<void> {
  const supabase = createClient();

  // Enforce exactly 3 emergency contacts criterion before payload delivery
  const contacts = await resolveEmergencyContacts(payload.passengerId);

  const position = await new Promise<GeolocationPosition>((res, rej) =>
    navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 8000 }),
  );

  const channelMatrix: Record<string, SOSContactChannelState> = {
    sms: 'pending',
    email: 'pending',
    voice: 'pending',
  };

  await supabase.from('sos_escalations').insert({
    passenger_id: payload.passengerId,
    passenger_name: payload.passengerName,
    trip_id: payload.tripId,
    operator_id: payload.operatorId,
    triggered_at: new Date().toISOString(),
    status: 'active',
    contact_channels: channelMatrix,
    last_known_lat: position.coords.latitude,
    last_known_lng: position.coords.longitude,
    emergency_contacts: contacts,
    media_state: {
      audio_active: payload.audioTrackingActive,
      video_active: payload.videoTrackingActive,
    },
  });
}

// ─── Telemetry Loop Hook ──────────────────────────────────────────────────────

export function useTelemetry(config: TelemetryConfig | null) {
  const supabase = createClient();
  const prevCoords = useRef<GeolocationCoordinates | null>(null);
  const prevTimestamp = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const transmitPing = useCallback(async () => {
    if (!config) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { coords, timestamp } = position;
        const network = resolveNetworkProfile();
        const signalDbm = resolveSignalStrengthDbm();
        const batteryPct = await resolveBatteryPct();

        const speedKmh =
          prevCoords.current && prevTimestamp.current
            ? computeSpeedKmh(prevCoords.current, coords, timestamp - prevTimestamp.current)
            : (coords.speed ?? 0) * 3.6;

        const bearingDeg =
          prevCoords.current
            ? computeBearing(prevCoords.current, coords)
            : coords.heading ?? 0;

        const integrityScore = computeIntegrityScore(coords.accuracy, signalDbm, network);

        await supabase.from('location_pings').insert({
          trip_id: config.tripId,
          passenger_id: config.passengerId,
          operator_id: config.operatorId,
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy_meters: coords.accuracy,
          speed_kmh: Math.max(0, speedKmh),
          bearing_deg: Math.round(bearingDeg),
          altitude_m: coords.altitude ?? 0,
          network,
          battery_pct: batteryPct,
          signal_strength_dbm: signalDbm,
          integrity_score: integrityScore,
          pinged_at: new Date(timestamp).toISOString(),
        });

        prevCoords.current = coords;
        prevTimestamp.current = timestamp;
      },
      (err) => {
        console.error('[useTelemetry] geolocation error:', err.code, err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 3000 },
    );
  }, [config, supabase]);

  useEffect(() => {
    if (!config) return;

    transmitPing();
    intervalRef.current = setInterval(transmitPing, config.intervalMs ?? 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [config, transmitPing]);
}
