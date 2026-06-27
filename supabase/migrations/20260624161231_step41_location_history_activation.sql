-- ============================================================
-- MIGRATION: Step 41 — location_history activation
-- Renames trip_id -> cruise_id, FKs to bookings.id, rebuilds
-- location_sharing_select for real cross-party live tracking.
-- ============================================================

ALTER TABLE public.location_history RENAME COLUMN trip_id TO cruise_id;

ALTER TABLE public.location_history
  ADD CONSTRAINT location_history_cruise_id_fkey
  FOREIGN KEY (cruise_id) REFERENCES public.bookings(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_location_history_cruise_id ON public.location_history(cruise_id);
CREATE INDEX IF NOT EXISTS idx_location_history_cruise_created ON public.location_history(cruise_id, created_at DESC);

DROP POLICY IF EXISTS "location_sharing_select" ON public.location_history;
CREATE POLICY "location_sharing_select" ON public.location_history
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = location_history.cruise_id
        AND b.status = ANY (ARRAY['CONFIRMED'::booking_status,'IN_PROGRESS'::booking_status])
        AND (b.cruiser_id = auth.uid() OR b.operator_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "location_admin_select" ON public.location_history;
CREATE POLICY "location_admin_select" ON public.location_history
  FOR SELECT
  USING (
    (SELECT profiles.role FROM public.profiles WHERE profiles.id = auth.uid())
      = ANY (ARRAY['super','lead','admin','staff'])
  );

DROP POLICY IF EXISTS "location_history_insert_own" ON public.location_history;
CREATE POLICY "location_history_insert_own" ON public.location_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "location_history_service_role_all" ON public.location_history;
CREATE POLICY "location_history_service_role_all" ON public.location_history
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (true);

SELECT column_name FROM information_schema.columns
WHERE table_name = 'location_history' AND table_schema = 'public'
ORDER BY ordinal_position;