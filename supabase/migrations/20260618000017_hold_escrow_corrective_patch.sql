-- GLYDN — Migration 20260618000017
-- FLAG 2: Corrective patch — hold_escrow_for_booking
--
-- BUGS IN ORIGINAL (20260615000005_s8_hold_escrow_rpc.sql):
--   1. Parameter named p_user_id — canonical field is user_id (Cruiser).
--   2. INSERT INTO escrow_ledger used column 'rider_id' — does NOT exist.
--      Real column confirmed Session 17: escrow_ledger.user_id (uuid).
--   3. Wallets lookup used 'user_id = p_user_id' (join correct, param wrong).
--   4. escrow_ledger INSERT also omitted operator_id — added as NULL (nullable).
--
-- FIX: CREATE OR REPLACE replaces the function in-place.
-- Signature change: p_user_id → p_user_id (breaking for any caller using
-- named params). Callers must update to p_user_id. S16 (processBooking.ts)
-- not yet written — will use p_user_id from the start.
--
-- escrow_ledger.status: confirmed enum uses lowercase values per DOC 10
-- correction patch. Original used 'HELD' (uppercase) — corrected to 'held'.

CREATE OR REPLACE FUNCTION public.hold_escrow_for_booking(
  p_booking_id  uuid,
  p_user_id     uuid,    -- Cruiser uuid (was p_user_id — renamed for canonical alignment)
  p_amount_kobo bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_balance numeric;
  v_wallet_id      uuid;
  v_escrow_id      uuid;
BEGIN
  IF p_amount_kobo IS NULL OR p_amount_kobo <= 0 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT' USING ERRCODE = 'P0001';
  END IF;

  -- Row-lock the Cruiser wallet to prevent concurrent debits
  SELECT id, balance
    INTO v_wallet_id, v_wallet_balance
    FROM public.wallets
   WHERE user_id = p_user_id
     FOR UPDATE;

  IF v_wallet_id IS NULL THEN
    RAISE EXCEPTION 'WALLET_NOT_FOUND: user_id=%', p_user_id
      USING ERRCODE = 'P0002';
  END IF;

  -- Balance check: wallet.balance is legacy numeric (naira); convert kobo → naira
  IF (v_wallet_balance * 100)::bigint < p_amount_kobo THEN
    RAISE EXCEPTION 'INSUFFICIENT_BALANCE: required=%, available=%',
      p_amount_kobo, (v_wallet_balance * 100)::bigint
      USING ERRCODE = 'P0003';
  END IF;

  -- Debit wallet: legacy numeric stored as naira; convert kobo → naira
  UPDATE public.wallets
     SET balance        = balance - (p_amount_kobo::numeric / 100),
         escrow_balance = COALESCE(escrow_balance, 0) + (p_amount_kobo::numeric / 100),
         updated_at     = now()
   WHERE id = v_wallet_id;

  -- Insert escrow ledger row
  -- user_id = Cruiser (confirmed real column, Session 17 schema)
  -- driver_id / operator_id left NULL at hold time — set on assignment
  -- held_amount = legacy numeric naira (not kobo)
  -- status = 'held' (lowercase — confirmed escrow_status_enum value, DOC 10)
  INSERT INTO public.escrow_ledger (
    booking_id,
    user_id,
    held_amount,
    status,
    created_at
  ) VALUES (
    p_booking_id,
    p_user_id,
    p_amount_kobo::numeric / 100,
    'held',
    now()
  )
  RETURNING id INTO v_escrow_id;

  -- Stamp booking with escrow reference
  UPDATE public.bookings
     SET escrow_held_at    = now(),
         escrow_ledger_id  = v_escrow_id,
         updated_at        = now()
   WHERE id = p_booking_id;

  RETURN jsonb_build_object(
    'success',          true,
    'escrow_id',        v_escrow_id,
    'wallet_id',        v_wallet_id,
    'held_amount_kobo', p_amount_kobo
  );

EXCEPTION WHEN OTHERS THEN
  RAISE;
END;
$$;

REVOKE ALL ON FUNCTION public.hold_escrow_for_booking(uuid, uuid, bigint) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION public.hold_escrow_for_booking(uuid, uuid, bigint) TO service_role;