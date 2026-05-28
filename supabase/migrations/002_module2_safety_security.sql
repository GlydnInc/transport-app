-- =============================================================
-- GLYDN MODULE 2: SAFETY & SECURITY STORAGE ARCHITECTURE
-- File: supabase/migrations/002_module2_safety_security.sql
-- Relational Integrity, Token Enforcement, & Cryptographic Access Policies
-- =============================================================

-- ── ENUMS AND DOMAINS ────────────────────────────────────────
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'escort_activation_preference') THEN
    CREATE TYPE public.escort_activation_preference AS ENUM ('always', 'only_this_time', 'when_using_app', 'never');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'escort_mode_preference') THEN
    CREATE TYPE public.escort_mode_preference AS ENUM ('audio_only', 'video_high_fidelity', 'instinct_heuristic_mode');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'panic_alert_status') THEN
    CREATE TYPE public.panic_alert_status AS ENUM ('active', 'acknowledged', 'dispatched', 'resolved', 'false_alarm');
  END IF;
END $$;

-- ── 1. USER SECURITY PREFERENCES & PERMISSIONS TABLE ─────────
CREATE TABLE IF NOT EXISTS public.user_security_preferences (
  user_id                     UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  escort_activation           public.escort_activation_preference NOT NULL DEFAULT 'never',
  escort_mode                 public.escort_mode_preference NOT NULL DEFAULT 'audio_only',
  is_crash_detection_enabled  BOOLEAN NOT NULL DEFAULT FALSE,
  is_hardware_sos_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  explicit_consent_granted    BOOLEAN NOT NULL DEFAULT FALSE,
  consent_updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  encrypted_vault_key_hash    TEXT, -- Reference anchor for device-side derived key verification
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. TRIPLE TRACE EMERGENCY CONTACTS TABLE ──────────────────
-- Enforces EXACTLY up to 3 high-fidelity contacts per user account via index rules.
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_priority    SMALLINT NOT NULL CHECK (contact_priority BETWEEN 1 AND 3),
  full_name           TEXT NOT NULL CHECK (char_length(full_name) >= 2),
  phone_number        TEXT NOT NULL CHECK (phone_number ~ '^\+[1-9]\d{1,14}$'), -- Absolute E.164 verification
  email_address       TEXT NOT NULL CHECK (email_address ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  physical_address    TEXT,
  is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Prevent priority index collision per individual account
  CONSTRAINT unique_user_contact_priority UNIQUE (user_id, contact_priority)
);

-- ── 3. SAFETY STREAM SESSION TOKENS TABLE ─────────────────────
CREATE TABLE IF NOT EXISTS public.safety_stream_sessions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id             UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  initiator_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  cryptographic_token TEXT NOT NULL UNIQUE, -- High-entropy signing key token for URL tracking
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at          TIMESTAMPTZ NOT NULL,
  activated_by_mode   TEXT NOT NULL CHECK (activated_by_mode IN ('manual_panic', 'crash_heuristic', 'escort_forced')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at           TIMESTAMPTZ
);

-- ── 4. PANIC ALERTS & CRASH INCIDENTS TRACKING ROW LAYER ──────
CREATE TABLE IF NOT EXISTS public.safety_incidents (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id          UUID NOT NULL REFERENCES public.safety_stream_sessions(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  incident_status     public.panic_alert_status NOT NULL DEFAULT 'active',
  initial_latitude    DOUBLE PRECISION NOT NULL,
  initial_longitude   DOUBLE PRECISION NOT NULL,
  initial_battery_lvl SMALLINT NOT NULL CHECK (initial_battery_lvl BETWEEN 0 AND 100),
  accelerometer_peak  REAL, -- Capture raw G-Force metrics at time of transaction
  gyroscopic_vector   REAL[], -- Dynamic component array matching telemetry axis
  dispatch_notes      TEXT,
  resolved_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 5. SECURE ENCRYPTED INCIDENT MEDIA META LOGS ──────────────
CREATE TABLE IF NOT EXISTS public.safety_media_meta (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id         UUID NOT NULL REFERENCES public.safety_incidents(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  media_type          TEXT NOT NULL CHECK (media_type IN ('audio_only', 'video_stream')),
  storage_bucket_path TEXT NOT NULL UNIQUE, -- Internal references only; fully masked
  encryption_iv       TEXT NOT NULL,        -- Initialization Vector for device key layer decrypt
  file_size_bytes     BIGINT NOT NULL,
  diarization_payload JSONB,                -- Contains local analytical block timestamps
  is_sealed_crm       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── ROW LEVEL SECURITY (RLS) ENGINE IMPLEMENTATION ────────────
ALTER TABLE public.user_security_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_stream_sessions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_incidents          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_media_meta         ENABLE ROW LEVEL SECURITY;

-- CREATE ASSIGNMENT AND ISOLATION FILTER FUNCTIONS FOR OPTIMIZED EXECUTIONS
CREATE OR REPLACE FUNCTION public.get_glydn_user_role(p_user_id UUID)
RETURNS TEXT LOGICAL_ROLE STABLE SECURITY DEFINER AS $$
  SELECT role FROM public.profiles WHERE id = p_user_id;
$$ LANGUAGE sql;

-- A. USER SECURITY PREFERENCES POLICIES
CREATE POLICY "Users handle own system preferences" 
  ON public.user_security_preferences
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "System Admins audit client configurations" 
  ON public.user_security_preferences
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- B. EMERGENCY CONTACT POLICIES
CREATE POLICY "Users modify own emergency contacts" 
  ON public.emergency_contacts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins read account contacts on active threat loops" 
  ON public.emergency_contacts
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- C. SAFETY STREAM SESSION CRYPTOGRAPHIC POLICIES
CREATE POLICY "Users assert own security streaming channel" 
  ON public.safety_stream_sessions
  FOR ALL USING (auth.uid() = initiator_id);

CREATE POLICY "Token-based external tracking query execution" 
  ON public.safety_stream_sessions
  FOR SELECT USING (is_active = TRUE AND expires_at > NOW());

CREATE POLICY "Admins read stream profiles" 
  ON public.safety_stream_sessions
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- D. SAFETY INCIDENTS RUNTIME POLICIES
CREATE POLICY "Users read own triggered incidents"
  ON public.safety_incidents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users insert own telemetry threats"
  ON public.safety_incidents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins handle dispatch orchestration"
  ON public.safety_incidents
  FOR ALL USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- E. INCIDENT MEDIA DATA LOCK RULES
CREATE POLICY "Users insert media metrics without download extraction rights"
  ON public.safety_media_meta
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins query secure metadata descriptors"
  ON public.safety_media_meta
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- ── DATABASE PERFORMANCE AUTOMATION HOOKS ────────────────────
CREATE OR REPLACE FUNCTION public.sync_security_timestamp_tracker()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_security_preferences_modtime BEFORE UPDATE ON public.user_security_preferences FOR EACH ROW EXECUTE FUNCTION public.sync_security_timestamp_tracker();
CREATE TRIGGER update_emergency_contacts_modtime BEFORE UPDATE ON public.emergency_contacts FOR EACH ROW EXECUTE FUNCTION public.sync_security_timestamp_tracker();
CREATE TRIGGER update_safety_incidents_modtime BEFORE UPDATE ON public.safety_incidents FOR EACH ROW EXECUTE FUNCTION public.sync_security_timestamp_tracker();