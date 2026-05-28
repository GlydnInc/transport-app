import { createClient } from '@/lib/supabase/client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PropulsionClass = 'HYBRID' | 'COMBUSTION' | 'ELECTRIC';
export type VehicleStatus   = 'AVAILABLE' | 'ENGAGED' | 'OFFLINE' | 'MAINTENANCE';
export type DispatchStatus  = 'DISPATCHED' | 'QUEUED' | 'FAILED' | 'BUFFERED';

export interface VehicleProfile {
  vehicleId: string;
  operatorId: string;
  propulsion: PropulsionClass;
  lat: number;
  lng: number;
  status: VehicleStatus;
  stateOfChargePerct: number | null;
  estimatedRangeKm:   number | null;
  fuelLevelPerct:     number | null;
  fuelRangeKm:        number | null;
  currentSpeedKmh:    number;
  tripAcceptanceRate: number;
  starRating:         number;
  lastSeenAt:         string;
}

export interface DispatchRequest {
  requestId:      string;
  passengerId:    string;
  pickupLat:      number;
  pickupLng:      number;
  dropoffLat:     number;
  dropoffLng:     number;
  requestedAt:    string;
}

export interface DispatchResult {
  requestId:    string;
  vehicleId:    string;
  operatorId:   string;
  score:        number;
  distanceKm:   number;
  etaSeconds:   number;
  status:       DispatchStatus;
  buffered:     boolean;
}

// ─── Haversine Distance ───────────────────────────────────────────────────────

function haversineKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Hybrid Scoring Engine ────────────────────────────────────────────────────

function scoreVehicle(vehicle: VehicleProfile, pickupLat: number, pickupLng: number): number {
  let score = 0;

  // 1. Propulsion class premium (Hybrid fleet priority optimization)
  if (vehicle.propulsion === 'HYBRID') {
    score += 250;
  } else if (vehicle.propulsion === 'ELECTRIC') {
    score += 100;
  }

  // 2. Energy headroom (200 pts)
  const energyPct =
    vehicle.propulsion === 'COMBUSTION'
      ? (vehicle.fuelLevelPerct ?? 0)
      : (vehicle.stateOfChargePerct ?? 0);
  score += (energyPct / 100) * 200;

  // 3. Proximity to pickup (300 pts)
  const distKm = haversineKm(vehicle.lat, vehicle.lng, pickupLat, pickupLng);
  const proximityScore = Math.max(0, 300 * (1 - distKm / 20));
  score += proximityScore;

  // 4. Driver quality (150 pts)
  score += (vehicle.starRating / 5) * 90;
  score += vehicle.tripAcceptanceRate * 60;

  // 5. Recency penalty (100 pts)
  const staleSecs = (Date.now() - new Date(vehicle.lastSeenAt).getTime()) / 1000;
  const recencyScore = Math.max(0, 100 * (1 - staleSecs / 300));
  score += recencyScore;

  return Math.round(score);
}

// ─── ETA Estimate ─────────────────────────────────────────────────────────────

function estimateEtaSeconds(distKm: number, avgSpeedKmh = 28): number {
  return Math.round((distKm / avgSpeedKmh) * 3600);
}

// ─── Offline Recovery Buffer State Machine ────────────────────────────────────

interface BufferedDispatch {
  result:      DispatchResult;
  vehicle:     VehicleProfile;
  request:     DispatchRequest;
  queuedAt:    number;
}

const offlineBuffer: BufferedDispatch[] = [];
let   flushInProgress = false;

async function flushOfflineBuffer(): Promise<void> {
  if (flushInProgress || offlineBuffer.length === 0) return;
  flushInProgress = true;

  const supabase = createClient();
  const batch = [...offlineBuffer].sort((a, b) => a.queuedAt - b.queuedAt);

  for (const entry of batch) {
    try {
      await supabase.from('dispatch_assignments').insert({
        request_id:   entry.result.requestId,
        vehicle_id:   entry.result.vehicleId,
        operator_id:  entry.result.operatorId,
        score:        entry.result.score,
        distance_km:  entry.result.distanceKm,
        eta_seconds:  entry.result.etaSeconds,
        status:       'DISPATCHED',
        buffered:     true,
        dispatched_at: new Date().toISOString(),
        originally_queued_at: new Date(entry.queuedAt).toISOString(),
      });

      const idx = offlineBuffer.findIndex(
        (e) => e.result.requestId === entry.result.requestId,
      );
      if (idx !== -1) offlineBuffer.splice(idx, 1);
    } catch {
      break;
    }
  }

  flushInProgress = false;
}

if (typeof window !== 'undefined') {
  setInterval(flushOfflineBuffer, 15000);
  window.addEventListener('online', flushOfflineBuffer);
}

// ─── Primary Dispatch Allocator ───────────────────────────────────────────────

export async function allocateVehicle(
  request: DispatchRequest,
  candidateVehicles: VehicleProfile[],
): Promise<DispatchResult | null> {
  const supabase = createClient();

  const eligible = candidateVehicles.filter((v) => {
    if (v.status !== 'AVAILABLE') return false;
    const energy =
      v.propulsion === 'COMBUSTION'
        ? (v.fuelLevelPerct ?? 0)
        : (v.stateOfChargePerct ?? 0);
    return energy > 15;
  });

  if (eligible.length === 0) return null;

  const ranked = eligible
    .map((v) => ({
      vehicle: v,
      score:   scoreVehicle(v, request.pickupLat, request.pickupLng),
      distKm:  haversineKm(v.lat, v.lng, request.pickupLat, request.pickupLng),
    }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];

  const result: DispatchResult = {
    requestId:  request.requestId,
    vehicleId:  best.vehicle.vehicleId,
    operatorId: best.vehicle.operatorId,
    score:      best.score,
    distanceKm: parseFloat(best.distKm.toFixed(2)),
    etaSeconds: estimateEtaSeconds(best.distKm),
    status:     'DISPATCHED',
    buffered:   false,
  };

  try {
    const { error } = await supabase.from('dispatch_assignments').insert({
      request_id:    result.requestId,
      vehicle_id:    result.vehicleId,
      operator_id:   result.operatorId,
      score:         result.score,
      distance_km:   result.distanceKm,
      eta_seconds:   result.etaSeconds,
      status:        result.status,
      buffered:      false,
      dispatched_at: new Date().toISOString(),
    });

    if (error) throw error;
    return result;
  } catch {
    result.status  = 'BUFFERED';
    result.buffered = true;

    offlineBuffer.push({
      result,
      vehicle: best.vehicle,
      request,
      queuedAt: Date.now(),
    });

    return result;
  }
}

export function rankCandidates(
  candidates: VehicleProfile[],
  pickupLat: number,
  pickupLng: number,
): Array<VehicleProfile & { score: number; distanceKm: number; etaSeconds: number }> {
  return candidates
    .map((v) => {
      const distKm = haversineKm(v.lat, v.lng, pickupLat, pickupLng);
      return {
        ...v,
        score:      scoreVehicle(v, pickupLat, pickupLng),
        distanceKm: parseFloat(distKm.toFixed(2)),
        etaSeconds: estimateEtaSeconds(distKm),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function getOfflineBufferSnapshot() { return [...offlineBuffer]; }
export function manualFlushBuffer() { return flushOfflineBuffer(); }
