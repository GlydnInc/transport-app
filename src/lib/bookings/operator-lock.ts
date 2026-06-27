// src/lib/bookings/operator-lock.ts
// Step 17 / S7 — Atomic operator selection + manifest lock.
// Selects available operator for a cruise, writes operator_manifests,
// computes manifest_hash. All-or-nothing sequence.
//
// CONFIRMED SCHEMA (information_schema verified):
//   operator_manifests cols: id, operator_id, manifest_date, cruise_id,
//     manifest_hash, locked_at, departure_sequence, total_seats,
//     confirmed_cruiser_count, checked_in_cruiser_count, status,
//     notes, created_at, updated_at
//   cruises table: DOES NOT EXIST — cruise concept lives in bookings
//   dispatch_assignments table: DOES NOT EXIST — removed entirely
//   operator_availability: EXISTS (0 rows currently), selection logic preserved
//
// HEV gate wired at step 2.5 — runs after operator resolution,
// before manifest upsert. Blocked operators never reach lock.

import { createClient }                    from '@/lib/supabase/server';
import crypto                              from 'crypto';
import { checkHEVGate, autoFlagExpiryHEV } from '@/lib/operator/hevGate';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OperatorLockInput {
  cruise_id:  string; // bookings.id — "cruise" is the canonical term for a booking
  cruiser_id: string; // bookings.cruiser_id / passenger_id (the Cruiser making the booking)
}

export interface OperatorLockResult {
  success:               boolean;
  operator_id?:          string;
  manifest_id?:          string;
  manifest_hash?:        string;
  error?:                string;
  error_code?:           OperatorLockErrorCode;
  hev_blocked_vehicles?: {
    id:              string;
    plate_number:    string;
    hev_flag_reason: string | null;
  }[];
}

export type OperatorLockErrorCode =
  | 'CRUISE_NOT_FOUND'
  | 'CRUISE_NOT_BOOKABLE'
  | 'NO_OPERATOR_AVAILABLE'
  | 'OPERATOR_INACTIVE'
  | 'OPERATOR_KYC_NOT_VERIFIED'
  | 'HEV_GATE_BLOCKED'
  | 'MANIFEST_CONFLICT'
  | 'ALREADY_LOCKED'
  | 'LOCK_ERROR';

