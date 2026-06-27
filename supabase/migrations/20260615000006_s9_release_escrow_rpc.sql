-- GLYDN Step 7 / S9 — release_booking_escrow RPC
-- Blocker #2 continuation. Splits escrow into operator_net_kobo + glydn_commission_kobo,
-- credits operator wallet, marks escrow_ledger released, stamps booking.
-- Single transaction. No insurance fields.

-- Ensure operator_net_kobo and glydn_commission_kobo exist on escrow_ledger
ALTER TABLE escrow_ledger
  ADD COLUMN IF NOT EXISTS operator_net_kobo       bigint,
  ADD COLUMN IF NOT EXISTS glydn_commission_kobo   bigint,
  ADD COLUMN IF NOT EXISTS released_at             timestamptz;

-- Ensure bookings carries the release timestamp
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS escrow_released_at      timestamptz;

-- ────────────────────────────────────────────────
-- FUNCTION
-- ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION release_booking_escrow(
  p_booking_id     uuid,
  p_operator_id    uuid,   -- uuid from driver_profiles
  p_commission_pct numeric  -- e.g. 0.15 for 15%
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_escrow        escrow_ledger%ROWTYPE;
  v_held_kobo     bigint;
  v_commission    bigint;
  v_operator_net  bigint;
  v_operator_wallet_id uuid;
BEGIN
  -- ── 1. Lock the escrow_ledger row for this booking ──────────────────────
  SELECT * INTO v_escrow
  FROM escrow_ledger
  WHERE booking_id = p_booking_id
    AND status = 'HELD'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ESCROW_NOT_FOUND_OR_ALREADY_RELEASED'
      USING ERRCODE = 'P0002';
  END IF;

  -- ── 2. Convert legacy held_amount (numeric, stored as kobo-equivalent) ──
  -- held_amount is a legacy numeric column; treat as kobo units
  v_held_kobo := v_escrow.held_amount::bigint;

  IF v_held_kobo <= 0 THEN
    RAISE EXCEPTION 'ESCROW_HELD_AMOUNT_INVALID'
      USING ERRCODE = 'P0003';
  END IF;

  -- ── 3. Compute split ─────────────────────────────────────────────────────
  v_commission   := FLOOR(v_held_kobo * p_commission_pct)::bigint;
  v_operator_net := v_held_kobo - v_commission;

  -- ── 4. Resolve operator wallet id ────────────────────────────────────────
  SELECT w.id INTO v_operator_wallet_id
  FROM wallets w
  WHERE w.user_id = p_operator_id
  FOR UPDATE;  -- lock operator wallet row

  IF NOT FOUND THEN
    RAISE EXCEPTION 'OPERATOR_WALLET_NOT_FOUND'
      USING ERRCODE = 'P0004';
  END IF;

  -- ── 5. Credit operator wallet ────────────────────────────────────────────
  UPDATE wallets
  SET
    balance    = balance + v_operator_net,  -- legacy numeric column; add kobo units
    updated_at = NOW()
  WHERE id = v_operator_wallet_id;

  -- ── 6. Clear escrow_balance on rider wallet ───────────────────────────────
  -- rider_id is stored on escrow_ledger; deduct from their escrow_balance
  UPDATE wallets
  SET
    escrow_balance = GREATEST(0, escrow_balance - v_escrow.held_amount),
    updated_at     = NOW()
  WHERE user_id = v_escrow.rider_id;

  -- ── 7. Mark escrow_ledger as RELEASED ────────────────────────────────────
  UPDATE escrow_ledger
  SET
    status                = 'RELEASED',
    operator_net_kobo     = v_operator_net,
    glydn_commission_kobo = v_commission,
    released_at           = NOW()
  WHERE id = v_escrow.id;

  -- ── 8. Stamp booking ─────────────────────────────────────────────────────
  UPDATE bookings
  SET
    escrow_released_at = NOW(),
    updated_at         = NOW()
  WHERE id = p_booking_id;

  RETURN jsonb_build_object(
    'success',               true,
    'held_kobo',             v_held_kobo,
    'operator_net_kobo',     v_operator_net,
    'glydn_commission_kobo', v_commission,
    'released_at',           NOW()
  );

EXCEPTION
  WHEN OTHERS THEN
    RAISE;  -- caller (processBooking) must ROLLBACK
END;
$$;

-- ── RLS: only service_role (server actions) may invoke this RPC ────────────
REVOKE ALL ON FUNCTION release_booking_escrow(uuid, uuid, numeric) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION release_booking_escrow(uuid, uuid, numeric) TO service_role;