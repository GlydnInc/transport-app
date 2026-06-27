import { createClient } from '@/lib/supabase/server';

// ── Return shape ───────────────────────────────────────────────────────────
export type CancellationPolicyTier =
  | 'FULL_REFUND'       // ≥168h (7 days+) before departure
  | 'PARTIAL_REFUND'    // 25h–167h — 15% penalty per day, compounding additively
  | 'NO_REFUND'         // ≤24h before departure — 100% forfeiture
  | 'ADMIN_OVERRIDE'    // force-refund by admin, bypasses tier logic
  | 'ALREADY_CANCELLED'
  | 'POST_DEPARTURE';

export interface CancellationPolicyResult {
  eligible:               boolean;
  policy_tier:            CancellationPolicyTier;
  refund_pct:             number;   // 0–100, after penalty + fee
  refund_amount:          number;   // absolute ₦ returned to wallet
  forfeit_amount:         number;   // absolute ₦ retained
  cancellation_fee:       number;   // flat fee deducted before refund calc
  penalty_pct:            number;   // 0–90 — the additive daily penalty applied
  days_into_window:       number;   // 0 outside partial window; 1–6 inside
  hours_until_departure:  number;
  message:                string;
  admin_override_active:  boolean;
}

export interface CancellationPolicyInput {
  booking_id:              string;  // uuid
  cancelled_by:            string;  // uuid — cruiser or admin
  cancelled_at?:           Date;    // defaults to now()
  admin_force_refund_pct?: number;  // 0–100, admin only
}

// ── Canonical policy constants ─────────────────────────────────────────────
const FULL_REFUND_HOURS      = 168;   // 7 days
const NO_REFUND_HOURS        = 24;    // 24h floor — full forfeiture
const DAILY_PENALTY_PCT      = 15;    // additive per day into partial window
const DEFAULT_CANCEL_FEE_NGN = 500;   // flat fee in ₦, deducted before refund calc

// ── Partial window: hours boundaries per day ──────────────────────────────
// Day 1 = 167h down to 144h, Day 2 = 143h down to 120h, etc.
// Formula: daysIntoWindow = ceil((FULL_REFUND_HOURS - hoursUntilDeparture) / 24)
// Clamped to 1–6 inside the partial window.
function resolveDaysIntoWindow(hoursUntilDeparture: number): number {
  const hoursIntoWindow = FULL_REFUND_HOURS - hoursUntilDeparture;
  return Math.min(6, Math.max(1, Math.ceil(hoursIntoWindow / 24)));
}

