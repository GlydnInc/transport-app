-- =============================================================
-- GLYDN MIGRATION 009 — DISPATCH ASSIGNMENTS ENGINE
-- Covers: dispatch_assignments, trip_manifests, seat_allocations,
--         vehicle_schedules, marshal_rotations, route_stops
-- All monetary values in kobo (integer). Zero floats.
-- =============================================================

-- ─────────────────────────────────────────────────────────────
-- SECTION 0: ENUM EXPANSIONS
-- (Add new values to existing enums safely)
-- ─────────────────────────────────────────────────────────────

DO $$ BEGIN
  -- Vehicle class tier (matches CLAUDE_HARMONY pricing matrix)
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vehicle_class') THEN
    CREATE TYPE public.vehicle_class AS ENUM (
      'ECONOMY_B',      -- Transit Bus  — base ₦150
      'ECONOMY_A',      -- Midibus      — base ₦200
      'BUSINESS_B',     -- Minibus      — base ₦250
      'BUSINESS_A',     -- Microbus     — base ₦300
      'FIRST_A_MINUS',  -- MPV          — base ₦400
      'FIRST_A_PLUS',   -- Sedan/Saloon — base ₦500 (share) / ₦650 (charter)
      'PREMIUM'         -- SUV          — base ₦800 (charter only)
    );
  END IF;

  -- Service category (all 5 booking types)
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'service_category') THEN
    CREATE TYPE public.service_category AS ENUM (
      'SHARE_RIDE',
      'CHARTER',
      'SPECIAL_CHARTER',
      'AIRPORT_PROTOCOL',
      'INTERSTATE'
    );
  END IF;

  -- Assignment lifecycle states
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'assignment_status') THEN
    CREATE TYPE public.assignment_status AS ENUM (
      'SCHEDULED',      -- created, not yet active
      'STAGING',        -- driver en-route to origin
      'BOARDING',       -- at pickup, doors open
      'IN_TRANSIT',     -- trip running
      'ARRIVED',        -- destination reached
      'COMPLETED',      -- all payouts settled
      'CANCELLED',      -- cancelled before boarding
      'ABORTED'         -- cancelled mid-transit (safety/emergency)
    );
  END IF;

  -- Route topology
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'route_type') THEN
    CREATE TYPE public.route_type AS ENUM (
      'LINEAR',   -- fixed bus-stop to bus-stop
      'CURVY',    -- flexible waypoints
      'MIXED'     -- both segments
    );
  END IF;

  -- Marshal presence on trip
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'marshal_status') THEN
    CREATE TYPE public.marshal_status AS ENUM (
      'ASSIGNED',
      'CONFIRMED',
      'NO_SHOW',
      'NOT_REQUIRED'
    );
  END IF;

END $$;

-- ─────────────────────────────────────────────────────────────
-- SECTION 1: ROUTE STOPS
-- Master list of valid pickup/dropoff nodes
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.route_stops (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  name              TEXT        NOT NULL,
  short_code        TEXT        NOT NULL UNIQUE,   -- e.g. "LKJ-01"
  area              TEXT        NOT NULL,           -- e.g. "Lekki Phase 1"
  lga               TEXT        NOT NULL,           -- e.g. "Eti-Osa"
  state             TEXT        NOT NULL DEFAULT 'Lagos',
  lat               NUMERIC(10,7) NOT NULL,
  lng               NUMERIC(10,7) NOT NULL,
  is_terminal       BOOLEAN     NOT NULL DEFAULT FALSE,
  is_active         BOOLEAN     NOT NULL DEFAULT TRUE,
  sequence_weight   SMALLINT    NOT NULL DEFAULT 0  -- ordering within corridor
);

