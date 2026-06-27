-- ── Step 40 Corrective Patch ──────────────────────────────────────────────────
-- Fixes: booking_waitlists (cruiser_id), loyalty_points_ledger (cruiser role),
--        bookings service_role binding, location_driver_insert drop,
--        wallets missing 3 policies

-- ── 1. booking_waitlists — drop stale passenger_id policies, recreate on cruiser_id ──

DROP POLICY IF EXISTS "booking_waitlists_insert_own_passenger" ON public.booking_waitlists;
DROP POLICY IF EXISTS "booking_waitlists_read_own_passenger"   ON public.booking_waitlists;
DROP POLICY IF EXISTS "booking_waitlists_update_own_passenger" ON public.booking_waitlists;
DROP POLICY IF EXISTS "booking_waitlists_read_admin"           ON public.booking_waitlists;
DROP POLICY IF EXISTS "booking_waitlists_service_role_all"     ON public.booking_waitlists;

CREATE POLICY "booking_waitlists_insert_own_cruiser"
  ON public.booking_waitlists
  FOR INSERT
  TO authenticated
  WITH CHECK (
    cruiser_id = auth.uid()
    AND (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid()) = 'cruiser'
  );

CREATE POLICY "booking_waitlists_read_own_cruiser"
  ON public.booking_waitlists
  FOR SELECT
  TO authenticated
  USING (
    cruiser_id = auth.uid()
    AND (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid()) = 'cruiser'
  );

CREATE POLICY "booking_waitlists_update_own_cruiser"
  ON public.booking_waitlists
  FOR UPDATE
  TO authenticated
  USING (
    cruiser_id = auth.uid()
    AND (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid()) = 'cruiser'
  );

CREATE POLICY "booking_waitlists_read_admin"
  ON public.booking_waitlists
  FOR SELECT
  TO authenticated
  USING (
    (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid())
    = ANY (ARRAY['super','lead','admin','staff'])
  );

CREATE POLICY "booking_waitlists_service_role_all"
  ON public.booking_waitlists
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ── 2. loyalty_points_ledger — fix role 'passenger' → 'cruiser' ──────────────

DROP POLICY IF EXISTS "loyalty_points_ledger_read_own_passenger" ON public.loyalty_points_ledger;

CREATE POLICY "loyalty_points_ledger_read_own_cruiser"
  ON public.loyalty_points_ledger
  FOR SELECT
  TO authenticated
  USING (
    profile_id = auth.uid()
    AND (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid()) = 'cruiser'
  );

-- ── 3. bookings — fix service_role policy from {public} to {service_role} ────

DROP POLICY IF EXISTS "bookings: service role all" ON public.bookings;

CREATE POLICY "bookings: service role all"
  ON public.bookings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ── 4. location_history — drop stale duplicate ───────────────────────────────

DROP POLICY IF EXISTS "location_driver_insert" ON public.location_history;

-- ── 5. wallets — add missing 3 policies (owner update, admin read, service_role) ──

DROP POLICY IF EXISTS "Users can view own wallet"       ON public.wallets;
DROP POLICY IF EXISTS "wallets_owner_read"              ON public.wallets;
DROP POLICY IF EXISTS "wallets_owner_update"            ON public.wallets;
DROP POLICY IF EXISTS "wallets_read_admin"              ON public.wallets;
DROP POLICY IF EXISTS "wallets_service_role_all"        ON public.wallets;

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