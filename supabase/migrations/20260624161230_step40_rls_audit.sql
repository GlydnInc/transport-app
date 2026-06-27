-- STEP 40: RLS AUDIT & GAP-FILL MIGRATION
-- Gaps: booking_waitlists (passenger_id→cruiser_id), surge_rules (no policies),
--       wallets (no policies), loyalty_points_ledger (role string), 
--       bookings service_role role binding, location_history duplicate INSERT

-- ============================================================
-- GAP 1: booking_waitlists — rewrite all 4 policies
--        passenger_id col dropped; rewrite to cruiser_id
-- ============================================================
DROP POLICY IF EXISTS booking_waitlists_insert_own_passenger ON public.booking_waitlists;
DROP POLICY IF EXISTS booking_waitlists_read_own_passenger   ON public.booking_waitlists;
DROP POLICY IF EXISTS booking_waitlists_update_own_passenger ON public.booking_waitlists;
DROP POLICY IF EXISTS booking_waitlists_read_admin           ON public.booking_waitlists;

CREATE POLICY booking_waitlists_insert_own_cruiser
  ON public.booking_waitlists
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (cruiser_id = auth.uid())
    AND ((SELECT role FROM profiles WHERE id = auth.uid()) = 'cruiser')
  );

CREATE POLICY booking_waitlists_read_own_cruiser
  ON public.booking_waitlists
  FOR SELECT
  TO authenticated
  USING (
    (cruiser_id = auth.uid())
    AND ((SELECT role FROM profiles WHERE id = auth.uid()) = 'cruiser')
  );

CREATE POLICY booking_waitlists_update_own_cruiser
  ON public.booking_waitlists
  FOR UPDATE
  TO authenticated
  USING (
    (cruiser_id = auth.uid())
    AND ((SELECT role FROM profiles WHERE id = auth.uid()) = 'cruiser')
  );

CREATE POLICY booking_waitlists_read_admin
  ON public.booking_waitlists
  FOR SELECT
  TO authenticated
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid())
    = ANY (ARRAY['super','lead','admin','staff'])
  );

CREATE POLICY booking_waitlists_service_role_all
  ON public.booking_waitlists
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- GAP 2: surge_rules — no policies existed
--        Columns confirmed: id, category, rule_name, cabin_class,
--        min_hours_before, max_hours_before, capacity_threshold,
--        multiplier, surge_cap, early_bird_discount_pct,
--        freeze_threshold_days, is_active, created_at, updated_at
-- ============================================================
ALTER TABLE public.surge_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY surge_rules_read_authenticated
  ON public.surge_rules
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY surge_rules_write_admin
  ON public.surge_rules
  FOR ALL
  TO authenticated
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid())
    = ANY (ARRAY['super','lead','admin'])
  )
  WITH CHECK (
    (SELECT role FROM profiles WHERE id = auth.uid())
    = ANY (ARRAY['super','lead','admin'])
  );

CREATE POLICY surge_rules_service_role_all
  ON public.surge_rules
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- GAP 3: wallets — no policies existed
--        Columns confirmed: id, user_id, balance, escrow_balance,
--        currency, created_at, updated_at, deficit_kobo
-- ============================================================
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY wallets_owner_read
  ON public.wallets
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY wallets_owner_update
  ON public.wallets
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY wallets_read_admin
  ON public.wallets
  FOR SELECT
  TO authenticated
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid())
    = ANY (ARRAY['super','lead','admin','staff'])
  );

CREATE POLICY wallets_service_role_all
  ON public.wallets
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- GAP 4: loyalty_points_ledger — role string 'passenger' → 'cruiser'
-- ============================================================
DROP POLICY IF EXISTS loyalty_points_ledger_read_own_passenger ON public.loyalty_points_ledger;

CREATE POLICY loyalty_points_ledger_read_own_cruiser
  ON public.loyalty_points_ledger
  FOR SELECT
  TO authenticated
  USING (
    (profile_id = auth.uid())
    AND ((SELECT role FROM profiles WHERE id = auth.uid()) = 'cruiser')
  );

-- ============================================================
-- GAP 5: bookings service_role policy — {public} → {service_role}
-- ============================================================
DROP POLICY IF EXISTS "bookings: service role all" ON public.bookings;

CREATE POLICY bookings_service_role_all
  ON public.bookings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- GAP 6: location_history — drop stale duplicate INSERT policy
--        location_driver_insert uses banned 'driver' term and
--        duplicates location_history_insert_own
-- ============================================================
DROP POLICY IF EXISTS location_driver_insert ON public.location_history;