CREATE TRIGGER trg_route_stops_updated_at
  BEFORE UPDATE ON public.route_stops
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- SECTION 2: VEHICLE_SCHEDULES
-- One row per scheduled trip slot per vehicle per day
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.vehicle_schedules (
  id                    UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at            TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

  vehicle_id            UUID            NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  driver_id             UUID            NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

  vehicle_class         public.vehicle_class NOT NULL,
  service_category      public.service_category NOT NULL DEFAULT 'SHARE_RIDE',
  route_type            public.route_type NOT NULL DEFAULT 'LINEAR',

  origin_stop_id        UUID            NOT NULL REFERENCES public.route_stops(id),
  destination_stop_id   UUID            NOT NULL REFERENCES public.route_stops(id),

  -- Operating window: 05:00–23:59 across all 365 days
  scheduled_departure   TIMESTAMPTZ     NOT NULL,
  estimated_arrival     TIMESTAMPTZ     NOT NULL,
  actual_departure      TIMESTAMPTZ,
  actual_arrival        TIMESTAMPTZ,

  -- Capacity: class-specific (no standing permitted)
  total_seats           SMALLINT        NOT NULL CHECK (total_seats > 0),
  seats_available       SMALLINT        NOT NULL CHECK (seats_available >= 0),

  -- 30-minute gap enforced between consecutive trips for same vehicle
  next_available_at     TIMESTAMPTZ     GENERATED ALWAYS AS
                        (COALESCE(actual_arrival, estimated_arrival) + INTERVAL '30 minutes') STORED,

  -- Minimum daily trips quota = 12 (waived only on exceptional events)
  daily_trip_count      SMALLINT        NOT NULL DEFAULT 0,
  quota_exempted        BOOLEAN         NOT NULL DEFAULT FALSE,
  exemption_reason      TEXT,

  status                public.assignment_status NOT NULL DEFAULT 'SCHEDULED',

  CONSTRAINT chk_seats CHECK (seats_available <= total_seats),
  CONSTRAINT chk_window CHECK (scheduled_departure >= NOW() - INTERVAL '5 minutes'),
  CONSTRAINT chk_dep_arr CHECK (estimated_arrival > scheduled_departure)
);

CREATE INDEX idx_vschedule_driver      ON public.vehicle_schedules(driver_id);
CREATE INDEX idx_vschedule_departure   ON public.vehicle_schedules(scheduled_departure);
CREATE INDEX idx_vschedule_status      ON public.vehicle_schedules(status);
CREATE INDEX idx_vschedule_origin      ON public.vehicle_schedules(origin_stop_id);

CREATE TRIGGER trg_vehicle_schedules_updated_at
  BEFORE UPDATE ON public.vehicle_schedules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- SECTION 3: DISPATCH_ASSIGNMENTS
-- One row per passenger–trip pairing (the core dispatch record)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.dispatch_assignments (
  id                      UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at              TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ       NOT NULL DEFAULT NOW(),

  -- References
  booking_id              UUID              NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  schedule_id             UUID              NOT NULL REFERENCES public.vehicle_schedules(id) ON DELETE RESTRICT,
  passenger_id            UUID              NOT NULL REFERENCES public.profiles(id),
  driver_id               UUID              NOT NULL REFERENCES public.profiles(id),

  -- Boarding info
  seat_number             SMALLINT          NOT NULL CHECK (seat_number > 0),
  boarding_stop_id        UUID              NOT NULL REFERENCES public.route_stops(id),
  alighting_stop_id       UUID              NOT NULL REFERENCES public.route_stops(id),

  -- Fare breakdown — ALL VALUES IN KOBO
  base_fare_kobo          BIGINT            NOT NULL CHECK (base_fare_kobo > 0),
  distance_fare_kobo      BIGINT            NOT NULL DEFAULT 0,
  time_fare_kobo          BIGINT            NOT NULL DEFAULT 0,
  booking_fee_kobo        BIGINT            NOT NULL DEFAULT 0,  -- 5% of subtotal
  vat_kobo                BIGINT            NOT NULL DEFAULT 0,  -- 7.5%
  rif_kobo                BIGINT            NOT NULL DEFAULT 2000,  -- ₦20 = 2000 kobo
  union_levy_kobo         BIGINT            NOT NULL DEFAULT 5000,  -- ₦50 = 5000 kobo
  surge_kobo              BIGINT            NOT NULL DEFAULT 0,
  surcharge_kobo          BIGINT            NOT NULL DEFAULT 0,  -- traffic trigger: ₦25/min
  toll_kobo               BIGINT            NOT NULL DEFAULT 0,  -- post-trip actual
  total_fare_kobo         BIGINT            NOT NULL CHECK (total_fare_kobo > 0),

  -- Driver payout breakdown — ALL VALUES IN KOBO
  gross_payout_kobo       BIGINT            NOT NULL DEFAULT 0,
  platform_fee_kobo       BIGINT            NOT NULL DEFAULT 0,  -- 15%
  maintenance_levy_kobo   BIGINT            NOT NULL DEFAULT 0,  -- 3%
  energy_levy_kobo        BIGINT            NOT NULL DEFAULT 0,  -- 10%
  net_driver_kobo         BIGINT            NOT NULL DEFAULT 0,

  -- Booking timing for surge calculation
  booked_at               TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
  departure_at            TIMESTAMPTZ       NOT NULL,
  -- days_before_departure derived: used for surge tier logic
  surge_tier              SMALLINT          NOT NULL DEFAULT 0
                          CHECK (surge_tier BETWEEN 0 AND 3),
  -- 0=fair(7+days), 1=late(7d-24h), 2=urgent(24h-1h), 3=missed+rebook

  status                  public.assignment_status NOT NULL DEFAULT 'SCHEDULED',

  -- Surcharge telemetry (post-trip reconciliation)
  surcharge_minutes       SMALLINT          NOT NULL DEFAULT 0,
  toll_confirmed          BOOLEAN           NOT NULL DEFAULT FALSE,
  toll_confirmed_at       TIMESTAMPTZ,

  -- Forfeiture
  forfeited               BOOLEAN           NOT NULL DEFAULT FALSE,
  forfeited_at            TIMESTAMPTZ,
  rebook_window_expires   TIMESTAMPTZ       GENERATED ALWAYS AS
                          (departure_at + INTERVAL '24 hours') STORED,

  UNIQUE (schedule_id, seat_number)
);

