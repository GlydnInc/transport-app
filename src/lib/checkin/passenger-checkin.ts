// src/lib/checkin/passenger-checkin.ts
// Cruiser (passenger) check-in — SHARE bookings only
// Window: opens 12H before departure, closes 2H before departure (LOCKED)
// SOC < 40% blocks clearance per GLYDN_13_STATE_MACHINES_v2

import { createClient } from '@/lib/supabase/server';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CruiserCheckinInput {
  dispatch_id: string;
  cruiser_id: string;
  coordinates?: { lat: number; lng: number };
}

export interface CruiserCheckinResult {
  success: boolean;
  checked_in_at?: string;
  error?: string;
  outside_geofence?: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CHECKIN_OPEN_HOURS  = 12;  // opens 12H before departure (LOCKED)
const CHECKIN_CLOSE_HOURS = 2;   // closes 2H before departure (LOCKED)
const SOC_MIN_PCT         = 40;  // minimum state-of-charge % for clearance
const GEOFENCE_RADIUS_M   = 500; // 500 m radius around terminal

// ─── Haversine distance (metres) ─────────────────────────────────────────────

function haversineMetres(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export async function processPassengerCheckin(
  input: CruiserCheckinInput,
): Promise<CruiserCheckinResult> {
  const supabase = createClient();

  // ── Step 1: Resolve dispatch + vehicle SOC + terminal coords ─────────────────
  const { data: dispatch, error: dispatchErr } = await (supabase as any)
    .from('dispatches')
    .select(
      `id, departure_at, status, booking_type,
       vehicle:vehicles(id, soc_pct),
       terminal:terminals(id, lat, lng)`,
    )
    .eq('id', input.dispatch_id)
    .single();

  if (dispatchErr || !dispatch) {
    return { success: false, error: 'Dispatch not found' };
  }

  // ── Step 2: SHARE-only gate ───────────────────────────────────────────────────
  if (dispatch.booking_type !== 'SHARED') {
    return { success: false, error: 'Check-in is only available for SHARE bookings' };
  }

  // ── Step 3: Confirm cruiser has an active booking on this dispatch ────────────
  const { data: booking, error: bookingErr } = await (supabase as any)
    .from('bookings')
    .select('id, status, checkin_at')
    .eq('dispatch_id', input.dispatch_id)
    .eq('cruiser_id', input.cruiser_id)
    .in('status', ['CONFIRMED', 'CHECKED_IN'])
    .maybeSingle();

  if (bookingErr || !booking) {
    return {
      success: false,
      error: 'No confirmed booking found for this cruiser on this dispatch',
    };
  }

  if (booking.checkin_at) {
    return { success: false, error: 'Already checked in' };
  }

  // ── Step 4: Check-in window gate [departure − 12H, departure − 2H) ───────────
  const now        = new Date();
  const departure  = new Date(dispatch.departure_at);
  const windowOpen  = new Date(departure.getTime() - CHECKIN_OPEN_HOURS  * 3_600_000);
  const windowClose = new Date(departure.getTime() - CHECKIN_CLOSE_HOURS * 3_600_000);

  if (now < windowOpen) {
    return {
      success: false,
      error: `Check-in opens ${CHECKIN_OPEN_HOURS} hours before departure`,
    };
  }
  if (now >= windowClose) {
    return {
      success: false,
      error: `Check-in closed ${CHECKIN_CLOSE_HOURS} hours before departure`,
    };
  }

  // ── Step 5: SOC gate — blocks clearance if SOC < 40% ─────────────────────────
  const soc: number | null = dispatch.vehicle?.soc_pct ?? null;
  if (soc !== null && soc < SOC_MIN_PCT) {
    return {
      success: false,
      error: `Vehicle state-of-charge (${soc}%) is below the minimum ${SOC_MIN_PCT}% required for clearance`,
    };
  }

  // ── Step 6: Optional geofence check ──────────────────────────────────────────
  if (input.coordinates && dispatch.terminal?.lat && dispatch.terminal?.lng) {
    const distM = haversineMetres(
      input.coordinates.lat,
      input.coordinates.lng,
      Number(dispatch.terminal.lat),
      Number(dispatch.terminal.lng),
    );
    if (distM > GEOFENCE_RADIUS_M) {
      return {
        success: false,
        error: `You must be within ${GEOFENCE_RADIUS_M} m of the terminal to check in`,
        outside_geofence: true,
      };
    }
  }

  // ── Step 7: Persist check-in ──────────────────────────────────────────────────
  const checkedInAt = now.toISOString();

  const { error: updateErr } = await (supabase as any)
    .from('bookings')
    .update({
      status: 'CHECKED_IN',
      checkin_at: checkedInAt,
    })
    .eq('id', booking.id);

  if (updateErr) {
    return { success: false, error: 'Failed to persist check-in' };
  }

  // Audit log — non-blocking, silent on failure
  void (supabase as any)
    .from('booking_audit_log')
    .insert({
      booking_id: booking.id,
      actor_id:   input.cruiser_id,
      actor_role: 'passenger',
      event:      'CRUISER_CHECKED_IN',
      meta: {
        dispatch_id:  input.dispatch_id,
        coordinates:  input.coordinates ?? null,
        soc_pct:      soc,
      },
    });

  return { success: true, checked_in_at: checkedInAt };
}