-- =============================================================================
-- GLYDN Migration: OD2 — glydn_locations
-- File: supabase/migrations/20260616000012_od2_glydn_locations.sql
-- Purpose: Create glydn_locations table — GLYDN network location registry
--          Covers terminals, hubs, zones, landmarks, bus stops, cities
-- Tier:    1=Lagos(Priority) 2=Major 3=Secondary 4=Emerging
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.glydn_locations (
  id               uuid                     PRIMARY KEY DEFAULT gen_random_uuid(),
  name             text                     NOT NULL,
  short_code       text                     NOT NULL UNIQUE,
  state            text                     NOT NULL,
  state_code       text                     NOT NULL,
  region           text                     NOT NULL,
  tier             smallint                 NOT NULL CHECK (tier BETWEEN 1 AND 4),
  location_type    text                     NOT NULL CHECK (
                     location_type IN (
                       'TERMINAL','HUB','ZONE','LANDMARK','BUS_STOP','CITY'
                     )
                   ),
  parent_id        uuid                     REFERENCES public.glydn_locations(id)
                                            ON DELETE SET NULL,
  lat              double precision,
  lng              double precision,
  is_active        boolean                  NOT NULL DEFAULT true,
  is_origin        boolean                  NOT NULL DEFAULT true,
  is_destination   boolean                  NOT NULL DEFAULT true,
  metadata         jsonb                    NOT NULL DEFAULT '{}',
  created_at       timestamptz              NOT NULL DEFAULT now(),
  updated_at       timestamptz              NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_glydn_locations_tier
  ON public.glydn_locations (tier);

CREATE INDEX IF NOT EXISTS idx_glydn_locations_state_code
  ON public.glydn_locations (state_code);

CREATE INDEX IF NOT EXISTS idx_glydn_locations_type
  ON public.glydn_locations (location_type);

CREATE INDEX IF NOT EXISTS idx_glydn_locations_parent_id
  ON public.glydn_locations (parent_id);

CREATE INDEX IF NOT EXISTS idx_glydn_locations_active
  ON public.glydn_locations (is_active)
  WHERE is_active = true;

-- RLS
ALTER TABLE public.glydn_locations ENABLE ROW LEVEL SECURITY;

-- Public read — all authenticated users can read active locations
DROP POLICY IF EXISTS "glydn_locations_read" ON public.glydn_locations;
CREATE POLICY "glydn_locations_read"
  ON public.glydn_locations
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Anon can also read active locations (for preview without login)
DROP POLICY IF EXISTS "glydn_locations_read_anon" ON public.glydn_locations;
CREATE POLICY "glydn_locations_read_anon"
  ON public.glydn_locations
  FOR SELECT
  TO anon
  USING (is_active = true);

-- Only service_role writes (Admin CRM uses service_role)
DROP POLICY IF EXISTS "glydn_locations_write_service" ON public.glydn_locations;
CREATE POLICY "glydn_locations_write_service"
  ON public.glydn_locations
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Grants
GRANT SELECT ON public.glydn_locations TO authenticated;
GRANT SELECT ON public.glydn_locations TO anon;
GRANT ALL    ON public.glydn_locations TO service_role;

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_glydn_locations_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_glydn_locations_updated_at
  ON public.glydn_locations;

CREATE TRIGGER trg_glydn_locations_updated_at
  BEFORE UPDATE ON public.glydn_locations
  FOR EACH ROW EXECUTE FUNCTION public.set_glydn_locations_updated_at();