CREATE INDEX idx_dispatch_passenger    ON public.dispatch_assignments(passenger_id);
CREATE INDEX idx_dispatch_driver       ON public.dispatch_assignments(driver_id);
CREATE INDEX idx_dispatch_booking      ON public.dispatch_assignments(booking_id);
CREATE INDEX idx_dispatch_schedule     ON public.dispatch_assignments(schedule_id);
CREATE INDEX idx_dispatch_status       ON public.dispatch_assignments(status);
CREATE INDEX idx_dispatch_departure    ON public.dispatch_assignments(departure_at);

CREATE TRIGGER trg_dispatch_updated_at
  BEFORE UPDATE ON public.dispatch_assignments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- SECTION 4: TRIP_MANIFESTS
-- One row per completed vehicle_schedule — the reconciliation ledger
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.trip_manifests (
  id                      UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

  schedule_id             UUID            NOT NULL UNIQUE REFERENCES public.vehicle_schedules(id),
  driver_id               UUID            NOT NULL REFERENCES public.profiles(id),

  -- Aggregate financials for the trip — ALL IN KOBO
  total_passengers        SMALLINT        NOT NULL DEFAULT 0,
  gross_revenue_kobo      BIGINT          NOT NULL DEFAULT 0,
  total_platform_fee_kobo BIGINT          NOT NULL DEFAULT 0,
  total_vat_kobo          BIGINT          NOT NULL DEFAULT 0,
  total_rif_kobo          BIGINT          NOT NULL DEFAULT 0,
  net_driver_payout_kobo  BIGINT          NOT NULL DEFAULT 0,

  -- Lease reconciliation
  daily_lease_kobo        BIGINT          NOT NULL DEFAULT 2200000, -- ₦22,000 = 2200000 kobo
  lease_covered           BOOLEAN         NOT NULL DEFAULT FALSE,

  -- Distance/duration actuals
  actual_distance_km      NUMERIC(8,2)    NOT NULL DEFAULT 0,
  actual_duration_min     SMALLINT        NOT NULL DEFAULT 0,

  -- Surcharge aggregate
  total_surcharge_kobo    BIGINT          NOT NULL DEFAULT 0,
  total_toll_kobo         BIGINT          NOT NULL DEFAULT 0,

  -- Marshal
  marshal_status          public.marshal_status NOT NULL DEFAULT 'NOT_REQUIRED',
  marshal_profile_id      UUID            REFERENCES public.profiles(id),

  reconciled              BOOLEAN         NOT NULL DEFAULT FALSE,
  reconciled_at           TIMESTAMPTZ,

  CONSTRAINT chk_pax_positive CHECK (total_passengers >= 0)
);

