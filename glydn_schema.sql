-- =============================================================
-- GLYDN UNIFIED SUPABASE SCHEMA — CORRECTED
-- Principal System Architect | v2.0.0
-- =============================================================

-- =============================================================
-- SECTION 0: CLEAN INSTALL — DROP EVERYTHING IN SAFE ORDER
-- =============================================================

DROP TABLE IF EXISTS public.disputes          CASCADE;
DROP TABLE IF EXISTS public.transactions      CASCADE;
DROP TABLE IF EXISTS public.bookings          CASCADE;
DROP TABLE IF EXISTS public.profiles          CASCADE;
DROP TABLE IF EXISTS public.regional_settings CASCADE;

DROP TYPE IF EXISTS loyalty_tier        CASCADE;
DROP TYPE IF EXISTS ride_class          CASCADE;
DROP TYPE IF EXISTS trip_type           CASCADE;
DROP TYPE IF EXISTS booking_category    CASCADE;
DROP TYPE IF EXISTS booking_status      CASCADE;
DROP TYPE IF EXISTS transaction_type    CASCADE;
DROP TYPE IF EXISTS transaction_status  CASCADE;
DROP TYPE IF EXISTS dispute_status      CASCADE;
DROP TYPE IF EXISTS dispute_reason      CASCADE;
DROP TYPE IF EXISTS kyc_status          CASCADE;
DROP TYPE IF EXISTS currency_code       CASCADE;

-- =============================================================
-- SECTION 1: ENUMS
-- =============================================================

CREATE TYPE loyalty_tier       AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'DIAMOND', 'PLATINUM');
CREATE TYPE ride_class         AS ENUM ('BUS', 'CAR');
CREATE TYPE trip_type          AS ENUM ('LINEAR', 'CURVY');
CREATE TYPE booking_category   AS ENUM ('SHARED', 'CHARTER');
CREATE TYPE booking_status     AS ENUM ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED');
CREATE TYPE transaction_type   AS ENUM ('TOPUP', 'DEBIT', 'REFUND', 'ESCROW_HOLD', 'ESCROW_RELEASE', 'ESCROW_REFUND', 'LOYALTY_CREDIT');
CREATE TYPE transaction_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REVERSED');
CREATE TYPE dispute_status     AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'ESCALATED', 'CLOSED');
CREATE TYPE dispute_reason     AS ENUM ('OVERCHARGE', 'NO_SHOW', 'SAFETY', 'ROUTE_DEVIATION', 'VEHICLE_CONDITION', 'OTHER');
CREATE TYPE kyc_status         AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED');
CREATE TYPE currency_code      AS ENUM ('NGN', 'GBP', 'USD', 'GHS', 'KES');

-- =============================================================
-- SECTION 2: SHARED TRIGGER FUNCTION
-- =============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- =============================================================
-- SECTION 3: regional_settings  ← MUST come before profiles
-- =============================================================

CREATE TABLE IF NOT EXISTS public.regional_settings (
    id                          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at                  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    region_code                 TEXT            NOT NULL UNIQUE,
    region_name                 TEXT            NOT NULL,
    country_code                CHAR(2)         NOT NULL,
    currency                    currency_code   NOT NULL DEFAULT 'NGN',

    -- Fare matrix (all monetary values in lowest denomination integers — pence / kobo)
    bus_base_fare_pence         BIGINT          NOT NULL DEFAULT 20000,
    bus_per_km_pence            BIGINT          NOT NULL DEFAULT 5000,
    car_base_fare_pence         BIGINT          NOT NULL DEFAULT 50000,
    car_per_km_pence            BIGINT          NOT NULL DEFAULT 15000,
    curvy_route_multiplier      NUMERIC(4,2)    NOT NULL DEFAULT 1.20,
    charter_multiplier          NUMERIC(4,2)    NOT NULL DEFAULT 2.50,
    platform_fee_percent        NUMERIC(5,2)    NOT NULL DEFAULT 10.00,

    -- Surge configuration
    surge_enabled               BOOLEAN         NOT NULL DEFAULT TRUE,
    surge_max_multiplier        NUMERIC(4,2)    NOT NULL DEFAULT 3.00,
    surge_threshold_demand      INTEGER         NOT NULL DEFAULT 80,

    -- Loyalty thresholds (points)
    silver_min_points           INTEGER         NOT NULL DEFAULT 500,
    gold_min_points             INTEGER         NOT NULL DEFAULT 2000,
    diamond_min_points          INTEGER         NOT NULL DEFAULT 5000,
    platinum_min_points         INTEGER         NOT NULL DEFAULT 8000,
    points_per_100_pence        INTEGER         NOT NULL DEFAULT 1,

    -- Operational boundaries
    operating_hours_start       TIME            NOT NULL DEFAULT '05:00',
    operating_hours_end         TIME            NOT NULL DEFAULT '23:00',
    max_passengers_bus          SMALLINT        NOT NULL DEFAULT 60,
    max_passengers_car          SMALLINT        NOT NULL DEFAULT 4,

    -- KYC rules
    kyc_required_above_pence    BIGINT          NOT NULL DEFAULT 1000000,

    -- Feature flags
    charter_enabled             BOOLEAN         NOT NULL DEFAULT TRUE,
    shared_bus_enabled          BOOLEAN         NOT NULL DEFAULT TRUE,
    live_tracking_enabled       BOOLEAN         NOT NULL DEFAULT TRUE,
    wallet_enabled              BOOLEAN         NOT NULL DEFAULT TRUE,

    -- Regulatory
    tax_percent                 NUMERIC(5,2)    NOT NULL DEFAULT 7.50,
    regulator_ref               TEXT,

    is_active                   BOOLEAN         NOT NULL DEFAULT TRUE
);

