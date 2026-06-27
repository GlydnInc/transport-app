/**
 * GLYDN — STEP 15 / S7 (v3 — S6-aligned, all TS errors resolved)
 * src/lib/bookings/process-cancellation.ts
 *
 * CHANGES FROM v2:
 *  - getCancellationPolicy() is async — added await
 *  - CancellationPolicyInput = { booking_id, cancelled_by, cancelled_at, admin_force_refund_pct }
 *    S6 fetches booking + departure_at internally — S7 does NOT pass those fields
 *  - CancellationPolicyResult fields used:
 *      refund_amount, forfeit_amount, cancellation_fee, penalty_pct,
 *      policy_tier, refund_pct, days_into_window, hours_until_departure,
 *      eligible, admin_override_active
 *    REMOVED from S7: fee_amount → use cancellation_fee
 *                     penalty_amount → derive as forfeit_amount - cancellation_fee
 *                     zone → use policy_tier
 *
 * ESCROW RPC (canonical — 5-param jsonb, LIVE):
 *   release_escrow_for_booking(
 *     p_booking_id, p_refund_amount, p_platform_amount,
 *     p_fee_amount, p_penalty_amount   — all naira numeric
 *   ) → jsonb
 *
 * FEATURE FLAGS:
 *   CANCELLATION_FLOW_ENABLED, ENABLE_ESCROW,
 *   ENABLE_WALLET_CREDITS, ENABLE_AUDIT_LOG
 */

import { createClient } from '@/lib/supabase/server';
import {
  getCancellationPolicy,
  type CancellationPolicyInput,
  type CancellationPolicyResult,
} from './cancellation-policy';

// ── Feature flags ─────────────────────────────────────────────────────────────
const FLAG_CANCELLATION  = process.env.CANCELLATION_FLOW_ENABLED === 'true';
const FLAG_ESCROW        = process.env.ENABLE_ESCROW             === 'true';
const FLAG_WALLET_CREDIT = process.env.ENABLE_WALLET_CREDITS     === 'true';
const FLAG_AUDIT_LOG     = process.env.ENABLE_AUDIT_LOG          === 'true';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ProcessCancellationInput {
  booking_id:              string;
  cruiser_id:              string;
  cancelled_by?:           'cruiser' | 'operator' | 'admin';
  admin_force_refund_pct?: number;
  reason?:                 string;
}

export interface ProcessCancellationResult {
  success:          boolean;
  booking_id?:      string;
  gate_code?:       string;
  error?:           string;
  refund_amount?:   number;
  cancellation_fee?: number;
  penalty_amount?:  number;
  platform_amount?: number;
  policy_tier?:     string;
  audit_log_id?:    string | null;
}

interface EscrowReleaseResult {
  success:  boolean;
  error?:   string;
}

// ── Main function ─────────────────────────────────────────────────────────────

