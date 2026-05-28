-- =============================================================
-- GLYDN MIGRATION: SECURITY, ESCORT & PANIC EXTENSIONS SCHEMA
-- File: supabase/migrations/20260523666666_006_safety_and_escort_extensions.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.escort_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    trip_id UUID,
    status TEXT NOT NULL DEFAULT 'recording' CHECK (status IN ('recording', 'paused', 'uploading', 'completed')),
    recording_mode TEXT NOT NULL CHECK (recording_mode IN ('audio', 'video', 'instinct')),
    resolved_mode TEXT CHECK (resolved_mode IN ('audio', 'video')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ
);

ALTER TABLE public.escort_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users handle own escort sessions" 
    ON public.escort_sessions FOR ALL USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.panic_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    escort_session_id UUID REFERENCES public.escort_sessions(id),
    trip_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('inactive', 'countdown', 'active', 'resolved')),
    trigger_source TEXT NOT NULL CHECK (trigger_source IN ('manual_button', 'pattern_stop', 'impact_detection', 'route_deviation', 'no_response')),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES public.profiles(id),
    resolution_note TEXT,
    contacts_notified UUID[] DEFAULT '{}'::UUID[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.panic_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own panic loops" 
    ON public.panic_sessions FOR ALL USING (auth.uid() = user_id);

-- High-concurrency state polling optimization indexes
CREATE INDEX IF NOT EXISTS idx_panic_sessions_user_status ON public.panic_sessions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_escort_sessions_user_status ON public.escort_sessions(user_id, status);