CREATE TRIGGER trg_regional_settings_updated_at
    BEFORE UPDATE ON public.regional_settings
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed default regions
INSERT INTO public.regional_settings (region_code, region_name, country_code, currency)
VALUES
    ('NG-LA',  'Lagos',    'NG', 'NGN'),
    ('NG-AB',  'Abuja',    'NG', 'NGN'),
    ('NG-KN',  'Kano',     'NG', 'NGN'),
    ('GH-ACC', 'Accra',    'GH', 'GHS'),
    ('KE-NAI', 'Nairobi',  'KE', 'KES')
ON CONFLICT (region_code) DO NOTHING;

-- =============================================================
-- SECTION 4: profiles
-- =============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id                      UUID            PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    -- Identity
    full_name               TEXT            NOT NULL,
    phone_number            TEXT            UNIQUE,
    avatar_url              TEXT,
    date_of_birth           DATE,
    gender                  TEXT            CHECK (gender IN ('MALE','FEMALE','NON_BINARY','PREFER_NOT_TO_SAY')),

    -- KYC
    kyc_status              kyc_status      NOT NULL DEFAULT 'UNVERIFIED',
    kyc_verified_at         TIMESTAMPTZ,
    kyc_document_ref        TEXT,
    bvn_hash                TEXT,
    nin_hash                TEXT,

    -- Wallet (pence / kobo integers)
    wallet_balance_pence    BIGINT          NOT NULL DEFAULT 0 CHECK (wallet_balance_pence >= 0),
    escrow_balance_pence    BIGINT          NOT NULL DEFAULT 0 CHECK (escrow_balance_pence >= 0),
    currency                currency_code   NOT NULL DEFAULT 'NGN',

    -- Loyalty
    loyalty_tier            loyalty_tier    NOT NULL DEFAULT 'BRONZE',
    loyalty_points          INTEGER         NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0),
    total_rides             INTEGER         NOT NULL DEFAULT 0,
    total_spent_pence       BIGINT          NOT NULL DEFAULT 0,

    -- Driver fields
    is_driver               BOOLEAN         NOT NULL DEFAULT FALSE,
    driver_rating           NUMERIC(3,2)    CHECK (driver_rating BETWEEN 1.00 AND 5.00),
    passenger_rating        NUMERIC(3,2)    CHECK (passenger_rating BETWEEN 1.00 AND 5.00),

    -- Live location (updated by driver app via Realtime)
    current_lat             DOUBLE PRECISION,
    current_lng             DOUBLE PRECISION,
    location_updated_at     TIMESTAMPTZ,

    -- Regional — FK added via ALTER TABLE below
    region_code             TEXT            NOT NULL DEFAULT 'NG-LA',
    preferred_language      TEXT            NOT NULL DEFAULT 'en',

    -- Soft-delete
    is_active               BOOLEAN         NOT NULL DEFAULT TRUE,
    deactivated_at          TIMESTAMPTZ
);

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_profiles_region      ON public.profiles(region_code);
CREATE INDEX idx_profiles_loyalty     ON public.profiles(loyalty_tier);
CREATE INDEX idx_profiles_is_driver   ON public.profiles(is_driver);

