-- =============================================================
-- GLYDN MODULE 3: ESCORT STORAGE SCHEMA & POLICY CONFIGURATION
-- File: supabase/migrations/20260523111111_003_module3_escort_storage.sql
-- =============================================================

-- 1. Build core tracking table inside public schema boundaries
CREATE TABLE IF NOT EXISTS public.escort_clips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escort_session_id UUID NOT NULL,
    chunk_sequence INT NOT NULL,
    storage_path TEXT NOT NULL,
    iv_hex TEXT,
    media_type TEXT NOT NULL,
    duration_seconds INT NOT NULL,
    size_bytes BIGINT NOT NULL,
    analysis_flags TEXT[] DEFAULT '{}',
    upload_status TEXT DEFAULT 'pending',
    uploaded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp(),
    updated_at TIMESTAMPTZ DEFAULT clock_timestamp()
);

-- 2. Inject bucket entity registration record directly into the safe storage ledger
INSERT INTO storage.buckets (id, name, public)
VALUES ('escort-clips', 'escort-clips', false)
ON CONFLICT (id) DO NOTHING;

-- 3. Apply isolated standard PostgreSQL security policies directly on the target storage objects view
-- This format is universally supported across all Supabase ecosystem architectures.

-- Policy A: Allow users to upload their own encrypted stream chunk files
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users upload own clips' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users upload own clips" ON storage.objects
        FOR INSERT WITH CHECK (
            bucket_id = 'escort-clips' 
            AND auth.uid()::text = (storage.foldername(name))[2]
        );
    END IF;
END $$;

-- Policy B: Allow users to retrieve/stream their own recorded sessions back
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users read own clips' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users read own clips" ON storage.objects
        FOR SELECT USING (
            bucket_id = 'escort-clips' 
            AND auth.uid()::text = (storage.foldername(name))[2]
        );
    END IF;
END $$;

-- Policy C: Allow CRM administrators to audit any clip stream during escalations
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins read all clips' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Admins read all clips" ON storage.objects
        FOR SELECT USING (
            bucket_id = 'escort-clips'
            AND EXISTS (
                SELECT 1 FROM public.profiles
                WHERE id = auth.uid() AND role = 'admin'
            )
        );
    END IF;
END $$;

-- 4. Server-Side Security Diagnostic Telemetry Functions
CREATE OR REPLACE FUNCTION public.get_session_clip_count(p_session_id UUID)
RETURNS BIGINT
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM public.escort_clips WHERE escort_session_id = p_session_id);
END;
$$;