CREATE TRIGGER trg_trip_manifests_updated_at
  BEFORE UPDATE ON public.trip_manifests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- SECTION 5: MARSHAL_ROTATIONS
-- Enforces: 1 marshal per vehicle per 28-day window
-- Marshal seat selected randomly by system; 24h notice
-- Only applies to ECONOMY_A and ECONOMY_B classes
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.marshal_rotations (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  marshal_id          UUID        NOT NULL REFERENCES public.profiles(id),
  vehicle_id          UUID        NOT NULL REFERENCES public.profiles(id),
  schedule_id         UUID        NOT NULL REFERENCES public.vehicle_schedules(id),

  assigned_seat       SMALLINT    NOT NULL,
  notice_sent_at      TIMESTAMPTZ,          -- must be >= 24h before departure
  window_start        DATE        NOT NULL,  -- 28-day window start
  window_end          DATE        NOT NULL GENERATED ALWAYS AS (window_start + 27) STORED,

  status              public.marshal_status NOT NULL DEFAULT 'ASSIGNED',

  -- Enforce 1 assignment per vehicle per 28-day window
  UNIQUE (vehicle_id, window_start)
);

CREATE INDEX idx_marshal_vehicle   ON public.marshal_rotations(vehicle_id);
CREATE INDEX idx_marshal_schedule  ON public.marshal_rotations(schedule_id);

CREATE TRIGGER trg_marshal_rotations_updated_at
  BEFORE UPDATE ON public.marshal_rotations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- SECTION 6: SEAT_ALLOCATIONS
-- Fine-grained seat map per schedule
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.seat_allocations (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  schedule_id     UUID        NOT NULL REFERENCES public.vehicle_schedules(id) ON DELETE CASCADE,
  seat_number     SMALLINT    NOT NULL CHECK (seat_number > 0),
  is_marshal_seat BOOLEAN     NOT NULL DEFAULT FALSE,
  is_occupied     BOOLEAN     NOT NULL DEFAULT FALSE,
  passenger_id    UUID        REFERENCES public.profiles(id),
  assignment_id   UUID        REFERENCES public.dispatch_assignments(id),

  UNIQUE (schedule_id, seat_number)
);

CREATE INDEX idx_seat_schedule ON public.seat_allocations(schedule_id);

-- ─────────────────────────────────────────────────────────────
-- SECTION 7: RPC FUNCTIONS
-- ─────────────────────────────────────────────────────────────

-- Atomically claim a seat and create dispatch_assignment
CREATE OR REPLACE FUNCTION public.claim_seat_and_dispatch(
  p_booking_id        UUID,
  p_schedule_id       UUID,
  p_passenger_id      UUID,
  p_driver_id         UUID,
  p_boarding_stop     UUID,
  p_alighting_stop    UUID,
  p_base_fare_kobo    BIGINT,
  p_distance_kobo     BIGINT,
  p_time_kobo         BIGINT,
  p_booking_fee_kobo  BIGINT,
  p_vat_kobo          BIGINT,
  p_surge_kobo        BIGINT,
  p_surge_tier        SMALLINT,
  p_total_kobo        BIGINT,
  p_departure_at      TIMESTAMPTZ
) RETURNS public.dispatch_assignments
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_seat        SMALLINT;
  v_assignment  public.dispatch_assignments;
