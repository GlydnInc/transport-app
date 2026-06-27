-- ── Step 40 Corrective Patch v2 ───────────────────────────────────────────────
-- booking_waitlists: passenger_id IS the correct column — policies left as-is
-- Fixes: loyalty_points_ledger role, bookings service_role,
--        location_driver_insert drop, wallets 3 missing policies

-- ── 1. loyalty_points_ledger — fix role 'passenger' → 'cruiser' ──────────────

DROP POLICY IF EXISTS "loyalty_points_ledger_read_own_passenger" ON public.loyalty_points_ledger;

CREATE POLICY "loyalty_points_ledger_read_own_cruiser"
  ON public.loyalty_points_ledger
  FOR SELECT
  TO authenticated
  USING (
    profile_id = auth.uid()
    AND (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid()) = 'cruiser'
  );

-- ── 2. bookings — fix service_role policy from {public} to {service_role} ────

DROP POLICY IF EXISTS "bookings: service role all" ON public.bookings;

CREATE POLICY "bookings: service role all"
  ON public.bookings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ── 3. location_history — drop stale duplicate ───────────────────────────────

DROP POLICY IF EXISTS "location_driver_insert" ON public.location_history;

-- ── 4. wallets — drop legacy, create 4 canonical policies ────────────────────

DROP POLICY IF EXISTS "Users can view own wallet"  ON public.wallets;
DROP POLICY IF EXISTS "wallets_owner_read"         ON public.wallets;
DROP POLICY IF EXISTS "wallets_owner_update"       ON public.wallets;
DROP POLICY IF EXISTS "wallets_read_admin"         ON public.wallets;
DROP POLICY IF EXISTS "wallets_service_role_all"   ON public.wallets;

CREATE POLICY "wallets_owner_read"
  ON public.wallets
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "wallets_owner_update"
  ON public.wallets
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "wallets_read_admin"
  ON public.wallets
  FOR SELECT
  TO authenticated
  USING (
    (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid())
    = ANY (ARRAY['super','lead','admin','staff'])
  );

CREATE POLICY "wallets_service_role_all"
  ON public.wallets
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);