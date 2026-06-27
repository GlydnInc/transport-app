-- Migration: 20260622000017_b5_operator_tables.sql
-- Step 15 / B5: operator_availability, operator_manifests,
--               operator_route_reports, operator_emergency_suspensions

-- ─── operator_availability ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS operator_availability (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id           uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  cruise_id             uuid NOT NULL REFERENCES cruises(id) ON DELETE CASCADE,
  available_from        timestamptz NOT NULL,
  available_until       timestamptz NOT NULL,
  is_locked             boolean NOT NULL DEFAULT false,
  locked_at             timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT operator_availability_window_check
    CHECK (available_until > available_from)
);

CREATE UNIQUE INDEX IF NOT EXISTS operator_availability_operator_cruise_idx
  ON operator_availability (operator_id, cruise_id);

ALTER TABLE operator_availability ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "operator_availability_own_read" ON operator_availability;
CREATE POLICY "operator_availability_own_read"
  ON operator_availability FOR SELECT
  USING (auth.uid() = operator_id);

DROP POLICY IF EXISTS "operator_availability_admin_all" ON operator_availability;
CREATE POLICY "operator_availability_admin_all"
  ON operator_availability FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role IN ('super', 'lead', 'admin', 'staff')
    )
  );

-- ─── operator_manifests ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS operator_manifests (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id               uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  cruise_id                 uuid NOT NULL REFERENCES cruises(id) ON DELETE RESTRICT,
  manifest_date             date NOT NULL,
  -- Comma-separated ordered booking UUIDs representing departure sequence
  departure_sequence        text,
  manifest_hash             text NOT NULL,
  locked_at                 timestamptz NOT NULL DEFAULT now(),
  operator_lock_confirmed_at timestamptz,
  -- Boarding Point snapshot at lock time
  boarding_point_label      text,
  destination_label         text,
  scheduled_departure_at    timestamptz,
  total_seats               integer NOT NULL DEFAULT 0,
  confirmed_seat_count      integer NOT NULL DEFAULT 0,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS operator_manifests_operator_date_idx
  ON operator_manifests (operator_id, manifest_date);

CREATE INDEX IF NOT EXISTS operator_manifests_cruise_idx
  ON operator_manifests (cruise_id);

ALTER TABLE operator_manifests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "operator_manifests_own_read" ON operator_manifests;
CREATE POLICY "operator_manifests_own_read"
  ON operator_manifests FOR SELECT
  USING (auth.uid() = operator_id);

DROP POLICY IF EXISTS "operator_manifests_admin_all" ON operator_manifests;
CREATE POLICY "operator_manifests_admin_all"
  ON operator_manifests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role IN ('super', 'lead', 'admin', 'staff')
    )
  );

-- ─── operator_route_reports ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS operator_route_reports (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id       uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  cruise_id         uuid NOT NULL REFERENCES cruises(id) ON DELETE RESTRICT,
  manifest_id       uuid REFERENCES operator_manifests(id) ON DELETE SET NULL,
  report_type       text NOT NULL,  -- maps to RouteReportType enum
  reported_at       timestamptz NOT NULL DEFAULT now(),
  details           jsonb,
  resolved          boolean NOT NULL DEFAULT false,
  resolved_at       timestamptz,
  resolved_by       uuid REFERENCES profiles(id) ON DELETE SET NULL,
  resolution_notes  text,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS operator_route_reports_operator_idx
  ON operator_route_reports (operator_id);

CREATE INDEX IF NOT EXISTS operator_route_reports_cruise_idx
  ON operator_route_reports (cruise_id);

ALTER TABLE operator_route_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "operator_route_reports_own_read" ON operator_route_reports;
CREATE POLICY "operator_route_reports_own_read"
  ON operator_route_reports FOR SELECT
  USING (auth.uid() = operator_id);

DROP POLICY IF EXISTS "operator_route_reports_own_insert" ON operator_route_reports;
CREATE POLICY "operator_route_reports_own_insert"
  ON operator_route_reports FOR INSERT
  WITH CHECK (auth.uid() = operator_id);

DROP POLICY IF EXISTS "operator_route_reports_admin_all" ON operator_route_reports;
CREATE POLICY "operator_route_reports_admin_all"
  ON operator_route_reports FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role IN ('super', 'lead', 'admin', 'staff')
    )
  );

