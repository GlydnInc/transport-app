-- supabase/migrations/20260615000003_b13_bookings_v4.sql

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS scheduled_departure_at         timestamptz,
  ADD COLUMN IF NOT EXISTS booking_window_closes_at        timestamptz,
  ADD COLUMN IF NOT EXISTS advance_hours_at_booking        numeric,
  ADD COLUMN IF NOT EXISTS route_category                  text,         -- 'intra_city'|'inter_city_short'|'inter_city_long'|'cross_border'
  ADD COLUMN IF NOT EXISTS origin_label                    text,
  ADD COLUMN IF NOT EXISTS destination_label               text,

  -- Cancellation (v4 rolling-band policy)
  ADD COLUMN IF NOT EXISTS cancellation_tier               text,         -- '7D_PLUS'|'7D_TO_24H'|'24H_TO_1H'|'SUB_1H'|'NO_SHOW'
  ADD COLUMN IF NOT EXISTS cancellation_fee_kobo           bigint        DEFAULT 0,
  ADD COLUMN IF NOT EXISTS refund_amount_kobo              bigint,
  ADD COLUMN IF NOT EXISTS refund_processed_at             timestamptz,

  -- No-show
  ADD COLUMN IF NOT EXISTS no_show_flagged_at              timestamptz,
  ADD COLUMN IF NOT EXISTS no_show_confirmed_at            timestamptz,
  ADD COLUMN IF NOT EXISTS no_show_struck_at               timestamptz,
  ADD COLUMN IF NOT EXISTS no_show_admin_override          boolean       DEFAULT false,
  ADD COLUMN IF NOT EXISTS no_show_reopen_window_closes_at timestamptz,  -- scheduled_departure_at + 3h

  -- Cruiser check-in (passenger_ = legacy DB naming for Cruiser)
  ADD COLUMN IF NOT EXISTS passenger_checked_in_at         timestamptz,
  ADD COLUMN IF NOT EXISTS passenger_checkin_lat           numeric,
  ADD COLUMN IF NOT EXISTS passenger_checkin_lng           numeric,
  ADD COLUMN IF NOT EXISTS passenger_checkin_distance_metres integer,
  ADD COLUMN IF NOT EXISTS passenger_checkin_override      boolean       DEFAULT false,
  ADD COLUMN IF NOT EXISTS passenger_checkin_override_reason text,

  -- Operator assignment (operator_id aliases legacy driver_id)
  ADD COLUMN IF NOT EXISTS operator_id                     uuid          REFERENCES public.driver_profiles(id),
  ADD COLUMN IF NOT EXISTS operator_lock_confirmed_at      timestamptz,
  ADD COLUMN IF NOT EXISTS operator_departure_clearance_at timestamptz,

  -- Manifest
  ADD COLUMN IF NOT EXISTS manifest_id                     uuid,

  -- Escrow
  ADD COLUMN IF NOT EXISTS escrow_transaction_id           uuid,
  ADD COLUMN IF NOT EXISTS gross_escrow_kobo               bigint,

  -- Surge (v4 doctrine — locked at booking confirmation, never recomputed)
  ADD COLUMN IF NOT EXISTS surge_tier                      text,         -- 'EARLY_BIRD'|'STANDARD'|'ZONE_A'|'ZONE_B'|'DEPARTURE_HOUR'|'ADMIN_OVERRIDE'
  ADD COLUMN IF NOT EXISTS surge_capped                    boolean       DEFAULT false,
  ADD COLUMN IF NOT EXISTS calendar_surge_multiplier       numeric       DEFAULT 1.00,
  ADD COLUMN IF NOT EXISTS prebooking_surge_multiplier     numeric       DEFAULT 1.00,
  ADD COLUMN IF NOT EXISTS combined_surge_multiplier       numeric       DEFAULT 1.00,
  ADD COLUMN IF NOT EXISTS early_bird_discount_pct         numeric       DEFAULT 0,

  -- Fare breakdown kobo columns (v4 — new; legacy _pence cols untouched)
  ADD COLUMN IF NOT EXISTS platform_fee_kobo               bigint        DEFAULT 0,
  ADD COLUMN IF NOT EXISTS service_fee_kobo                bigint        DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax_kobo                        bigint        DEFAULT 0,
  ADD COLUMN IF NOT EXISTS operator_net_kobo               bigint        DEFAULT 0,
  ADD COLUMN IF NOT EXISTS glydn_commission_kobo           bigint        DEFAULT 0;

-- Index: surge_capped display queries
CREATE INDEX IF NOT EXISTS idx_bookings_surge_capped
  ON public.bookings (surge_capped)
  WHERE surge_capped = true;

-- Index: operator assignment queries
CREATE INDEX IF NOT EXISTS idx_bookings_operator_id
  ON public.bookings (operator_id);

-- Index: scheduled departure range scans (reminders, no-show detection)
CREATE INDEX IF NOT EXISTS idx_bookings_scheduled_departure_at
  ON public.bookings (scheduled_departure_at);

-- Index: cancellation tier analytics
CREATE INDEX IF NOT EXISTS idx_bookings_cancellation_tier
  ON public.bookings (cancellation_tier)
  WHERE cancellation_tier IS NOT NULL;

COMMENT ON COLUMN public.bookings.origin_label
  IS 'Canonical boarding point label — use this, not legacy origin_address';
COMMENT ON COLUMN public.bookings.destination_label
  IS 'Canonical destination label — use this, not legacy destination_address';
COMMENT ON COLUMN public.bookings.surge_capped
  IS 'true = regional_settings.surge_max_multiplier was applied; show Gold-Ink Maximum fare applied pill';
COMMENT ON COLUMN public.bookings.calendar_surge_multiplier
  IS 'Locked at booking — Categories A+B+C result. Never recomputed post-confirmation.';
COMMENT ON COLUMN public.bookings.prebooking_surge_multiplier
  IS 'Locked at booking — Category D result. Never recomputed post-confirmation.';
COMMENT ON COLUMN public.bookings.passenger_checked_in_at
  IS 'Legacy column name. Represents Cruiser check-in timestamp.';