-- =============================================================
-- SECTION 5: bookings
-- =============================================================

CREATE TABLE IF NOT EXISTS public.bookings (
    id                      UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

    -- Parties — FKs added via ALTER TABLE below
    passenger_id            UUID                NOT NULL,
    driver_id               UUID,
    cancelled_by            UUID,

    -- Classification
    ride_class              ride_class          NOT NULL,
    trip_type               trip_type           NOT NULL,
    category                booking_category    NOT NULL,
    status                  booking_status      NOT NULL DEFAULT 'PENDING',

    -- Route
    origin_label            TEXT                NOT NULL,
    origin_lat              DOUBLE PRECISION    NOT NULL,
    origin_lng              DOUBLE PRECISION    NOT NULL,
    destination_label       TEXT                NOT NULL,
    destination_lat         DOUBLE PRECISION    NOT NULL,
    destination_lng         DOUBLE PRECISION    NOT NULL,
    waypoints               JSONB               NOT NULL DEFAULT '[]',
    estimated_distance_m    INTEGER,
    estimated_duration_s    INTEGER,
    actual_distance_m       INTEGER,
    actual_duration_s       INTEGER,
    polyline                TEXT,

    -- Pricing (pence / kobo integers)
    base_fare_pence         BIGINT              NOT NULL CHECK (base_fare_pence >= 0),
    surge_multiplier        NUMERIC(4,2)        NOT NULL DEFAULT 1.00,
    platform_fee_pence      BIGINT              NOT NULL DEFAULT 0,
    discount_pence          BIGINT              NOT NULL DEFAULT 0,
    total_fare_pence        BIGINT              NOT NULL CHECK (total_fare_pence >= 0),
    currency                currency_code       NOT NULL DEFAULT 'NGN',

    -- Seating
    seat_count              SMALLINT            NOT NULL DEFAULT 1 CHECK (seat_count BETWEEN 1 AND 60),
    max_seats               SMALLINT            NOT NULL DEFAULT 1,

    -- Scheduling
    scheduled_pickup_at     TIMESTAMPTZ,
    pickup_at               TIMESTAMPTZ,
    dropoff_at              TIMESTAMPTZ,

    -- Metadata
    promo_code              TEXT,
    loyalty_points_earned   INTEGER             NOT NULL DEFAULT 0,
    notes                   TEXT,
    cancellation_reason     TEXT,
    cancelled_at            TIMESTAMPTZ,

    -- Region — FK added via ALTER TABLE below
    region_code             TEXT                NOT NULL DEFAULT 'NG-LA'
);

CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_bookings_passenger    ON public.bookings(passenger_id);
CREATE INDEX idx_bookings_driver       ON public.bookings(driver_id);
CREATE INDEX idx_bookings_status       ON public.bookings(status);
CREATE INDEX idx_bookings_created_at   ON public.bookings(created_at DESC);
CREATE INDEX idx_bookings_region       ON public.bookings(region_code);

-- =============================================================
-- SECTION 6: transactions
-- =============================================================

CREATE TABLE IF NOT EXISTS public.transactions (
    id                      UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

    -- Ownership — FKs added via ALTER TABLE below
    profile_id              UUID                NOT NULL,
    booking_id              UUID,

    -- Classification
    transaction_type        transaction_type    NOT NULL,
    status                  transaction_status  NOT NULL DEFAULT 'PENDING',

    -- Amounts (pence / kobo integers)
    amount_pence            BIGINT              NOT NULL CHECK (amount_pence > 0),
    fee_pence               BIGINT              NOT NULL DEFAULT 0,
    currency                currency_code       NOT NULL DEFAULT 'NGN',

    -- Escrow lifecycle timestamps
    escrow_held_at          TIMESTAMPTZ,
    escrow_released_at      TIMESTAMPTZ,
    escrow_refunded_at      TIMESTAMPTZ,

    -- Balance snapshots post-transaction (audit trail)
    wallet_balance_after    BIGINT              NOT NULL,
    escrow_balance_after    BIGINT              NOT NULL,

    -- Payment gateway
    gateway_reference       TEXT                UNIQUE,
    gateway_provider        TEXT,
    gateway_response        JSONB,

    -- Idempotency
    idempotency_key         TEXT                UNIQUE,

    -- Metadata
    description             TEXT,
    metadata                JSONB               NOT NULL DEFAULT '{}'
);

