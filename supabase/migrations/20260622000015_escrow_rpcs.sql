-- ============================================================================
-- GLYDN Migration: 20260622000015_escrow_rpcs.sql
--
-- A: Replaces hold_escrow_for_booking
--    Fixes: driver_id column reference removed, numeric types unified,
--           minimum buffer documented clearly in naira
--
-- B: Creates release_escrow_for_booking (did not previously exist)
--    Option B split: p_fee_amount and p_penalty_amount are separate params
--
-- RULES:
--   No "driver", "passenger", "flight", "ride", "pickup", "dropoff"
--   All amounts in NAIRA (numeric). kobo columns use explicit _kobo suffix.
-- ============================================================================


-- ── A: hold_escrow_for_booking (corrected) ────────────────────────────────
CREATE OR REPLACE FUNCTION public.hold_escrow_for_booking(
  p_booking_id   uuid,
  p_user_id      uuid,
  p_operator_id  uuid,
  p_held_amount  numeric,   -- total fare in naira
  p_commission   numeric,   -- platform commission in naira
  p_tax          numeric,   -- tax amount in naira
  p_operator_net numeric    -- operator payout in naira (was bigint — corrected)
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_wallet_balance  numeric;
  v_wallet_id       uuid;
  v_escrow_id       uuid;
  -- Minimum wallet buffer after hold: ₦1,000 in naira
  v_min_buffer      constant numeric := 1000;
BEGIN
  -- Lock wallet row for this cruiser
  SELECT id, balance
  INTO   v_wallet_id, v_wallet_balance
  FROM   public.wallets
  WHERE  user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'WALLET_NOT_FOUND'
    );
  END IF;

  -- Enforce minimum buffer (₦1,000 must remain after hold)
  IF (v_wallet_balance - p_held_amount) < v_min_buffer THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'INSUFFICIENT_BALANCE'
    );
  END IF;

  -- Debit wallet
  UPDATE public.wallets
  SET
    balance    = balance - p_held_amount,
    updated_at = now()
  WHERE id = v_wallet_id;

  -- Write escrow row
  -- operator_net = held_amount - commission - tax (all numeric, all naira)
  INSERT INTO public.escrow_ledger (
    booking_id,
    user_id,
    operator_id,
    held_amount,
    glydn_commission,
    tax_amount,
    operator_payout,
    status,
    release_trigger
  )
  VALUES (
    p_booking_id,
    p_user_id,
    p_operator_id,
    p_held_amount,
    p_commission,
    p_tax,
    p_operator_net,
    'HELD',
    'MANUAL'
  )
  RETURNING id INTO v_escrow_id;

  RETURN jsonb_build_object(
    'success',       true,
    'escrow_id',     v_escrow_id,
    'deducted',      p_held_amount,
    'balance_after', v_wallet_balance - p_held_amount
  );

EXCEPTION
  WHEN OTHERS THEN
    RAISE;
END;
$$;


-- ── B: release_escrow_for_booking (new) ───────────────────────────────────
-- Called by S7 process-cancellation.ts on cancellation.
-- Option B: fee and penalty are split into separate params for ledger routing.
-- Does NOT credit cruiser wallet directly — wallet credit handled by
-- ENABLE_WALLET_CREDITS flag in S7 (credit_wallet RPC) unless owner confirms
-- this RPC should handle it. See note below.
--
-- Money flow:
--   p_refund_amount   → returned to cruiser (wallet credited separately via S7)
--   p_fee_amount      → platform fees ledger
--   p_penalty_amount  → platform penalties ledger
--   p_platform_amount → p_fee_amount + p_penalty_amount (audit integrity check)

CREATE OR REPLACE FUNCTION public.release_escrow_for_booking(
  p_booking_id      uuid,
  p_refund_amount   numeric,   -- amount returned to cruiser wallet
  p_platform_amount numeric,   -- total retained by platform (fee + penalty)
  p_fee_amount      numeric,   -- flat cancellation fee portion
  p_penalty_amount  numeric    -- cancellation penalty portion
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_escrow_id      uuid;
  v_held_amount    numeric;
  v_status         text;
  v_sum_check      numeric;
BEGIN
  -- Fetch and lock escrow row
  SELECT id, held_amount, status
  INTO   v_escrow_id, v_held_amount, v_status
  FROM   public.escrow_ledger
  WHERE  booking_id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'ESCROW_NOT_FOUND'
    );
  END IF;

  -- Guard: already released
  IF v_status = 'RELEASED' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'ESCROW_ALREADY_RELEASED'
    );
  END IF;

  -- Integrity check: refund + platform must equal held amount (±1 naira rounding)
  v_sum_check := p_refund_amount + p_platform_amount;
  IF abs(v_sum_check - v_held_amount) > 1 THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'AMOUNT_MISMATCH',
      'detail',  jsonb_build_object(
        'held',          v_held_amount,
        'refund',        p_refund_amount,
        'platform',      p_platform_amount,
        'sum',           v_sum_check
      )
    );
  END IF;

  -- Split integrity check: fee + penalty must equal platform_amount (±1 naira)
  IF abs((p_fee_amount + p_penalty_amount) - p_platform_amount) > 1 THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'SPLIT_MISMATCH',
      'detail',  jsonb_build_object(
        'platform_amount', p_platform_amount,
        'fee_amount',      p_fee_amount,
        'penalty_amount',  p_penalty_amount
      )
    );
  END IF;

  -- Mark escrow released with full split recorded
  UPDATE public.escrow_ledger
  SET
    status           = 'RELEASED',
    released_at      = now(),
    refund_amount    = p_refund_amount,
    platform_amount  = p_platform_amount,
    fee_amount       = p_fee_amount,
    penalty_amount   = p_penalty_amount,
    updated_at       = now()
  WHERE id = v_escrow_id;

  RETURN jsonb_build_object(
    'success',        true,
    'escrow_id',      v_escrow_id,
    'refund_amount',  p_refund_amount,
    'fee_amount',     p_fee_amount,
    'penalty_amount', p_penalty_amount,
    'platform_amount',p_platform_amount
  );

EXCEPTION
  WHEN OTHERS THEN
    RAISE;
END;
$$;


-- ── Escrow ledger column additions (if not already present from B16) ───────
-- release_escrow_for_booking writes these columns.
-- Only adds if missing — safe to run multiple times.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'refund_amount'
  ) THEN
    ALTER TABLE public.escrow_ledger ADD COLUMN refund_amount numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'platform_amount'
  ) THEN
    ALTER TABLE public.escrow_ledger ADD COLUMN platform_amount numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'fee_amount'
  ) THEN
    ALTER TABLE public.escrow_ledger ADD COLUMN fee_amount numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'penalty_amount'
  ) THEN
    ALTER TABLE public.escrow_ledger ADD COLUMN penalty_amount numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'released_at'
  ) THEN
    ALTER TABLE public.escrow_ledger ADD COLUMN released_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'operator_payout'
  ) THEN
    -- Rename from old driver_payout if it exists, else add fresh
    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name   = 'escrow_ledger'
        AND column_name  = 'driver_payout'
    ) THEN
      ALTER TABLE public.escrow_ledger RENAME COLUMN driver_payout TO operator_payout;
    ELSE
      ALTER TABLE public.escrow_ledger ADD COLUMN operator_payout numeric;
    END IF;
  END IF;
END;
$$;


-- ── Drop stale driver_id column if it exists ───────────────────────────────
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'escrow_ledger'
      AND column_name  = 'driver_id'
  ) THEN
    ALTER TABLE public.escrow_ledger DROP COLUMN driver_id;
  END IF;
END;
$$;