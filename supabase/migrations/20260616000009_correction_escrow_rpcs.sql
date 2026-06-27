-- GLYDN — Correction Patch for Steps 7 & 8 RPCs
-- Fixes: user_id (Cruiser), driver_id (Operator), escrow_status_enum values,
--        NO_SHOW→CANCELLED status, kobo units confirmed, legacy numeric cols preserved.
-- NOTE: DB already has release_booking_escrow() and cancel_booking_with_penalty() RPCs.
-- These corrected functions use distinct names to avoid collision with existing RPCs
-- until owner decides whether to retire DB originals.

-- ── Ensure columns added by Steps 7–8 exist (idempotent) ─────────────────
ALTER TABLE escrow_ledger
  ADD COLUMN IF NOT EXISTS operator_net_kobo      bigint,
  ADD COLUMN IF NOT EXISTS glydn_commission_kobo  bigint,
  ADD COLUMN IF NOT EXISTS refunded_amount_kobo   bigint,
  ADD COLUMN IF NOT EXISTS refunded_at            timestamptz;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS escrow_released_at     timestamptz,
  ADD COLUMN IF NOT EXISTS refund_amount_kobo     bigint,
  ADD COLUMN IF NOT EXISTS refund_processed_at    timestamptz,
  ADD COLUMN IF NOT EXISTS cancellation_fee_kobo  bigint,
  ADD COLUMN IF NOT EXISTS cancellation_tier      text;

