-- Migration: 20260622000018_b14_dispatch_assignments_alter.sql
-- Step 16 / B14: ALTER TABLE dispatch_assignments
--   Add operator lock columns + all 7-step check-in columns

-- ─── Operator lock columns ────────────────────────────────────────────────────
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS operator_lock_confirmed_at    timestamptz,
  ADD COLUMN IF NOT EXISTS manifest_id                   uuid REFERENCES operator_manifests(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS manifest_hash                 text,
  ADD COLUMN IF NOT EXISTS operator_selected_at          timestamptz,
  ADD COLUMN IF NOT EXISTS operator_id                   uuid REFERENCES profiles(id) ON DELETE SET NULL;

-- ─── 7-step operator check-in columns ────────────────────────────────────────
-- Step 1: Vehicle location confirmed at Boarding Point
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step1_vehicle_at_boarding_point   boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_step1_confirmed_at                timestamptz;

-- Step 2: Vehicle documents verified (roadworthiness, registration)
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step2_documents_verified          boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_step2_confirmed_at                timestamptz;

-- Step 3: HEV battery SOC confirmed ≥40% (blocks departure_clearance if <40%)
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step3_battery_soc_pct             integer,
  ADD COLUMN IF NOT EXISTS checkin_step3_battery_ok                  boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_step3_confirmed_at                timestamptz;

-- Step 4: Interior cleanliness + seat assignment verified
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step4_interior_ok                 boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_step4_confirmed_at                timestamptz;

-- Step 5: Manifest cross-check (confirmed Cruiser count vs seat count)
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step5_manifest_verified           boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_step5_confirmed_at                timestamptz;

-- Step 6: Cruiser boarding complete (all checked-in Cruisers on board)
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step6_boarding_complete           boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_step6_confirmed_at                timestamptz;

-- Step 7: Departure clearance granted (gates cruise to IN_PROGRESS)
ALTER TABLE dispatch_assignments
  ADD COLUMN IF NOT EXISTS checkin_step7_departure_clearance_granted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS departure_clearance_granted_at            timestamptz;

-- ─── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS dispatch_assignments_operator_id_idx
  ON dispatch_assignments (operator_id)
  WHERE operator_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS dispatch_assignments_manifest_id_idx
  ON dispatch_assignments (manifest_id)
  WHERE manifest_id IS NOT NULL;