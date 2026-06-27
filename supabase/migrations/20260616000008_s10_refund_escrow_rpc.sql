-- ============================================================================
-- STEP 8 / S10 — refund_booking_escrow RPC
-- v4 cancellation policy rolling-band refund path (Doc #2 §4, Doc #13)
-- Cancellation tiers: 7D_PLUS | 7D_TO_24H | 24H_TO_1H | SUB_1H | NO_SHOW
-- Zone A (7D_TO_24H): penalty_pct = 15 + ((7 - days_remaining) x 14.167)
-- Zone B (24H_TO_1H): penalty_pct = 100 + ((24 - hours_remaining) x 4.35), capped at 100
-- Refund always credited to GLYDN wallet (wallets.balance), never to card.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- ALTER — bookings: refund tracking columns (idempotent)
-- ----------------------------------------------------------------------------
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS
  refund_amount_kobo bigint,
  refund_processed_at timestamptz,
  cancellation_fee_kobo bigint DEFAULT 0,
  cancellation_tier text;

-- ----------------------------------------------------------------------------
-- ALTER — escrow_ledger: refund tracking columns (idempotent)
-- ----------------------------------------------------------------------------
ALTER TABLE escrow_ledger ADD COLUMN IF NOT EXISTS
  refunded_amount_kobo bigint,
  refunded_at timestamptz;

-- ----------------------------------------------------------------------------
-- FUNCTION — refund_booking_escrow
-- Atomic, row-locked refund of held escrow back to GLYDN wallet on cancellation.
-- p_refund_pct: 0-100, computed by lib/bookings/cancellation-policy.ts caller
--   (100 = full refund, 0 = full forfeiture). Function trusts caller's
--   pre-computed percentage; it does not re-derive cancellation_tier.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION refund_booking_escrow(
  p_booking_id uuid,
  p_refund_pct numeric,
  p_cancellation_tier text,
  p_cancelled_by uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_escrow_row      escrow_ledger%ROWTYPE;
  v_wallet_row      wallets%ROWTYPE;
  v_held_kobo       bigint;
  v_refund_kobo     bigint;
  v_fee_kobo        bigint;
  v_new_balance     numeric;
  v_new_escrow_bal  numeric;
BEGIN
  -- Validate refund percentage bound
  IF p_refund_pct < 0 OR p_refund_pct > 100 THEN
    RAISE EXCEPTION 'INVALID_REFUND_PCT: % out of bounds [0,100]', p_refund_pct;
  END IF;

  -- Validate cancellation tier against canonical C10 enum
  IF p_cancellation_tier NOT IN ('7D_PLUS', '7D_TO_24H', '24H_TO_1H', 'SUB_1H', 'NO_SHOW') THEN
    RAISE EXCEPTION 'INVALID_CANCELLATION_TIER: %', p_cancellation_tier;
  END IF;

  -- Lock escrow_ledger row for this booking — must be HELD
  SELECT * INTO v_escrow_row
  FROM escrow_ledger
  WHERE booking_id = p_booking_id
    AND status = 'HELD'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ESCROW_NOT_HELD: no HELD escrow_ledger row for booking %', p_booking_id;
  END IF;

  v_held_kobo := ROUND(v_escrow_row.held_amount)::bigint;

  -- Lock the cancelling rider's wallet row
  SELECT * INTO v_wallet_row
  FROM wallets
  WHERE user_id = v_escrow_row.rider_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'WALLET_NOT_FOUND: no wallet row for rider %', v_escrow_row.rider_id;
  END IF;

  -- Compute refund and forfeited fee (kobo, integer-safe rounding)
  v_refund_kobo := ROUND(v_held_kobo * p_refund_pct / 100.0)::bigint;
  v_fee_kobo    := v_held_kobo - v_refund_kobo;

  v_new_balance    := v_wallet_row.balance + v_refund_kobo;
  v_new_escrow_bal := v_wallet_row.escrow_balance - v_held_kobo;

  IF v_new_escrow_bal < 0 THEN
    RAISE EXCEPTION 'ESCROW_BALANCE_UNDERFLOW: wallet escrow_balance would go negative for rider %', v_escrow_row.rider_id;
  END IF;

  -- Credit refund to GLYDN wallet, release escrow hold — never to card
  UPDATE wallets
  SET balance = v_new_balance,
      escrow_balance = v_new_escrow_bal,
      updated_at = now()
  WHERE user_id = v_escrow_row.rider_id;

  -- Mark escrow_ledger row REFUNDED
  UPDATE escrow_ledger
  SET status = 'REFUNDED',
      refunded_amount_kobo = v_refund_kobo,
      refunded_at = now()
  WHERE id = v_escrow_row.id;

  -- Stamp booking with refund + cancellation outcome
  UPDATE bookings
  SET status = CASE WHEN p_cancellation_tier = 'NO_SHOW' THEN 'NO_SHOW'::booking_status ELSE 'CANCELLED'::booking_status END,
      cancelled_by = p_cancelled_by,
      cancelled_at = now(),
      cancellation_tier = p_cancellation_tier,
      cancellation_fee_kobo = v_fee_kobo,
      refund_amount_kobo = v_refund_kobo,
      refund_processed_at = now(),
      updated_at = now()
  WHERE id = p_booking_id;

  -- Ledger entry for audit trail
  INSERT INTO transactions (
    profile_id, booking_id, transaction_type, status,
    amount_pence, fee_pence, currency,
    escrow_refunded_at, wallet_balance_after, escrow_balance_after,
    description, metadata
  ) VALUES (
    v_escrow_row.rider_id, p_booking_id, 'REFUND', 'COMPLETED',
    v_refund_kobo, v_fee_kobo, 'NGN',
    now(), v_new_balance::bigint, v_new_escrow_bal::bigint,
    'Cancellation refund — tier ' || p_cancellation_tier,
    jsonb_build_object('cancellation_tier', p_cancellation_tier, 'refund_pct', p_refund_pct)
  );

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', p_booking_id,
    'cancellation_tier', p_cancellation_tier,
    'held_kobo', v_held_kobo,
    'refund_kobo', v_refund_kobo,
    'fee_kobo', v_fee_kobo,
    'wallet_balance_after', v_new_balance,
    'refunded_at', now()
  );
END;
$$;

-- Lock down execution to service_role only — never callable by anon/authenticated directly
REVOKE ALL ON FUNCTION refund_booking_escrow(uuid, numeric, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION refund_booking_escrow(uuid, numeric, text, uuid) TO service_role;