-- GLYDN MODULE 3 — Escort Preferences Structural Schema Migration

-- 1. Create custom enum types for safety scopes and modes if they don't exist
DO $$ BEGIN
    CREATE TYPE safety_activation_scope AS ENUM ('always', 'trips_only', 'manual');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE escort_recording_mode AS ENUM ('audio', 'video', 'instinct');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Construct the core escort_preferences relational table
CREATE TABLE IF NOT EXISTS public.escort_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    activation_scope safety_activation_scope NOT NULL DEFAULT 'trips_only',
    preferred_mode escort_recording_mode NOT NULL DEFAULT 'audio',
    instinct_sensitivity NUMERIC(3,2) NOT NULL DEFAULT 0.50,
    max_clip_duration_sec INT NOT NULL DEFAULT 120,
    upload_on_wifi_only BOOLEAN NOT NULL DEFAULT FALSE,
    run_in_background BOOLEAN NOT NULL DEFAULT TRUE,
    noise_suppression BOOLEAN NOT NULL DEFAULT TRUE,
    speaker_diarization BOOLEAN NOT NULL DEFAULT FALSE,
    mic_permission_granted BOOLEAN NOT NULL DEFAULT FALSE,
    cam_permission_granted BOOLEAN NOT NULL DEFAULT FALSE,
    permission_granted_at TIMESTAMPTZ,
    permission_context TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints & Foreign Key Bindings
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT check_sensitivity CHECK (instinct_sensitivity >= 0.00 AND instinct_sensitivity <= 1.00)
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.escort_preferences ENABLE ROW LEVEL SECURITY;

-- 4. Construct Isolation Access Policies
DO $$ BEGIN
    DROP POLICY IF EXISTS "Users can view their own escort preferences" ON public.escort_preferences;
    DROP POLICY IF EXISTS "Users can modify their own escort preferences" ON public.escort_preferences;
EXCEPTION
    WHEN undefined_object THEN NULL;
END $$;

CREATE POLICY "Users can view their own escort preferences" 
    ON public.escort_preferences 
    FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can modify their own escort preferences" 
    ON public.escort_preferences 
    FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own initial escort preferences" 
    ON public.escort_preferences 
    FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- 5. Auto-update update_at timestamps trigger engine
CREATE OR REPLACE FUNCTION update_escort_preferences_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_update_escort_preferences ON public.escort_preferences;
CREATE TRIGGER tr_update_escort_preferences
    BEFORE UPDATE ON public.escort_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_escort_preferences_timestamp();
