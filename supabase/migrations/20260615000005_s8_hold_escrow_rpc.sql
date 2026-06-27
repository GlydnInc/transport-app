-- 20260615000005_s8_hold_escrow_rpc.sql
-- Blocker #2 — atomic escrow hold. Single transaction, row-locked.

CREATE OR REPLACE FUNCTION hold_escrow_for_booking(
  p_booking_id uuid,
  p_user_id uuid,
  p_amount_kobo bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_balance numeric;
  v_wallet_id uuid;
  v_escrow_id uuid;
BEGIN
  IF p_amount_kobo IS NULL OR p_amount_kobo <= 0 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT' USING ERRCODE = 'P0001';
  END IF;

  -- Row-lock the wallet first to prevent concurrent debits
  SELECT id, balance INTO v_wallet_id, v_wallet_balance
  FROM wallets
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF v_wallet_id IS NULL THEN
    RAISE EXCEPTION 'WALLET_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  IF (v_wallet_balance * 100)::bigint < p_amount_kobo THEN
    RAISE EXCEPTION 'INSUFFICIENT_BALANCE' USING ERRCODE = 'P0003';
  END IF;

  -- Debit wallet (legacy numeric column, stored as naira; convert kobo -> naira)
  UPDATE wallets
  SET balance = balance - (p_amount_kobo::numeric / 100),
      escrow_balance = COALESCE(escrow_balance, 0) + (p_amount_kobo::numeric / 100),
      updated_at = now()
  WHERE id = v_wallet_id;

  -- Insert escrow ledger row
  INSERT INTO escrow_ledger (
    booking_id,
    rider_id,
    held_amount,
    status,
    created_at
  ) VALUES (
    p_booking_id,
    p_user_id,
    p_amount_kobo::numeric / 100,
    'HELD',
    now()
  )
  RETURNING id INTO v_escrow_id;

  -- Update booking escrow fields
  UPDATE bookings
  SET escrow_held_at = now(),
      escrow_ledger_id = v_escrow_id,
      updated_at = now()
  WHERE id = p_booking_id;

  RETURN jsonb_build_object(
    'success', true,
    'escrow_id', v_escrow_id,
    'wallet_id', v_wallet_id,
    'held_amount_kobo', p_amount_kobo
  );
END;
$$;