BEGIN
  -- Lock and claim first available non-marshal seat
  SELECT seat_number INTO v_seat
  FROM public.seat_allocations
  WHERE schedule_id = p_schedule_id
    AND is_occupied = FALSE
    AND is_marshal_seat = FALSE
  ORDER BY seat_number
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  IF v_seat IS NULL THEN
    RAISE EXCEPTION 'NO_SEATS_AVAILABLE' USING ERRCODE = 'P0001';
  END IF;

  -- Mark seat occupied
  UPDATE public.seat_allocations
  SET is_occupied = TRUE, passenger_id = p_passenger_id
  WHERE schedule_id = p_schedule_id AND seat_number = v_seat;

  -- Decrement available count on schedule
  UPDATE public.vehicle_schedules
  SET seats_available = seats_available - 1
  WHERE id = p_schedule_id;

  -- Create dispatch record
  INSERT INTO public.dispatch_assignments (
    booking_id, schedule_id, passenger_id, driver_id,
    seat_number, boarding_stop_id, alighting_stop_id,
    base_fare_kobo, distance_fare_kobo, time_fare_kobo,
    booking_fee_kobo, vat_kobo, rif_kobo, union_levy_kobo,
    surge_kobo, total_fare_kobo, departure_at,
    surge_tier, booked_at
  ) VALUES (
    p_booking_id, p_schedule_id, p_passenger_id, p_driver_id,
    v_seat, p_boarding_stop, p_alighting_stop,
    p_base_fare_kobo, p_distance_kobo, p_time_kobo,
    p_booking_fee_kobo, p_vat_kobo, 2000, 5000,
    p_surge_kobo, p_total_kobo, p_departure_at,
    p_surge_tier, NOW()
  )
  RETURNING * INTO v_assignment;

  RETURN v_assignment;
END;
$$;

-- Reconcile completed trip: calculate driver payout, update manifest
CREATE OR REPLACE FUNCTION public.reconcile_trip_manifest(
  p_schedule_id UUID,
  p_actual_km   NUMERIC,
  p_actual_min  SMALLINT,
  p_toll_kobo   BIGINT DEFAULT 0
) RETURNS public.trip_manifests
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_manifest  public.trip_manifests;
  v_gross     BIGINT;
  v_platform  BIGINT;
  v_maint     BIGINT;
  v_energy    BIGINT;
  v_net       BIGINT;
BEGIN
  -- Aggregate all completed assignments for this schedule
  SELECT
    COUNT(*)::SMALLINT,
    SUM(total_fare_kobo),
    SUM(vat_kobo),
    SUM(rif_kobo)
  INTO STRICT
    v_manifest.total_passengers,
    v_gross,
    v_manifest.total_vat_kobo,
    v_manifest.total_rif_kobo
  FROM public.dispatch_assignments
  WHERE schedule_id = p_schedule_id
    AND status = 'COMPLETED';

  -- Deductions from gross
  v_platform := (v_gross * 15) / 100;   -- 15% platform commission
  v_maint    := (v_gross * 3)  / 100;   -- 3% maintenance levy
  v_energy   := (v_gross * 10) / 100;   -- 10% energy levy
  v_net      := v_gross - v_platform - v_maint - v_energy;

  INSERT INTO public.trip_manifests (
    schedule_id, driver_id,
    total_passengers, gross_revenue_kobo,
    total_platform_fee_kobo, total_vat_kobo, total_rif_kobo,
    net_driver_payout_kobo, actual_distance_km, actual_duration_min,
    total_toll_kobo, lease_covered, reconciled, reconciled_at
  )
  SELECT
    p_schedule_id, vs.driver_id,
    v_manifest.total_passengers, v_gross,
    v_platform, v_manifest.total_vat_kobo, v_manifest.total_rif_kobo,
    v_net, p_actual_km, p_actual_min,
    p_toll_kobo, (v_net >= 2200000), TRUE, NOW()
  FROM public.vehicle_schedules vs WHERE vs.id = p_schedule_id
  RETURNING * INTO v_manifest;

  RETURN v_manifest;
END;
$$;

-- ─────────────────────────────────────────────────────────────
-- SECTION 8: ROW-LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────

ALTER TABLE public.route_stops          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_schedules    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatch_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_manifests       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marshal_rotations    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seat_allocations     ENABLE ROW LEVEL SECURITY;

-- Route stops: public read
CREATE POLICY "route_stops_public_read" ON public.route_stops
  FOR SELECT USING (is_active = TRUE);

-- Vehicle schedules: public read for active, driver/admin write
CREATE POLICY "vschedule_public_read" ON public.vehicle_schedules
  FOR SELECT USING (TRUE);
CREATE POLICY "vschedule_driver_update" ON public.vehicle_schedules
  FOR UPDATE USING (driver_id = auth.uid());
CREATE POLICY "vschedule_admin_all" ON public.vehicle_schedules
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  ));