-- ═══════════════════════════════════════════════════════════════════════════
-- CORRECTED RELEASE RPC
-- Name: glydn_release_booking_escrow (distinct from existing release_booking_escrow)
-- Called on Cruise COMPLETED. Splits held_amount into operator_net + commission.
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION glydn_release_booking_escrow(
  p_booking_id    uuid,
  p_operator_id   uuid,   -- maps to escrow_ledger.driver_id (legacy col name)
  p_commission_pct numeric -- e.g. 0.15 for 15%
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_escrow          escrow_ledger%ROWTYPE;
  v_held_kobo       bigint;
  v_commission      bigint;
  v_operator_net    bigint;
  v_operator_wallet wallets%ROWTYPE;
  v_cruiser_wallet  wallets%ROWTYPE;
BEGIN
  -- Lock escrow row; status must be 'held' (escrow_status_enum)
  SELECT * INTO v_escrow
  FROM escrow_ledger
  WHERE booking_id = p_booking_id
    AND status = 'held'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ESCROW_NOT_HELD: booking_id=%', p_booking_id
      USING ERRCODE = 'P0002';
  END IF;

  -- held_amount stored in kobo (numeric col, treat as kobo per OD7)
  v_held_kobo    := v_escrow.held_amount::bigint;

  IF v_held_kobo <= 0 THEN
    RAISE EXCEPTION 'ESCROW_AMOUNT_INVALID' USING ERRCODE = 'P0003';
  END IF;

  -- Split
  v_commission   := FLOOR(v_held_kobo * p_commission_pct)::bigint;
  v_operator_net := v_held_kobo - v_commission;

  -- Lock Operator wallet (driver_id = Operator uuid in wallets)
  SELECT * INTO v_operator_wallet
  FROM wallets WHERE user_id = p_operator_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'OPERATOR_WALLET_NOT_FOUND' USING ERRCODE = 'P0004';
  END IF;

  -- Lock Cruiser wallet (user_id = Cruiser uuid — escrow_ledger.user_id)
  SELECT * INTO v_cruiser_wallet
  FROM wallets WHERE user_id = v_escrow.user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CRUISER_WALLET_NOT_FOUND' USING ERRCODE = 'P0005';
  END IF;

  -- Credit Operator
  UPDATE wallets
  SET balance    = balance + v_operator_net,
      updated_at = NOW()
  WHERE id = v_operator_wallet.id;

  -- Deduct from Cruiser escrow_balance
  UPDATE wallets
  SET escrow_balance = GREATEST(0, escrow_balance - v_escrow.held_amount),
      updated_at     = NOW()
  WHERE id = v_cruiser_wallet.id;

  -- Update escrow_ledger: mark released, write split into both legacy + new cols
  UPDATE escrow_ledger
  SET status               = 'released',            -- escrow_status_enum value
      driver_payout        = v_operator_net,         -- legacy numeric col (kobo)
      glydn_commission     = v_commission,           -- legacy numeric col (kobo)
      operator_net_kobo    = v_operator_net,         -- new bigint col
      glydn_commission_kobo = v_commission,          -- new bigint col
      released_at          = NOW(),
      release_trigger      = 'CRUISE_COMPLETED'
  WHERE id = v_escrow.id;

  -- Stamp booking
  UPDATE bookings
  SET escrow_released_at = NOW(),
      updated_at         = NOW()
  WHERE id = p_booking_id;

  -- Audit transaction row for Operator credit
  INSERT INTO transactions (
    profile_id, booking_id, transaction_type, status,
    amount_pence, fee_pence, currency,
    wallet_balance_after, escrow_balance_after,
    description, idempotency_key
  ) VALUES (
    p_operator_id, p_booking_id, 'ESCROW_RELEASE', 'COMPLETED',
    v_operator_net, 0, 'NGN',
    v_operator_wallet.balance + v_operator_net, v_operator_wallet.escrow_balance,
    'Cruise completion — Operator net payout',
    'release-' || p_booking_id::text
  );

  RETURN jsonb_build_object(
    'success',                true,
    'held_kobo',              v_held_kobo,
    'operator_net_kobo',      v_operator_net,
    'glydn_commission_kobo',  v_commission,
    'released_at',            NOW()
  );

EXCEPTION WHEN OTHERS THEN
  RAISE;
END;
$$;

REVOKE ALL ON FUNCTION glydn_release_booking_escrow(uuid, uuid, numeric) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION glydn_release_booking_escrow(uuid, uuid, numeric) TO service_role;


-- ═══════════════════════════════════════════════════════════════════════════
-- CORRECTED REFUND RPC
-- Name: glydn_refund_booking_escrow (distinct from existing escrow_refund)
-- Called by cancellation-policy.ts. Caller pre-computes refund_pct per C10.
-- NO_SHOW: status stays CANCELLED; cancellation_tier = 'NO_SHOW' (text col).
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION glydn_refund_booking_escrow(
  p_booking_id        uuid,
  p_refund_pct        numeric,  -- 0–100; caller computes from C10 formulas
  p_cancellation_tier text,     -- '7D_PLUS'|'7D_TO_24H'|'24H_TO_1H'|'SUB_1H'|'NO_SHOW'
  p_cancelled_by      uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_escrow         escrow_ledger%ROWTYPE;
  v_cruiser_wallet wallets%ROWTYPE;
  v_held_kobo      bigint;
  v_refund_kobo    bigint;
  v_fee_kobo       bigint;
  v_valid_tiers    text[] := ARRAY['7D_PLUS','7D_TO_24H','24H_TO_1H','SUB_1H','NO_SHOW'];
BEGIN
  -- Validate inputs
  IF p_refund_pct < 0 OR p_refund_pct > 100 THEN
    RAISE EXCEPTION 'INVALID_REFUND_PCT: %', p_refund_pct USING ERRCODE = 'P0001';
  END IF;

  IF NOT (p_cancellation_tier = ANY(v_valid_tiers)) THEN
    RAISE EXCEPTION 'INVALID_CANCELLATION_TIER: %', p_cancellation_tier
      USING ERRCODE = 'P0001';
  END IF;

  -- Lock escrow row
  SELECT * INTO v_escrow
  FROM escrow_ledger
  WHERE booking_id = p_booking_id
    AND status = 'held'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ESCROW_NOT_HELD: booking_id=%', p_booking_id
      USING ERRCODE = 'P0002';
  END IF;

  v_held_kobo   := v_escrow.held_amount::bigint;
  v_refund_kobo := FLOOR(v_held_kobo * p_refund_pct / 100.0)::bigint;
  v_fee_kobo    := v_held_kobo - v_refund_kobo;

  -- Lock Cruiser wallet (escrow_ledger.user_id = Cruiser)
  SELECT * INTO v_cruiser_wallet
  FROM wallets WHERE user_id = v_escrow.user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CRUISER_WALLET_NOT_FOUND' USING ERRCODE = 'P0004';
  END IF;

  -- Guard: escrow_balance must cover held amount
  IF v_cruiser_wallet.escrow_balance < v_escrow.held_amount THEN
    RAISE EXCEPTION 'ESCROW_BALANCE_UNDERFLOW' USING ERRCODE = 'P0006';
  END IF;

  -- Credit refund to Cruiser wallet balance (always to GLYDN wallet, never card)
  UPDATE wallets
  SET balance        = balance + v_refund_kobo,
      escrow_balance = escrow_balance - v_escrow.held_amount,
      updated_at     = NOW()
  WHERE id = v_cruiser_wallet.id;

  -- Mark escrow as released (no 'refunded' in escrow_status_enum — use 'released')
  UPDATE escrow_ledger
  SET status              = 'released',
      refunded_amount_kobo = v_refund_kobo,
      refunded_at         = NOW(),
      released_at         = NOW(),
      release_trigger     = 'CANCELLATION_' || p_cancellation_tier,
      dispute_notes       = 'Refund pct: ' || p_refund_pct::text
  WHERE id = v_escrow.id;

  -- Stamp booking — status ALWAYS 'CANCELLED' (NO_SHOW tracked via cancellation_tier)
  UPDATE bookings
  SET status               = 'CANCELLED',
      cancelled_at         = NOW(),
      cancelled_by         = p_cancelled_by,
      cancellation_tier    = p_cancellation_tier,
      cancellation_reason  = p_cancellation_tier,
      refund_amount_kobo   = v_refund_kobo,
      refund_processed_at  = NOW(),
      cancellation_fee_kobo = v_fee_kobo,
      updated_at           = NOW()
  WHERE id = p_booking_id;

  -- Audit transaction
  INSERT INTO transactions (
    profile_id, booking_id, transaction_type, status,
    amount_pence, fee_pence, currency,
    wallet_balance_after, escrow_balance_after,
    description, idempotency_key
  ) VALUES (
    v_escrow.user_id, p_booking_id, 'ESCROW_REFUND', 'COMPLETED',
    v_refund_kobo, v_fee_kobo, 'NGN',
    v_cruiser_wallet.balance + v_refund_kobo,
    v_cruiser_wallet.escrow_balance - v_escrow.held_amount,
    'Cancellation refund — tier: ' || p_cancellation_tier,
    'refund-' || p_booking_id::text
  );

  RETURN jsonb_build_object(
    'success',           true,
    'booking_id',        p_booking_id,
    'cancellation_tier', p_cancellation_tier,
    'held_kobo',         v_held_kobo,
    'refund_kobo',       v_refund_kobo,
    'fee_kobo',          v_fee_kobo,
    'wallet_balance_after', v_cruiser_wallet.balance + v_refund_kobo,
    'refunded_at',       NOW()
  );

EXCEPTION WHEN OTHERS THEN
  RAISE;
END;
$$;

REVOKE ALL ON FUNCTION glydn_refund_booking_escrow(uuid, numeric, text, uuid) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION glydn_refund_booking_escrow(uuid, numeric, text, uuid) TO service_role;