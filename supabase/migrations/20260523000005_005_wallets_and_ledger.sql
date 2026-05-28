-- =============================================================
-- GLYDN MIGRATION: WALLETS & TRANSACTIONS LEDGER SCHEMA
-- File: supabase/migrations/20260523555555_005_wallets_and_ledger.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE RESTRICT,
    balance_pence BIGINT NOT NULL DEFAULT 0 CHECK (balance_pence >= 0),
    currency TEXT NOT NULL DEFAULT 'NGN',
    minimum_buffer_pence BIGINT NOT NULL DEFAULT 50000, -- ₦500.00 Minimum Buffer
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own wallet" 
    ON public.wallets FOR SELECT USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.transaction_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE RESTRICT,
    reference_id TEXT NOT NULL UNIQUE,
    amount_pence BIGINT NOT NULL CHECK (amount_pence <> 0),
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('funding', 'booking_debit', 'booking_refund', 'forfeiture_credit', 'penalty_charge', 'recovery_premium')),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.transaction_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own ledger" 
    ON public.transaction_ledger FOR SELECT 
    USING (EXISTS (SELECT 1 FROM public.wallets w WHERE w.id = wallet_id AND w.user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_ledger_wallet_type ON public.transaction_ledger(wallet_id, transaction_type);

-- =============================================================
-- FIXED PRODUCTION ENFORCEMENT ENGINE: ATOMIC MUTATION LOOP
-- =============================================================
CREATE OR REPLACE FUNCTION public.enforce_wallet_buffer_debit()
RETURNS TRIGGER AS $$
DECLARE
    v_new_balance BIGINT;
    v_buffer BIGINT;
BEGIN
    -- Perform an atomic, locked update to the target wallet record directly
    UPDATE public.wallets 
    SET balance_pence = balance_pence + NEW.amount_pence,
        updated_at = now()
    WHERE id = NEW.wallet_id
    RETURNING balance_pence, minimum_buffer_pence INTO v_new_balance, v_buffer;

    -- Enforce the buffer constraint formula post-mutation on debit actions
    IF NEW.amount_pence < 0 AND v_new_balance < v_buffer THEN
        RAISE EXCEPTION 'Financial Ledger Violation: Transaction invalidates required System Minimum Buffer (₦500)';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_enforce_wallet_buffer_debit
    BEFORE INSERT ON public.transaction_ledger
    FOR EACH ROW EXECUTE FUNCTION public.enforce_wallet_buffer_debit();