-- ─── operator_emergency_suspensions ──────────────────────────────────────────
-- Operators file Emergency Suspensions — they CANNOT cancel or reject.
-- Admin reviews within 30-min SLA and approves/rejects.
-- On approval: replacement search begins (60-min window).
-- On timeout without replacement: booking → SUSPENDED → REFUNDED.

CREATE TABLE IF NOT EXISTS operator_emergency_suspensions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id           uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  cruise_id             uuid NOT NULL REFERENCES cruises(id) ON DELETE RESTRICT,
  manifest_id           uuid REFERENCES operator_manifests(id) ON DELETE SET NULL,
  -- PENDING | APPROVED | REJECTED | REPLACEMENT_FOUND | REFUNDED | RESOLVED
  status                text NOT NULL DEFAULT 'PENDING',
  reason                text NOT NULL,
  filed_at              timestamptz NOT NULL DEFAULT now(),
  -- Admin SLA: must respond within 30 minutes of filed_at
  admin_sla_deadline    timestamptz NOT NULL
    GENERATED ALWAYS AS (filed_at + INTERVAL '30 minutes') STORED,
  reviewed_by           uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at           timestamptz,
  review_notes          text,
  -- Replacement search: 60-min window from admin approval
  replacement_search_started_at   timestamptz,
  replacement_search_deadline     timestamptz,  -- +60 min from search start
  replacement_operator_id         uuid REFERENCES profiles(id) ON DELETE SET NULL,
  replacement_confirmed_at        timestamptz,
  -- Escalation to refund if no replacement in window
  refund_triggered_at   timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT suspension_status_check CHECK (
    status IN ('PENDING','APPROVED','REJECTED','REPLACEMENT_FOUND','REFUNDED','RESOLVED')
  )
);

CREATE INDEX IF NOT EXISTS emergency_suspensions_operator_idx
  ON operator_emergency_suspensions (operator_id);

CREATE INDEX IF NOT EXISTS emergency_suspensions_cruise_idx
  ON operator_emergency_suspensions (cruise_id);

CREATE INDEX IF NOT EXISTS emergency_suspensions_status_idx
  ON operator_emergency_suspensions (status)
  WHERE status IN ('PENDING', 'APPROVED');

ALTER TABLE operator_emergency_suspensions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "emergency_suspensions_own_read" ON operator_emergency_suspensions;
CREATE POLICY "emergency_suspensions_own_read"
  ON operator_emergency_suspensions FOR SELECT
  USING (auth.uid() = operator_id);

DROP POLICY IF EXISTS "emergency_suspensions_own_insert" ON operator_emergency_suspensions;
CREATE POLICY "emergency_suspensions_own_insert"
  ON operator_emergency_suspensions FOR INSERT
  WITH CHECK (auth.uid() = operator_id);

DROP POLICY IF EXISTS "emergency_suspensions_admin_all" ON operator_emergency_suspensions;
CREATE POLICY "emergency_suspensions_admin_all"
  ON operator_emergency_suspensions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role IN ('super', 'lead', 'admin', 'staff')
    )
  );

-- ─── updated_at triggers ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_operator_availability_updated_at ON operator_availability;
CREATE TRIGGER set_operator_availability_updated_at
  BEFORE UPDATE ON operator_availability
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_operator_manifests_updated_at ON operator_manifests;
CREATE TRIGGER set_operator_manifests_updated_at
  BEFORE UPDATE ON operator_manifests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_emergency_suspensions_updated_at ON operator_emergency_suspensions;
CREATE TRIGGER set_emergency_suspensions_updated_at
  BEFORE UPDATE ON operator_emergency_suspensions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();