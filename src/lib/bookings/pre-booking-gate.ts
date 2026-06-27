import { createClient } from '@/lib/supabase/server';
import { calculateSurge, SurgeInput } from '@/lib/surge/surge-calculator';

// ── Gate result shape ──────────────────────────────────────────────────────
export type GateCode =
  | 'PASS'
  | 'CRUISE_NOT_FOUND'
  | 'CRUISE_CANCELLED'
  | 'CRUISE_DEPARTED'
  | 'CRUISE_FULL'
  | 'SEAT_CLASS_UNAVAILABLE'
  | 'DUPLICATE_BOOKING'
  | 'WALLET_INSUFFICIENT'
  | 'LOYALTY_TIER_BLOCKED'
  | 'BOOKING_WINDOW_CLOSED'
  | 'GATE_ERROR';

export interface GateResult {
  pass: boolean;
  code: GateCode;
  message: string;
  // Populated only on PASS
  surge_snapshot?: {
    calendar_surge_multiplier: number;
    prebooking_surge_multiplier: number;
    availability_surge_multiplier: number;
    demand_surge_multiplier: number;
    combined_surge_multiplier: number;
    surge_tier: string;
    surge_capped: boolean;
    early_bird_discount_pct: number;
    admin_override_active: boolean;
  };
  base_fare?: number;
  final_fare?: number;          // base_fare × combined_surge_multiplier
  seats_remaining?: number;
  cabin_class?: string;
  departure_at?: string;        // ISO string
}

export interface GateInput {
  cruise_id: string;            // uuid of the scheduled cruise
  cabin_class: string;          // e.g. 'Economy A'
  cruiser_id: string;           // uuid of the user booking
  booked_at?: Date;             // defaults to now()
  loyalty_tier?: string;
  wallet_balance?: number;      // pre-fetched if available; gate will fetch if absent
}

// Minimum advance booking window in minutes (canonical: 30)
const MIN_ADVANCE_MINUTES = 30;

// ── Main gate function ─────────────────────────────────────────────────────
export async function runPreBookingGate(input: GateInput): Promise<GateResult> {
  const supabase = createClient();
  const bookedAt = input.booked_at ?? new Date();

  // ── 1. Fetch cruise record ──────────────────────────────────────────────
  const { data: cruise, error: cruiseErr } = await (supabase as any)
    .from('cruises')
    .select(
      'id, status, departure_at, origin_location_id, destination_location_id, ' +
      'total_seats, seats_remaining, cabin_classes, base_fare, operator_id'
    )
    .eq('id', input.cruise_id)
    .single();

  if (cruiseErr || !cruise) {
    return fail('CRUISE_NOT_FOUND', 'The selected cruise could not be found.');
  }

  // ── 2. Status checks ───────────────────────────────────────────────────
  if (cruise.status === 'CANCELLED') {
    return fail('CRUISE_CANCELLED', 'This cruise has been cancelled.');
  }

  const departureAt = new Date(cruise.departure_at);
  const now         = bookedAt;

  if (departureAt <= now) {
    return fail('CRUISE_DEPARTED', 'This cruise has already departed.');
  }

  // Minimum booking window — must book at least MIN_ADVANCE_MINUTES before departure
  const minutesAhead = (departureAt.getTime() - now.getTime()) / (1000 * 60);
  if (minutesAhead < MIN_ADVANCE_MINUTES) {
    return fail(
      'BOOKING_WINDOW_CLOSED',
      `Bookings close ${MIN_ADVANCE_MINUTES} minutes before departure.`
    );
  }

  // ── 3. Seat availability ───────────────────────────────────────────────
  if (cruise.seats_remaining <= 0) {
    return fail('CRUISE_FULL', 'No seats are available on this cruise.');
  }

  // ── 4. Cabin class availability ────────────────────────────────────────
  // cabin_classes is a jsonb column: { "Economy A": { available: true, seats: N }, ... }
  const cabinClasses: Record<string, { available: boolean; seats: number }> =
    cruise.cabin_classes ?? {};
  const cabinEntry = cabinClasses[input.cabin_class];

  if (!cabinEntry || !cabinEntry.available || cabinEntry.seats <= 0) {
    return fail(
      'SEAT_CLASS_UNAVAILABLE',
      `The cabin class "${input.cabin_class}" is not available on this cruise.`
    );
  }

  // ── 5. Duplicate booking check ─────────────────────────────────────────
  // A cruiser may not hold two active bookings on the same cruise
  const { data: existingBooking } = await (supabase as any)
    .from('bookings')
    .select('id')
    .eq('cruise_id', input.cruise_id)
    .eq('cruiser_id', input.cruiser_id)
    .in('status', ['PENDING', 'CONFIRMED', 'BOARDED'])
    .limit(1);

  if (existingBooking && existingBooking.length > 0) {
    return fail(
      'DUPLICATE_BOOKING',
      'You already have an active booking on this cruise.'
    );
  }

  // ── 6. Surge calculation ───────────────────────────────────────────────
  const surgeInput: SurgeInput = {
    departure_at:           departureAt,
    booked_at:              bookedAt,
    seats_remaining:        cruise.seats_remaining,
    cabin_class:            input.cabin_class,
    origin_location_id:     cruise.origin_location_id ?? undefined,
    destination_location_id: cruise.destination_location_id ?? undefined,
    loyalty_tier:           input.loyalty_tier,
  };

  let surgeResult;
  try {
    surgeResult = await calculateSurge(surgeInput);
  } catch {
    // Surge failure is non-blocking — fail open at 1.0×
    surgeResult = buildDefaultSurge();
  }

  // ── 7. Fare calculation ────────────────────────────────────────────────
  const baseFare  = Number(cruise.base_fare ?? 0);
  const finalFare = Number(
    (baseFare * surgeResult.combined_surge_multiplier).toFixed(2)
  );

  // ── 8. Wallet sufficiency ──────────────────────────────────────────────
  // Fetch wallet balance if not pre-supplied
  let walletBalance = input.wallet_balance;

  if (walletBalance == null) {
    const { data: walletRow } = await (supabase as any)
      .from('wallets')
      .select('available_balance')
      .eq('user_id', input.cruiser_id)
      .single();

    walletBalance = walletRow ? Number(walletRow.available_balance) : 0;
  }

  if (walletBalance < finalFare) {
    return fail(
      'WALLET_INSUFFICIENT',
      `Insufficient wallet balance. Required: ₦${finalFare.toLocaleString()}.`
    );
  }

  // ── 9. PASS ────────────────────────────────────────────────────────────
  return {
    pass:            true,
    code:            'PASS',
    message:         'Pre-booking gate passed.',
    surge_snapshot:  surgeResult,
    base_fare:       baseFare,
    final_fare:      finalFare,
    seats_remaining: cruise.seats_remaining,
    cabin_class:     input.cabin_class,
    departure_at:    departureAt.toISOString(),
  };
}

// ── Helpers ────────────────────────────────────────────────────────────────
function fail(code: GateCode, message: string): GateResult {
  return { pass: false, code, message };
}

function buildDefaultSurge() {
  return {
    calendar_surge_multiplier:     1.0,
    prebooking_surge_multiplier:   1.0,
    availability_surge_multiplier: 1.0,
    demand_surge_multiplier:       1.0,
    combined_surge_multiplier:     1.0,
    surge_tier:                    'NONE' as const,
    surge_capped:                  false,
    early_bird_discount_pct:       0,
    admin_override_active:         false,
  };
}