-- supabase/migrations/20260615000002_a1_increment_wallet_rpc.sql
-- Purpose: Atomic wallet credit RPC — race-safe, returns new balance
-- Used by: Korapay webhook handler (charge.success → wallet top-up)

CREATE OR REPLACE FUNCTION public.increment_wallet(
  p_user_id     uuid,
  p_amount_kobo bigint
)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_balance bigint;
BEGIN
  -- Lock row first to prevent concurrent wallet credit races
  PERFORM 1 FROM public.wallets
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'WALLET_NOT_FOUND: user_id=%', p_user_id;
  END IF;

  UPDATE public.wallets
  SET
    balance    = balance + p_amount_kobo,
    updated_at = now()
  WHERE user_id  = p_user_id
  RETURNING (balance)::bigint INTO v_new_balance;

  RETURN v_new_balance;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_wallet(uuid, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_wallet(uuid, bigint) TO service_role;