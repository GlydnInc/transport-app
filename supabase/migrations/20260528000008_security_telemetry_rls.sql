-- ============================================================================
-- GLYDN SECURITY TELEMETRY RLS MIGRATION
-- Target tables: sos_escalations, location_pings, security_exceptions
-- Role gate: app_metadata.role IN ('admin', 'superadmin') via JWT claims
-- ============================================================================

-- ── Table dependencies ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sos_escalations (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  cruiser_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cruise_id         uuid,
  booking_id        uuid,
  escalation_type   text        NOT NULL,
  status            text        NOT NULL DEFAULT 'OPEN',
  metadata          jsonb       NOT NULL DEFAULT '{}',
  resolved_at       timestamptz,
  resolved_by       uuid,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.location_pings (
  id           uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  cruiser_id   uuid          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cruise_id    uuid,
  booking_id   uuid,
  lat          numeric(10,7) NOT NULL,
  lng          numeric(10,7) NOT NULL,
  accuracy_m   numeric,
  metadata     jsonb         NOT NULL DEFAULT '{}',
  pinged_at    timestamptz   NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.security_exceptions (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type    text        NOT NULL,
  entity_id      uuid        NOT NULL,
  exception_type text        NOT NULL,
  severity       text        NOT NULL DEFAULT 'LOW',
  metadata       jsonb       NOT NULL DEFAULT '{}',
  resolved_at    timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.emergency_contacts (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  cruiser_id   uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name         text        NOT NULL,
  phone        text        NOT NULL,
  relationship text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- ── Enable + Force RLS ────────────────────────────────────────────────────────
ALTER TABLE public.sos_escalations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_pings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts  ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.sos_escalations     FORCE ROW LEVEL SECURITY;
ALTER TABLE public.location_pings      FORCE ROW LEVEL SECURITY;
ALTER TABLE public.security_exceptions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts  FORCE ROW LEVEL SECURITY;

-- ── Drop stale policies ───────────────────────────────────────────────────────
DROP POLICY IF EXISTS "admin_all_sos"        ON public.sos_escalations;
DROP POLICY IF EXISTS "admin_all_pings"      ON public.location_pings;
DROP POLICY IF EXISTS "admin_all_exceptions" ON public.security_exceptions;
DROP POLICY IF EXISTS "admin_all_contacts"   ON public.emergency_contacts;
DROP POLICY IF EXISTS "cruiser_insert_sos"   ON public.sos_escalations;
DROP POLICY IF EXISTS "cruiser_read_sos"     ON public.sos_escalations;
DROP POLICY IF EXISTS "cruiser_insert_ping"  ON public.location_pings;
DROP POLICY IF EXISTS "cruiser_read_ping"    ON public.location_pings;
DROP POLICY IF EXISTS "cruiser_insert_exc"   ON public.security_exceptions;
DROP POLICY IF EXISTS "cruiser_own_contacts" ON public.emergency_contacts;

-- ── JWT role helper ───────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.glydn_jwt_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '')
$$;

-- ── Admin full-access policies ────────────────────────────────────────────────
CREATE POLICY "admin_all_sos"
  ON public.sos_escalations FOR ALL TO authenticated
  USING      (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

CREATE POLICY "admin_all_pings"
  ON public.location_pings FOR ALL TO authenticated
  USING      (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

CREATE POLICY "admin_all_exceptions"
  ON public.security_exceptions FOR ALL TO authenticated
  USING      (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

CREATE POLICY "admin_all_contacts"
  ON public.emergency_contacts FOR ALL TO authenticated
  USING      (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

-- ── Cruiser scoped policies ───────────────────────────────────────────────────
CREATE POLICY "cruiser_insert_sos"
  ON public.sos_escalations FOR INSERT TO authenticated
  WITH CHECK (cruiser_id = auth.uid());

CREATE POLICY "cruiser_read_sos"
  ON public.sos_escalations FOR SELECT TO authenticated
  USING (cruiser_id = auth.uid());

CREATE POLICY "cruiser_insert_ping"
  ON public.location_pings FOR INSERT TO authenticated
  WITH CHECK (cruiser_id = auth.uid());

CREATE POLICY "cruiser_read_ping"
  ON public.location_pings FOR SELECT TO authenticated
  USING (cruiser_id = auth.uid());

CREATE POLICY "cruiser_insert_exc"
  ON public.security_exceptions FOR INSERT TO authenticated
  WITH CHECK (true); -- no user-scoped col; admin reads all

CREATE POLICY "cruiser_own_contacts"
  ON public.emergency_contacts FOR ALL TO authenticated
  USING      (cruiser_id = auth.uid())
  WITH CHECK (cruiser_id = auth.uid());

-- ── Role provisioning ─────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.glydn_set_user_role(
  target_user_id UUID,
  target_role     TEXT
)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF target_role NOT IN ('admin', 'superadmin') THEN
    RAISE EXCEPTION 'glydn_set_user_role: invalid role "%"', target_role;
  END IF;
  UPDATE auth.users
  SET raw_app_meta_data =
    COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', target_role)
  WHERE id = target_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'glydn_set_user_role: user % not found', target_user_id;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.glydn_set_user_role(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.glydn_set_user_role(UUID, TEXT) TO service_role;

-- ── Role revocation ───────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.glydn_revoke_user_role(target_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE auth.users
  SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) - 'role'
  WHERE id = target_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'glydn_revoke_user_role: user % not found', target_user_id;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.glydn_revoke_user_role(UUID) FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.glydn_revoke_user_role(UUID) TO service_role;