// ── Main function ──────────────────────────────────────────────────────────
export async function getCancellationPolicy(
  input: CancellationPolicyInput
): Promise<CancellationPolicyResult> {
  const supabase    = createClient();
  const cancelledAt = input.cancelled_at ?? new Date();

  // ── 1. Fetch booking ───────────────────────────────────────────────────
  const { data: booking, error: bookingErr } = await (supabase as any)
    .from('bookings')
    .select(
      'id, status, cruise_id, cruiser_id, amount_paid, cabin_class, departure_at'
    )
    .eq('id', input.booking_id)
    .single();

  if (bookingErr || !booking) {
    return ineligible('NO_REFUND', 'Booking not found.', 0, 0);
  }

  // ── 2. Already cancelled guard ─────────────────────────────────────────
  if (booking.status === 'CANCELLED') {
    return ineligible(
      'ALREADY_CANCELLED',
      'This booking has already been cancelled.',
      0, 0
    );
  }

  // ── 3. Resolve departure_at ────────────────────────────────────────────
  let departureAt: Date;

  if (booking.departure_at) {
    departureAt = new Date(booking.departure_at);
  } else {
    const { data: cruise } = await (supabase as any)
      .from('cruises')
      .select('departure_at')
      .eq('id', booking.cruise_id)
      .single();

    if (!cruise) {
      return ineligible('NO_REFUND', 'Associated cruise not found.', 0, 0);
    }
    departureAt = new Date(cruise.departure_at);
  }

  const hoursUntilDeparture =
    (departureAt.getTime() - cancelledAt.getTime()) / (1000 * 60 * 60);

  // ── 4. Post-departure guard ────────────────────────────────────────────
  if (hoursUntilDeparture <= 0) {
    return ineligible(
      'POST_DEPARTURE',
      'Cancellation is not permitted after departure.',
      0,
      Number(booking.amount_paid ?? 0),
      hoursUntilDeparture
    );
  }

  const amountPaid = Number(booking.amount_paid ?? 0);

  // ── 5. Admin force-refund override ────────────────────────────────────
  if (
    input.admin_force_refund_pct != null &&
    input.admin_force_refund_pct >= 0 &&
    input.admin_force_refund_pct <= 100
  ) {
    const refundPct    = input.admin_force_refund_pct;
    const refundAmount = Number(((amountPaid * refundPct) / 100).toFixed(2));
    const forfeit      = Number((amountPaid - refundAmount).toFixed(2));

    return {
      eligible:              true,
      policy_tier:           'ADMIN_OVERRIDE',
      refund_pct:            refundPct,
      refund_amount:         refundAmount,
      forfeit_amount:        forfeit,
      cancellation_fee:      0,
      penalty_pct:           0,
      days_into_window:      0,
      hours_until_departure: hoursUntilDeparture,
      message:               `Admin override: ${refundPct}% refund applied.`,
      admin_override_active: true,
    };
  }

  // ── 6. Fetch cancellation fee from DB (optional override) ─────────────
  // Table: cancellation_policies
  // Columns: cabin_class (nullable), cancellation_fee, is_active
  // Only the fee is DB-driven. Window thresholds and penalty rate are
  // canonical constants — not overridable via DB at this tier.
  const { data: policyRows } = await (supabase as any)
    .from('cancellation_policies')
    .select('cabin_class, cancellation_fee, is_active')
    .eq('is_active', true)
    .or(`cabin_class.is.null,cabin_class.eq.${booking.cabin_class}`)
    .order('cabin_class', { ascending: false }) // cabin-specific rows win
    .limit(1);

  const cancellationFee =
    policyRows && policyRows.length > 0 && policyRows[0].cancellation_fee != null
      ? Number(policyRows[0].cancellation_fee)
      : DEFAULT_CANCEL_FEE_NGN;

  const amountAfterFee = Math.max(0, amountPaid - cancellationFee);

  // ── 7. Tier: FULL REFUND (≥168h) ──────────────────────────────────────
  if (hoursUntilDeparture >= FULL_REFUND_HOURS) {
    const refundAmount = Number(amountAfterFee.toFixed(2));
    const forfeit      = Number((amountPaid - refundAmount).toFixed(2));

    return {
      eligible:              true,
      policy_tier:           'FULL_REFUND',
      refund_pct:            100,
      refund_amount:         refundAmount,
      forfeit_amount:        forfeit,
      cancellation_fee:      cancellationFee,
      penalty_pct:           0,
      days_into_window:      0,
      hours_until_departure: hoursUntilDeparture,
      message:               `Full refund less ₦${cancellationFee.toLocaleString()} cancellation fee.`,
      admin_override_active: false,
    };
  }

  // ── 8. Tier: NO REFUND (≤24h) ─────────────────────────────────────────
  if (hoursUntilDeparture <= NO_REFUND_HOURS) {
    return {
      eligible:              false,
      policy_tier:           'NO_REFUND',
      refund_pct:            0,
      refund_amount:         0,
      forfeit_amount:        amountPaid,
      cancellation_fee:      0,
      penalty_pct:           100,
      days_into_window:      0,
      hours_until_departure: hoursUntilDeparture,
      message:               'Cancellations within 24 hours of departure are non-refundable.',
      admin_override_active: false,
    };
  }

  // ── 9. Tier: PARTIAL REFUND (25h–167h) ────────────────────────────────
  // 15% additive penalty per day elapsed into the partial window
  const daysIntoWindow = resolveDaysIntoWindow(hoursUntilDeparture);
  const penaltyPct     = Math.min(100, daysIntoWindow * DAILY_PENALTY_PCT);
  const refundBasePct  = 100 - penaltyPct;

  const refundAmount = Number(
    ((amountAfterFee * refundBasePct) / 100).toFixed(2)
  );
  const forfeit = Number((amountPaid - refundAmount).toFixed(2));

  return {
    eligible:              true,
    policy_tier:           'PARTIAL_REFUND',
    refund_pct:            refundBasePct,
    refund_amount:         refundAmount,
    forfeit_amount:        forfeit,
    cancellation_fee:      cancellationFee,
    penalty_pct:           penaltyPct,
    days_into_window:      daysIntoWindow,
    hours_until_departure: hoursUntilDeparture,
    message: `${refundBasePct}% refund — ${penaltyPct}% penalty (Day ${daysIntoWindow} of partial window) less ₦${cancellationFee.toLocaleString()} fee.`,
    admin_override_active: false,
  };
}

// ── Helpers ────────────────────────────────────────────────────────────────
function ineligible(
  tier: CancellationPolicyTier,
  message: string,
  refundAmount: number,
  forfeitAmount: number,
  hoursUntilDeparture = 0
): CancellationPolicyResult {
  return {
    eligible:              false,
    policy_tier:           tier,
    refund_pct:            0,
    refund_amount:         refundAmount,
    forfeit_amount:        forfeitAmount,
    cancellation_fee:      0,
    penalty_pct:           0,
    days_into_window:      0,
    hours_until_departure: hoursUntilDeparture,
    message,
    admin_override_active: false,
  };
}