export async function processCancellation(
  input: ProcessCancellationInput
): Promise<ProcessCancellationResult> {
  const {
    booking_id,
    cruiser_id,
    cancelled_by = 'cruiser',
    admin_force_refund_pct,
    reason,
  } = input;

  // ── Layer 1: Master flag ──────────────────────────────────────────────────
  if (!FLAG_CANCELLATION) {
    return errResult('Cancellations are currently unavailable.', 'CANCELLATION_FLOW_DISABLED');
  }

  const supabase = createClient();

  // ── Layer 2: Fetch booking (ownership + status check only) ────────────────
  // S6 re-fetches booking internally for policy — this fetch is for auth guard only
  const { data: booking, error: bookingErr } = await (supabase as any)
    .from('bookings')
    .select('id, cruiser_id, cruise_id, status, amount_paid')
    .eq('id', booking_id)
    .single();

  if (bookingErr || !booking) {
    return errResult('Booking not found.', 'BOOKING_NOT_FOUND');
  }

  if (booking.cruiser_id !== cruiser_id && cancelled_by === 'cruiser') {
    return errResult('Not authorized to cancel this booking.', 'UNAUTHORIZED');
  }

  if (!['CONFIRMED', 'PENDING'].includes(booking.status)) {
    return errResult(
      `Cannot cancel a booking with status ${booking.status}.`,
      'INVALID_STATUS'
    );
  }

  // ── Layer 3: Escrow double-release guard ──────────────────────────────────
  const { data: escrowRow } = await (supabase as any)
    .from('escrow_ledger')
    .select('status')
    .eq('booking_id', booking_id)
    .single();

  if (escrowRow?.status === 'RELEASED') {
    return errResult('Escrow already released for this booking.', 'ESCROW_ALREADY_RELEASED');
  }

  // ── Layer 4: Policy computation (S6) — async, fetches its own booking ─────
  const policyInput: CancellationPolicyInput = {
    booking_id,
    cancelled_by:          cruiser_id,
    cancelled_at:          new Date(),
    admin_force_refund_pct,
  };

  let policy: CancellationPolicyResult;
  try {
    policy = await getCancellationPolicy(policyInput);
  } catch (err) {
    return errResult(
      `Policy computation failed: ${(err as Error).message}`,
      'POLICY_ERROR'
    );
  }

  if (!policy.eligible && policy.policy_tier !== 'NO_REFUND') {
    return errResult(policy.message, policy.policy_tier);
  }

  const {
    refund_amount,
    forfeit_amount,
    cancellation_fee,
    penalty_pct,
    policy_tier,
    refund_pct,
    days_into_window,
    hours_until_departure,
    admin_override_active,
  } = policy;

  // platform_amount = total retained (fee + penalty combined)
  const platform_amount = forfeit_amount;
  // penalty_amount = forfeit minus flat fee
  const penalty_amount  = Number((forfeit_amount - cancellation_fee).toFixed(2));

  // ── Layer 5: Escrow release RPC ───────────────────────────────────────────
  if (FLAG_ESCROW) {
    const { data: rpcData, error: rpcErr } = await (supabase as any).rpc(
      'release_escrow_for_booking',
      {
        p_booking_id:      booking_id,
        p_refund_amount:   refund_amount,
        p_platform_amount: platform_amount,
        p_fee_amount:      cancellation_fee,
        p_penalty_amount:  penalty_amount,
      }
    );

    if (rpcErr) {
      return errResult(`Escrow release failed: ${rpcErr.message}`, 'ESCROW_RELEASE_FAILED');
    }

    const escrowResult = rpcData as EscrowReleaseResult;
    if (!escrowResult?.success) {
      return errResult(
        `Escrow release rejected: ${escrowResult?.error ?? 'unknown'}`,
        'ESCROW_RELEASE_FAILED'
      );
    }

    // Write kobo-native split columns post-RPC (Option A — RPC does not write these)
    await (supabase as any)
      .from('escrow_ledger')
      .update({
        refund_amount_kobo:        Math.round(refund_amount   * 100),
        cancellation_fee_kobo:     Math.round(cancellation_fee * 100),
        cancellation_penalty_kobo: Math.round(penalty_amount  * 100),
        operator_net_kobo:         0,
        release_trigger:           'cancellation',
        released_at:               new Date().toISOString(),
        updated_at:                new Date().toISOString(),
      })
      .eq('booking_id', booking_id);
  }

  // ── Layer 6: Wallet credit (refund) ───────────────────────────────────────
  if (FLAG_WALLET_CREDIT && refund_amount > 0) {
    const { error: creditErr } = await (supabase as any).rpc('credit_wallet', {
      p_user_id:     cruiser_id,
      p_amount_kobo: Math.round(refund_amount * 100),
      p_booking_id:  booking_id,
      p_description: `Cancellation refund — booking ${booking_id}`,
    });

    if (creditErr) {
      // Non-fatal — escrow released; flag for ops reconciliation
      console.error(
        `[processCancellation] Wallet credit failed for ${booking_id}:`,
        creditErr.message
      );
    }
  }

  // ── Layer 7: Update booking status → CANCELLED ────────────────────────────
  const cancelledAt = new Date().toISOString();

  const { error: cancelErr } = await (supabase as any)
    .from('bookings')
    .update({
      status:                                  'CANCELLED',
      cancelled_at:                            cancelledAt,
      cancellation_tier:                       policy_tier,
      cancellation_refund_pct:                 refund_pct,
      cancellation_fee_amount:                 cancellation_fee,
      cancellation_penalty_pct:                penalty_pct,
      cancellation_days_into_window:           days_into_window,
      cancellation_reason:                     reason ?? null,
      cancellation_admin_override:             admin_override_active,
      refund_amount,
      platform_retained_amount:                platform_amount,
      hours_before_departure_at_cancellation:  Math.round(hours_until_departure),
      updated_at:                              cancelledAt,
    })
    .eq('id', booking_id);

  if (cancelErr) {
    // Escrow is released — log for ops; do not rollback
    console.error(
      `[processCancellation] Status update failed for ${booking_id}:`,
      cancelErr.message
    );
  }

  // ── Layer 8: Audit log ────────────────────────────────────────────────────
  let auditLogId: string | null = null;

  if (FLAG_AUDIT_LOG) {
    const { data: auditRow, error: auditErr } = await (supabase as any)
      .from('audit_log')
      .insert({
        entity_type:   'booking',
        entity_id:     booking_id,
        action:        'booking_cancelled',
        actor_user_id: cruiser_id,
        actor_role:    cancelled_by,
        metadata: {
          cruise_id:                 booking.cruise_id,
          policy_tier,
          refund_pct,
          amount_paid:               booking.amount_paid,
          refund_amount,
          cancellation_fee,
          penalty_amount,
          platform_amount,
          refund_amount_kobo:        Math.round(refund_amount    * 100),
          cancellation_fee_kobo:     Math.round(cancellation_fee * 100),
          cancellation_penalty_kobo: Math.round(penalty_amount   * 100),
          days_into_window,
          hours_until_departure:     Math.round(hours_until_departure),
          admin_override_active,
          admin_force_refund_pct:    admin_force_refund_pct ?? null,
          reason:                    reason ?? null,
          cancelled_at:              cancelledAt,
          escrow_release_enabled:    FLAG_ESCROW,
          wallet_credit_enabled:     FLAG_WALLET_CREDIT,
        },
      })
      .select('id')
      .single();

    if (auditErr) {
      console.error(
        `[processCancellation] Audit log failed for ${booking_id}:`,
        auditErr.message
      );
    } else {
      auditLogId = auditRow?.id ?? null;
    }
  }

  return {
    success:          true,
    booking_id,
    refund_amount,
    cancellation_fee,
    penalty_amount,
    platform_amount,
    policy_tier,
    audit_log_id:     auditLogId,
  };
}

// ── Helper ────────────────────────────────────────────────────────────────────

function errResult(error: string, gate_code: string): ProcessCancellationResult {
  return { success: false, error, gate_code };
}