CREATE TRIGGER trg_transactions_updated_at
    BEFORE UPDATE ON public.transactions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_transactions_profile    ON public.transactions(profile_id);
CREATE INDEX idx_transactions_booking    ON public.transactions(booking_id);
CREATE INDEX idx_transactions_type       ON public.transactions(transaction_type);
CREATE INDEX idx_transactions_status     ON public.transactions(status);
CREATE INDEX idx_transactions_created_at ON public.transactions(created_at DESC);

-- =============================================================
-- SECTION 7: disputes
-- =============================================================

CREATE TABLE IF NOT EXISTS public.disputes (
    id                      UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

    -- Linked records — FKs added via ALTER TABLE below
    booking_id              UUID                NOT NULL,
    raised_by               UUID                NOT NULL,
    against                 UUID                NOT NULL,
    assigned_agent_id       UUID,

    -- Classification
    reason                  dispute_reason      NOT NULL,
    status                  dispute_status      NOT NULL DEFAULT 'OPEN',

    -- Financials (pence / kobo integers)
    disputed_amount_pence   BIGINT              CHECK (disputed_amount_pence >= 0),
    refund_amount_pence     BIGINT              CHECK (refund_amount_pence >= 0),
    currency                currency_code       NOT NULL DEFAULT 'NGN',

    -- Evidence & Resolution
    description             TEXT                NOT NULL,
    evidence_urls           JSONB               NOT NULL DEFAULT '[]',
    resolution_notes        TEXT,
    resolved_at             TIMESTAMPTZ,
    escalated_at            TIMESTAMPTZ,
    closed_at               TIMESTAMPTZ,

    -- Audit timeline: [{actor, action, note, ts}]
    timeline                JSONB               NOT NULL DEFAULT '[]'
);

CREATE TRIGGER trg_disputes_updated_at
    BEFORE UPDATE ON public.disputes
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_disputes_booking    ON public.disputes(booking_id);
CREATE INDEX idx_disputes_raised_by  ON public.disputes(raised_by);
CREATE INDEX idx_disputes_status     ON public.disputes(status);

-- =============================================================
-- SECTION 8: CROSS-TABLE FOREIGN KEYS (ALTER TABLE — end of DDL)
-- =============================================================

-- profiles → regional_settings
ALTER TABLE public.profiles
    ADD CONSTRAINT fk_profiles_region
    FOREIGN KEY (region_code)
    REFERENCES public.regional_settings(region_code)
    ON UPDATE CASCADE;

-- bookings → profiles (passenger)
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_passenger
    FOREIGN KEY (passenger_id)
    REFERENCES public.profiles(id);

-- bookings → profiles (driver, nullable)
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_driver
    FOREIGN KEY (driver_id)
    REFERENCES public.profiles(id);

-- bookings → profiles (cancelled_by, nullable)
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_cancelled_by
    FOREIGN KEY (cancelled_by)
    REFERENCES public.profiles(id);

-- bookings → regional_settings
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_region
    FOREIGN KEY (region_code)
    REFERENCES public.regional_settings(region_code)
    ON UPDATE CASCADE;

-- transactions → profiles
ALTER TABLE public.transactions
    ADD CONSTRAINT fk_transactions_profile
    FOREIGN KEY (profile_id)
    REFERENCES public.profiles(id);

-- transactions → bookings (nullable)
ALTER TABLE public.transactions
    ADD CONSTRAINT fk_transactions_booking
    FOREIGN KEY (booking_id)
    REFERENCES public.bookings(id);

-- disputes → bookings
ALTER TABLE public.disputes
    ADD CONSTRAINT fk_disputes_booking
    FOREIGN KEY (booking_id)
    REFERENCES public.bookings(id);

-- disputes → profiles (raised_by)
ALTER TABLE public.disputes
    ADD CONSTRAINT fk_disputes_raised_by
    FOREIGN KEY (raised_by)
    REFERENCES public.profiles(id);

-- disputes → profiles (against)
ALTER TABLE public.disputes
    ADD CONSTRAINT fk_disputes_against
    FOREIGN KEY (against)
    REFERENCES public.profiles(id);

-- =============================================================
-- SECTION 9: ROW-LEVEL SECURITY
-- =============================================================

