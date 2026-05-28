-- =============================================================
-- GLYDN MIGRATION: TELEMETRY ENGINE & EMERGENCY CONTACTS SCHEMA
-- File: supabase/migrations/20260523777777_007_telemetry_and_contacts_pipeline.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.location_history (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    trip_id UUID,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    altitude_m DOUBLE PRECISION DEFAULT 0.0,
    speed_ms DOUBLE PRECISION DEFAULT 0.0,
    heading_deg DOUBLE PRECISION DEFAULT 0.0,
    accuracy_m DOUBLE PRECISION DEFAULT 0.0,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.location_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users insert own telemetry streams" 
    ON public.location_history FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users view own telemetry history" 
    ON public.location_history FOR SELECT USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    slot INT NOT NULL CHECK (slot BETWEEN 1 AND 3),
    full_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email TEXT NOT NULL,
    physical_address TEXT,
    relationship TEXT,
    notify_by_sms BOOLEAN NOT NULL DEFAULT true,
    notify_by_email BOOLEAN NOT NULL DEFAULT true,
    notify_by_call BOOLEAN NOT NULL DEFAULT false,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verified_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, slot)
);

ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage emergency profile nodes" 
    ON public.emergency_contacts FOR ALL USING (auth.uid() = user_id);

-- Global Administrative Override Policy
CREATE POLICY admin_override_all_location ON public.location_history FOR ALL 
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));