-- ── OD-DRIVER-COLS — Rename driver_* tables/columns + trips banned terms ──────
-- Category A ruling: rename table names AND columns for driver_monthly_metrics,
-- driver_telemetry. trips.driver_id -> operator_id, trips.rider_id -> cruiser_id.
-- Category B (RPC param names p_driver_id/p_passenger_id) explicitly OUT of scope.
-- Pre-checked: zero dependent views/functions on all 3 source tables (confirmed).

-- ── 1. driver_monthly_metrics — zero app-code references, fully dead ─────────

ALTER TABLE public.driver_monthly_metrics RENAME TO operator_monthly_metrics;
ALTER TABLE public.operator_monthly_metrics RENAME COLUMN driver_id TO operator_id;
ALTER TABLE public.operator_monthly_metrics
  RENAME CONSTRAINT driver_monthly_metrics_driver_id_fkey TO operator_monthly_metrics_operator_id_fkey;

-- ── 2. driver_telemetry — single app consumer: useTelemetryStream.ts (patched separately) ──

ALTER TABLE public.driver_telemetry RENAME TO operator_telemetry;
ALTER TABLE public.operator_telemetry RENAME COLUMN driver_id TO operator_id;

-- ── 3. trips — dead legacy stub, no live traffic, still has 2 banned-term columns ──

ALTER TABLE public.trips RENAME COLUMN driver_id TO operator_id;
ALTER TABLE public.trips RENAME COLUMN rider_id  TO cruiser_id;

-- ── 4. Rewrite trips RLS policies against renamed columns ────────────────────

DROP POLICY IF EXISTS "trips_participant_select" ON public.trips;
DROP POLICY IF EXISTS "trips_participant_update" ON public.trips;

CREATE POLICY "trips_participant_select"
  ON public.trips
  FOR SELECT
  TO authenticated
  USING (auth.uid() = cruiser_id OR auth.uid() = operator_id);

CREATE POLICY "trips_participant_update"
  ON public.trips
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = cruiser_id OR auth.uid() = operator_id);