-- ── regional_settings ────────────────────────────────────────
ALTER TABLE public.regional_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "regional_settings: authenticated read active"
    ON public.regional_settings FOR SELECT
    TO authenticated
    USING (is_active = TRUE);

CREATE POLICY "regional_settings: service role all"
    ON public.regional_settings FOR ALL
    USING (auth.role() = 'service_role');

-- ── profiles ─────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles: owner read own"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "profiles: owner update own"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles: driver sees passenger on active booking"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.driver_id    = auth.uid()
              AND b.passenger_id = profiles.id
              AND b.status IN ('CONFIRMED', 'IN_PROGRESS')
        )
    );

CREATE POLICY "profiles: passenger sees driver on active booking"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.passenger_id = auth.uid()
              AND b.driver_id    = profiles.id
              AND b.status IN ('CONFIRMED', 'IN_PROGRESS')
        )
    );

CREATE POLICY "profiles: service role all"
    ON public.profiles FOR ALL
    USING (auth.role() = 'service_role');

-- ── bookings ──────────────────────────────────────────────────
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bookings: passenger sees own"
    ON public.bookings FOR SELECT
    USING (auth.uid() = passenger_id);

CREATE POLICY "bookings: driver sees assigned"
    ON public.bookings FOR SELECT
    USING (auth.uid() = driver_id);

CREATE POLICY "bookings: passenger insert"
    ON public.bookings FOR INSERT
    WITH CHECK (auth.uid() = passenger_id);

CREATE POLICY "bookings: passenger update own pending"
    ON public.bookings FOR UPDATE
    USING (auth.uid() = passenger_id AND status IN ('PENDING', 'CONFIRMED'))
    WITH CHECK (auth.uid() = passenger_id);

CREATE POLICY "bookings: driver update assigned"
    ON public.bookings FOR UPDATE
    USING (auth.uid() = driver_id AND status IN ('CONFIRMED', 'IN_PROGRESS'));

CREATE POLICY "bookings: service role all"
    ON public.bookings FOR ALL
    USING (auth.role() = 'service_role');

-- ── transactions ──────────────────────────────────────────────
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transactions: owner read own"
    ON public.transactions FOR SELECT
    USING (auth.uid() = profile_id);

CREATE POLICY "transactions: deny direct user inserts"
    ON public.transactions FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "transactions: service role all"
    ON public.transactions FOR ALL
    USING (auth.role() = 'service_role');

-- ── disputes ──────────────────────────────────────────────────
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "disputes: parties read"
    ON public.disputes FOR SELECT
    USING (auth.uid() = raised_by OR auth.uid() = against);

CREATE POLICY "disputes: raiser insert"
    ON public.disputes FOR INSERT
    WITH CHECK (auth.uid() = raised_by);

CREATE POLICY "disputes: raiser update open"
    ON public.disputes FOR UPDATE
    USING (auth.uid() = raised_by AND status = 'OPEN')
    WITH CHECK (auth.uid() = raised_by);

CREATE POLICY "disputes: service role all"
    ON public.disputes FOR ALL
    USING (auth.role() = 'service_role');

-- =============================================================
-- SECTION 10: REALTIME REPLICATION
-- =============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.disputes;

-- =============================================================
-- SECTION 11: HELPER FUNCTIONS (SECURITY DEFINER)
-- =============================================================