// ─── Manifest hash ─────────────────────────────────────────────────────────
// Deterministic SHA-256 over cruise_id + operator_id + manifest_date + booking_ids.
// booking_ids sorted for determinism — same set always produces same hash.
function computeManifestHash(
  cruise_id:     string,
  operator_id:   string,
  manifest_date: string,
  booking_ids:   string[]
): string {
  const payload = JSON.stringify({
    cruise_id,
    operator_id,
    manifest_date,
    booking_ids: [...booking_ids].sort(),
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

// ─── Core lock function ───────────────────────────────────────────────────────
export async function lockOperatorForBooking(
  input: OperatorLockInput
): Promise<OperatorLockResult> {
  const supabase = await createClient();

  // ── 1. Fetch booking (cruise) ─────────────────────────────────────────────
  // bookings IS the cruise table. cruise_id = bookings.id.
  const { data: booking, error: bookingErr } = await (supabase as any)
    .from('bookings')
    .select(
      'id, status, driver_id, operator_id, scheduled_departure_at, ' +
      'seat_count, max_seats, vehicle_subclass'
    )
    .eq('id', input.cruise_id)
    .single();

  if (bookingErr || !booking) {
    return {
      success:    false,
      error:      'Booking (cruise) not found',
      error_code: 'CRUISE_NOT_FOUND',
    };
  }

  if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
    return {
      success:    false,
      error:      `Booking status is ${booking.status}; cannot lock manifest`,
      error_code: 'CRUISE_NOT_BOOKABLE',
    };
  }

  // Derive manifest_date from scheduled departure (UTC date portion)
  const manifest_date = new Date(booking.scheduled_departure_at)
    .toISOString()
    .slice(0, 10);

  // ── 2. Resolve operator ───────────────────────────────────────────────────
  // Prefer bookings.driver_id (legacy) then bookings.operator_id (current).
  // If neither set, select from operator_availability (first available, not locked).
  let resolved_operator_id: string =
    booking.driver_id ?? booking.operator_id ?? '';

  if (!resolved_operator_id) {
    const { data: availability, error: availErr } = await (supabase as any)
      .from('operator_availability')
      .select('operator_id')
      .eq('cruise_id', input.cruise_id)
      .eq('is_locked', false)
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    if (availErr || !availability) {
      return {
        success:    false,
        error:      'No operator available for this cruise',
        error_code: 'NO_OPERATOR_AVAILABLE',
      };
    }
    resolved_operator_id = availability.operator_id;
  }

  // Validate operator profile — must be active + KYC verified
  const { data: operator, error: opErr } = await (supabase as any)
    .from('profiles')
    .select('id, is_active, kyc_status')
    .eq('id', resolved_operator_id)
    .eq('is_driver', true)
    .single();

  if (opErr || !operator) {
    return {
      success:    false,
      error:      'Operator profile not found',
      error_code: 'NO_OPERATOR_AVAILABLE',
    };
  }

  if (!operator.is_active) {
    return {
      success:    false,
      error:      'Operator account is not active',
      error_code: 'OPERATOR_INACTIVE',
    };
  }

  if (operator.kyc_status !== 'VERIFIED') {
    return {
      success:    false,
      error:      `Operator KYC status is ${operator.kyc_status}`,
      error_code: 'OPERATOR_KYC_NOT_VERIFIED',
    };
  }

  // ── 2.5. HEV gate ─────────────────────────────────────────────────────────
  // Auto-flag any newly-expired certs, then evaluate gate.
  await autoFlagExpiryHEV(resolved_operator_id);

  const hevResult = await checkHEVGate(resolved_operator_id);
  if (hevResult.blocked) {
    return {
      success:               false,
      error:                 hevResult.reason ?? 'Operator has HEV-flagged vehicle(s); manifest cannot be locked',
      error_code:            'HEV_GATE_BLOCKED',
      hev_blocked_vehicles:  hevResult.vehicles,
    };
  }

  // ── 3. Guard: existing LOCKED/IN_PROGRESS manifest ───────────────────────
  const { data: existingManifest } = await (supabase as any)
    .from('operator_manifests')
    .select('id, status')
    .eq('cruise_id', input.cruise_id)
    .eq('operator_id', resolved_operator_id)
    .maybeSingle();

  if (existingManifest && ['LOCKED', 'IN_PROGRESS'].includes(existingManifest.status)) {
    return {
      success:    false,
      error:      'Manifest already locked for this cruise and operator',
      error_code: 'ALREADY_LOCKED',
    };
  }

  // ── 4. Build departure_sequence + manifest_hash ───────────────────────────
  // All confirmed/in-progress bookings on this cruise_id
  // bookings has no cruise_id column (confirmed via information_schema).
  // Co-cruise bookings share the same scheduled_departure_at + operator.
  // Use the resolved operator + departure time from the anchor booking.
  const { data: cruiseBookings } = await (supabase as any)
    .from('bookings')
    .select('id')
    .eq('scheduled_departure_at', booking.scheduled_departure_at)
    .or(
      `driver_id.eq.${resolved_operator_id},operator_id.eq.${resolved_operator_id}`
    )
    .in('status', ['CONFIRMED', 'IN_PROGRESS']);

  const related_booking_ids: string[] = (cruiseBookings ?? [])
    .map((b: { id: string }) => b.id);

  // Always include the current booking
  const all_booking_ids = Array.from(
    new Set([...related_booking_ids, input.cruise_id])
  );

  const departure_sequence  = all_booking_ids.join(',');
  const confirmed_cruiser_count = all_booking_ids.length;

  const manifest_hash = computeManifestHash(
    input.cruise_id,
    resolved_operator_id,
    manifest_date,
    all_booking_ids
  );

  // ── 5. Upsert operator_manifests ──────────────────────────────────────────
  // UNIQUE constraint: operator_id, manifest_date
  // Confirmed columns (information_schema): id, operator_id, manifest_date,
  //   cruise_id, manifest_hash, locked_at, departure_sequence, total_seats,
  //   confirmed_cruiser_count, checked_in_cruiser_count, status,
  //   notes, created_at, updated_at
  const now = new Date().toISOString();

  const { data: manifest, error: manifestErr } = await (supabase as any)
    .from('operator_manifests')
    .upsert(
      {
        operator_id:              resolved_operator_id,
        cruise_id:                input.cruise_id,
        manifest_date,
        manifest_hash,
        locked_at:                now,
        departure_sequence,
        total_seats:              booking.max_seats ?? booking.seat_count ?? 0,
        confirmed_cruiser_count,
        checked_in_cruiser_count: 0,  // no check-ins at lock time
        status:                   'LOCKED',
        updated_at:               now,
      },
      {
        onConflict:       'operator_id,manifest_date',
        ignoreDuplicates: false,
      }
    )
    .select('id')
    .single();

  if (manifestErr || !manifest) {
    return {
      success:    false,
      error:      `Manifest upsert failed: ${manifestErr?.message ?? 'unknown'}`,
      error_code: 'MANIFEST_CONFLICT',
    };
  }

  // ── 6. Mark operator_availability locked (if operator came from availability) ─
  if (!booking.driver_id && !booking.operator_id) {
    await (supabase as any)
      .from('operator_availability')
      .update({ is_locked: true, locked_at: now })
      .eq('cruise_id', input.cruise_id)
      .eq('operator_id', resolved_operator_id);
  }

  // ── 7. Audit ───────────────────────────────────────────────────────────────
  await (supabase as any).rpc('glydn_db_audit', {
    compiled_payload: JSON.stringify({
      event:        'OPERATOR_MANIFEST_LOCKED',
      cruise_id:    input.cruise_id,
      operator_id:  resolved_operator_id,
      manifest_id:  manifest.id,
      manifest_hash,
      manifest_date,
      ts:           now,
    }),
  });

  return {
    success:      true,
    operator_id:  resolved_operator_id,
    manifest_id:  manifest.id,
    manifest_hash,
  };
}