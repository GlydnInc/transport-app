-- ============================================================================
-- GLYDN SECURITY TELEMETRY RLS MIGRATION
-- Target tables: sos_escalations, location_pings, security_exceptions
-- Role gate: app_metadata.role IN ('admin', 'superadmin') via JWT claims
-- ============================================================================

-- ─── Enable RLS ──────────────────────────────────────────────────────────────

ALTER TABLE public.sos_escalations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_pings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_exceptions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.sos_escalations     FORCE ROW LEVEL SECURITY;
ALTER TABLE public.location_pings      FORCE ROW LEVEL SECURITY;
ALTER TABLE public.security_exceptions FORCE ROW LEVEL SECURITY;

-- ─── Drop stale policies if re-running migration ──────────────────────────────

DROP POLICY IF EXISTS "admin_all_sos"        ON public.sos_escalations;
DROP POLICY IF EXISTS "admin_all_pings"      ON public.location_pings;
DROP POLICY IF EXISTS "admin_all_exceptions" ON public.security_exceptions;
DROP POLICY IF EXISTS "passenger_insert_sos" ON public.sos_escalations;
DROP POLICY IF EXISTS "operator_insert_ping" ON public.location_pings;
DROP POLICY IF EXISTS "operator_insert_exc"  ON public.security_exceptions;
DROP POLICY IF EXISTS "passenger_read_sos"   ON public.sos_escalations;
DROP POLICY IF EXISTS "operator_read_ping"   ON public.location_pings;

-- ─── Helper: extract role from JWT app_metadata ───────────────────────────────

CREATE OR REPLACE FUNCTION public.glydn_jwt_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    auth.jwt() -> 'app_metadata' ->> 'role',
    ''
  )
$$;

-- ─── Admin/Superadmin Full-Access Policies ────────────────────────────────────

CREATE POLICY "admin_all_sos"
  ON public.sos_escalations
  FOR ALL
  TO authenticated
  USING (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

CREATE POLICY "admin_all_pings"
  ON public.location_pings
  FOR ALL
  TO authenticated
  USING (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

CREATE POLICY "admin_all_exceptions"
  ON public.security_exceptions
  FOR ALL
  TO authenticated
  USING (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

-- ─── Passenger Write Policies (INSERT only, own trip SOS) ─────────────────────

CREATE POLICY "passenger_insert_sos"
  ON public.sos_escalations
  FOR INSERT
  TO authenticated
  WITH CHECK (passenger_id = auth.uid()::text);

CREATE POLICY "passenger_read_sos"
  ON public.sos_escalations
  FOR SELECT
  TO authenticated
  USING (passenger_id = auth.uid()::text);

-- ─── Operator Write Policies (INSERT only, own location pings) ────────────────

CREATE POLICY "operator_insert_ping"
  ON public.location_pings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    passenger_id = auth.uid()::text
    OR operator_id = auth.uid()::text
  );

CREATE POLICY "operator_read_ping"
  ON public.location_pings
  FOR SELECT
  TO authenticated
  USING (
    passenger_id = auth.uid()::text
    OR operator_id = auth.uid()::text
  );

CREATE POLICY "operator_insert_exc"
  ON public.security_exceptions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    passenger_id = auth.uid()::text
    OR operator_id = auth.uid()::text
  );

-- ─── Emergency Contacts Table RLS ────────────────────────────────────────────

ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_all_contacts"      ON public.emergency_contacts;
DROP POLICY IF EXISTS "passenger_own_contacts"  ON public.emergency_contacts;

CREATE POLICY "admin_all_contacts"
  ON public.emergency_contacts
  FOR ALL
  TO authenticated
  USING (public.glydn_jwt_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.glydn_jwt_role() IN ('admin', 'superadmin'));

CREATE POLICY "passenger_own_contacts"
  ON public.emergency_contacts
  FOR ALL
  TO authenticated
  USING (passenger_id = auth.uid()::text)
  WITH CHECK (passenger_id = auth.uid()::text);

-- ─── Role Provisioning Function ───────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.glydn_set_user_role(
  target_user_id UUID,
  target_role     TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF target_role NOT IN ('admin', 'superadmin') THEN
    RAISE EXCEPTION 'glydn_set_user_role: invalid role "%". Allowed: admin, superadmin', target_role;
  END IF;

  UPDATE auth.users
  SET raw_app_meta_data =
    COALESCE(raw_app_meta_data, '{}'::jsonb)
    || jsonb_build_object('role', target_role)
  WHERE id = target_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'glydn_set_user_role: user % not found', target_user_id;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.glydn_set_user_role(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.glydn_set_user_role(UUID, TEXT) TO service_role;

-- ─── Role Revocation Helper ───────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.glydn_revoke_user_role(target_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE auth.users
  SET raw_app_meta_data =
    COALESCE(raw_app_meta_data, '{}'::jsonb)
    - 'role'
  WHERE id = target_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'glydn_revoke_user_role: user % not found', target_user_id;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.glydn_revoke_user_role(UUID) FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.glydn_revoke_user_role(UUID) TO service_role;