-- Atomically debit wallet and hold funds in escrow
CREATE OR REPLACE FUNCTION public.escrow_hold(
    p_profile_id    UUID,
    p_booking_id    UUID,
    p_amount_pence  BIGINT,
    p_idempotency   TEXT
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_wallet BIGINT;
    v_cur    currency_code;
BEGIN
    SELECT wallet_balance_pence, currency
      INTO v_wallet, v_cur
      FROM public.profiles
     WHERE id = p_profile_id
       FOR UPDATE;

    IF v_wallet < p_amount_pence THEN
        RAISE EXCEPTION 'INSUFFICIENT_FUNDS: wallet % pence, required % pence',
            v_wallet, p_amount_pence;
    END IF;

    UPDATE public.profiles
       SET wallet_balance_pence = wallet_balance_pence - p_amount_pence,
           escrow_balance_pence = escrow_balance_pence + p_amount_pence
     WHERE id = p_profile_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, currency, escrow_held_at,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_profile_id,
        p_booking_id,
        'ESCROW_HOLD',
        'COMPLETED',
        p_amount_pence,
        pr.currency,
        NOW(),
        pr.wallet_balance_pence,
        pr.escrow_balance_pence,
        p_idempotency,
        'Escrow hold for booking ' || p_booking_id
    FROM public.profiles pr
    WHERE pr.id = p_profile_id;
END;
$$;

-- Release escrow to driver on trip completion
CREATE OR REPLACE FUNCTION public.escrow_release(
    p_passenger_id  UUID,
    p_driver_id     UUID,
    p_booking_id    UUID,
    p_amount_pence  BIGINT,
    p_fee_pence     BIGINT,
    p_idempotency   TEXT
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_driver_credit BIGINT := p_amount_pence - p_fee_pence;
BEGIN
    UPDATE public.profiles
       SET escrow_balance_pence = escrow_balance_pence - p_amount_pence,
           total_spent_pence    = total_spent_pence    + p_amount_pence,
           total_rides          = total_rides           + 1
     WHERE id = p_passenger_id;

    UPDATE public.profiles
       SET wallet_balance_pence = wallet_balance_pence + v_driver_credit
     WHERE id = p_driver_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, fee_pence, currency, escrow_released_at,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_passenger_id, p_booking_id, 'ESCROW_RELEASE', 'COMPLETED',
        p_amount_pence, p_fee_pence, pr.currency, NOW(),
        pr.wallet_balance_pence, pr.escrow_balance_pence,
        p_idempotency || '_pax',
        'Escrow release — booking ' || p_booking_id
    FROM public.profiles pr WHERE pr.id = p_passenger_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, fee_pence, currency,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_driver_id, p_booking_id, 'ESCROW_RELEASE', 'COMPLETED',
        v_driver_credit, 0, pr.currency,
        pr.wallet_balance_pence, pr.escrow_balance_pence,
        p_idempotency || '_drv',
        'Driver payout — booking ' || p_booking_id
    FROM public.profiles pr WHERE pr.id = p_driver_id;
END;
$$;

-- Refund escrow to passenger (dispute resolution / cancellation)
CREATE OR REPLACE FUNCTION public.escrow_refund(
    p_passenger_id  UUID,
    p_booking_id    UUID,
    p_amount_pence  BIGINT,
    p_idempotency   TEXT
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    UPDATE public.profiles
       SET escrow_balance_pence = escrow_balance_pence - p_amount_pence,
           wallet_balance_pence = wallet_balance_pence + p_amount_pence
     WHERE id = p_passenger_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, fee_pence, currency, escrow_refunded_at,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_passenger_id, p_booking_id, 'ESCROW_REFUND', 'COMPLETED',
        p_amount_pence, 0, pr.currency, NOW(),
        pr.wallet_balance_pence, pr.escrow_balance_pence,
        p_idempotency,
        'Escrow refund — booking ' || p_booking_id
    FROM public.profiles pr WHERE pr.id = p_passenger_id;
END;
$$;

-- Recompute and persist loyalty tier from current points
CREATE OR REPLACE FUNCTION public.refresh_loyalty_tier(p_profile_id UUID)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_points  INTEGER;
    v_region  TEXT;
    v_tier    loyalty_tier;
    r         public.regional_settings%ROWTYPE;
BEGIN
    SELECT loyalty_points, region_code
      INTO v_points, v_region
      FROM public.profiles
     WHERE id = p_profile_id;

    SELECT * INTO r
      FROM public.regional_settings
     WHERE region_code = v_region;

    v_tier := CASE
        WHEN v_points >= r.platinum_min_points THEN 'PLATINUM'::loyalty_tier
        WHEN v_points >= r.diamond_min_points  THEN 'DIAMOND'::loyalty_tier
        WHEN v_points >= r.gold_min_points     THEN 'GOLD'::loyalty_tier
        WHEN v_points >= r.silver_min_points   THEN 'SILVER'::loyalty_tier
        ELSE 'BRONZE'::loyalty_tier
    END;

    UPDATE public.profiles
       SET loyalty_tier = v_tier
     WHERE id = p_profile_id;
END;
$$;

-- =============================================================
-- SECTION 12: GRANTS
-- =============================================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;

GRANT SELECT                 ON public.regional_settings TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles          TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.bookings          TO authenticated;
GRANT SELECT                 ON public.transactions      TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.disputes          TO authenticated;

GRANT ALL ON ALL TABLES    IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- =============================================================
-- END OF GLYDN SCHEMA v2.0.0
-- =============================================================