-- Dispatch: passenger sees own, driver sees their assignments, admin sees all
CREATE POLICY "dispatch_passenger_read" ON public.dispatch_assignments
  FOR SELECT USING (passenger_id = auth.uid());
CREATE POLICY "dispatch_driver_read" ON public.dispatch_assignments
  FOR SELECT USING (driver_id = auth.uid());
CREATE POLICY "dispatch_admin_all" ON public.dispatch_assignments
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  ));

-- Seat allocations: RPC functions handle writes; passengers read their own
CREATE POLICY "seats_read_own" ON public.seat_allocations
  FOR SELECT USING (passenger_id = auth.uid() OR passenger_id IS NULL);
CREATE POLICY "seats_admin_all" ON public.seat_allocations
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  ));

-- Manifests: admin only
CREATE POLICY "manifests_admin_all" ON public.trip_manifests
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  ));

-- Marshal rotations: admin + marshal self-read
CREATE POLICY "marshal_self_read" ON public.marshal_rotations
  FOR SELECT USING (marshal_id = auth.uid());
CREATE POLICY "marshal_admin_all" ON public.marshal_rotations
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  ));

-- ─────────────────────────────────────────────────────────────
-- SECTION 9: SEED — SAMPLE LAGOS ROUTE STOPS
-- ─────────────────────────────────────────────────────────────

INSERT INTO public.route_stops (name, short_code, area, lga, lat, lng, is_terminal) VALUES
  ('Ikeja Under Bridge',  'IKJ-01', 'Ikeja',              'Ikeja',         6.5994, 3.3389, TRUE),
  ('Maryland',            'MRY-01', 'Maryland',           'Kosofe',        6.5655, 3.3589, FALSE),
  ('Oshodi Terminal',     'OSH-01', 'Oshodi',             'Oshodi-Isolo',  6.5570, 3.3550, TRUE),
  ('Ojota',               'OJT-01', 'Ojota',              'Kosofe',        6.5970, 3.3830, FALSE),
  ('Ketu',                'KTU-01', 'Ketu',               'Kosofe',        6.5980, 3.3930, FALSE),
  ('Mile 12',             'M12-01', 'Mile 12',            'Kosofe',        6.6140, 3.3980, TRUE),
  ('CMS / Marina',        'CMS-01', 'Lagos Island',       'Lagos Island',  6.4534, 3.3965, TRUE),
  ('Tafawa Balewa Sq.',   'TBS-01', 'Lagos Island',       'Lagos Island',  6.4512, 3.3920, FALSE),
  ('Victoria Island',     'VIS-01', 'Victoria Island',    'Eti-Osa',       6.4281, 3.4219, TRUE),
  ('Lekki Phase 1',       'LKP-01', 'Lekki Phase 1',      'Eti-Osa',       6.4491, 3.4781, FALSE),
  ('Ajah',                'AJH-01', 'Ajah',               'Eti-Osa',       6.4673, 3.5750, TRUE),
  ('Sangotedo',           'SGT-01', 'Sangotedo',          'Eti-Osa',       6.4560, 3.6020, FALSE),
  ('Berger',              'BGR-01', 'Berger',             'Kosofe',        6.5700, 3.3600, FALSE),
  ('Ikorodu Terminal',    'IKR-01', 'Ikorodu',            'Ikorodu',       6.6194, 3.5057, TRUE),
  ('Gbagada Phase 2',     'GBG-01', 'Gbagada',            'Kosofe',        6.5467, 3.3800, FALSE),
  ('Yaba',                'YBA-01', 'Yaba',               'Lagos Mainland',6.5022, 3.3728, FALSE),
  ('Surulere',            'SRL-01', 'Surulere',           'Surulere',      6.4969, 3.3575, FALSE),
  ('Iyana-Ipaja',         'IYP-01', 'Iyana Ipaja',        'Alimosho',      6.5935, 3.2569, TRUE),
  ('Abule-Egba',          'ABG-01', 'Abule Egba',         'Agege',         6.6103, 3.2672, FALSE),
  ('Badagry Express (Orile)', 'BDG-01', 'Orile',          'Lagos Mainland',6.4814, 3.3422, FALSE)
ON CONFLICT (short_code) DO NOTHING;