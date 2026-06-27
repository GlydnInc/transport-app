-- migration: 006_wallet_schema_cleanup.sql
-- Drops dead transaction_ledger table.
-- Fixes wallet buffer trigger to canonical ₦1,000 (100,000 kobo).
-- Drops debit_passenger_wallet RPC (banned term "passenger").
-- Confirms wallets table uses balance_kobo column.

-- ─── 1. Drop dead transaction_ledger table ───────────────────────────────────

DROP TABLE IF EXISTS public.transaction_ledger CASCADE;

-- ─── 2. Fix wallet buffer trigger ────────────────────────────────────────────
-- Old trigger used 50,000 (₦500). Canonical is 100,000 kobo (₦1,000).
-- This replaces the enforce_wallet_buffer_debit trigger function.

CREATE OR REPLACE FUNCTION public.enforce_wallet_buffer_debit()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Canonical minimum buffer: 100,000 kobo = ₦1,000
  IF NEW.balance_kobo < 100000 THEN
    RAISE EXCEPTION
      'Wallet balance cannot fall below the ₦1,000 minimum buffer. Current: % kobo, Attempted: % kobo',
      OLD.balance_kobo, NEW.balance_kobo
    USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

-- Re-attach trigger (DROP + CREATE to reset in case it existed under old name)
DROP TRIGGER IF EXISTS enforce_wallet_buffer_debit ON public.wallets;

CREATE TRIGGER enforce_wallet_buffer_debit
  BEFORE UPDATE OF balance_kobo
  ON public.wallets
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_wallet_buffer_debit();

-- ─── 3. Drop banned-term RPC ─────────────────────────────────────────────────
-- debit_passenger_wallet uses banned term "passenger". Dropping.
-- Canonical replacement is the application-layer deficit-engine.ts +
-- release_escrow_for_booking RPC for booking deductions.

DROP FUNCTION IF EXISTS public.debit_passenger_wallet CASCADE;

-- ─── 4. Verify wallets table has balance_kobo ────────────────────────────────
-- Run this SELECT after applying migration to confirm column exists.
-- If it returns 0 rows, the column is missing and you must paste the
-- full `wallets` table schema for remediation.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'wallets'
      AND column_name  = 'balance_kobo'
  ) THEN
    RAISE EXCEPTION
      'COLUMN MISSING: wallets.balance_kobo does not exist. '
      'Paste full wallets schema — wallet page cannot be deployed until this is resolved.';
  END IF;
END;
$$;

-- ─── 5. Confirm transaction_ledger is gone ────────────────────────────────────
-- After migration, this should return 0 rows.
-- SELECT table_name FROM information_schema.tables
-- WHERE table_schema = 'public' AND table_name = 'transaction_ledger';