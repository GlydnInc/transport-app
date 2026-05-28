-- =============================================================
-- GLYDN MIGRATION: SECURE VERIFICATION & MULTI-CHANNEL OTP ENGINE
-- File: supabase/migrations/008_verification_tokens_engine.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL, -- SHA-256 hash of the cleartext numeric token
    channel TEXT NOT NULL CHECK (channel IN ('email', 'whatsapp')),
    recipient TEXT NOT NULL, -- Target email address or clean international phone string
    is_verified BOOLEAN NOT NULL DEFAULT false,
    attempts_count INT NOT NULL DEFAULT 0 CHECK (attempts_count <= 5), -- Mitigates brute-force attacks
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.verification_tokens ENABLE ROW LEVEL SECURITY;

-- Security Rule: Users can view their own validation states, but never modify them directly without matching token checks
CREATE POLICY "Users view own tokens" 
    ON public.verification_tokens FOR SELECT 
    USING (auth.uid() = user_id);

-- Optimized compound index for fast lookups during active sign-in sessions
CREATE INDEX IF NOT EXISTS idx_verification_tokens_lookup 
    ON public.verification_tokens (user_id, channel, is_verified) 
    WHERE (is_verified = false);

-- =============================================================
-- ATOMIC STORED PROCEDURE: GENERATE SEED TOKEN WITHOUT OVERHEAD
-- =============================================================
CREATE OR REPLACE FUNCTION public.generate_secure_otp(
    p_user_id UUID,
    p_channel TEXT,
    p_recipient TEXT,
    p_cleartext_token TEXT -- Passed securely from edge runtime
)
RETURNS VOID AS $$
BEGIN
    -- Automatically invalidate any prior unexpired tokens for this channel to prevent replay spam
    UPDATE public.verification_tokens 
    SET is_verified = true 
    WHERE user_id = p_user_id AND channel = p_channel AND is_verified = false;

    -- Insert the fresh tracking node with a crisp 10-minute validity horizon
    INSERT INTO public.verification_tokens (
        user_id,
        token_hash,
        channel,
        recipient,
        expires_at
    ) VALUES (
        p_user_id,
        encode(digest(p_cleartext_token, 'sha256'), 'hex'), -- Hardened cryptographic hash signature
        p_channel,
        p_recipient,
        now() + INTERVAL '10 minutes'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;