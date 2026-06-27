-- supabase/migrations/20260615000004_b16_feature_flags.sql

-- ── feature_flags ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.feature_flags (
  key                text        PRIMARY KEY,
  type                text        NOT NULL CHECK (type IN (
                                    'BOOLEAN','PERCENTAGE','SEGMENT',
                                    'SCHEDULE','DEPENDENCY','KILL_SWITCH',
                                    'AB_EXPERIMENT','INFRA_LIMIT'
                                  )),
  is_enabled          boolean     NOT NULL DEFAULT false,
  config              jsonb       NOT NULL DEFAULT '{}',
  tags                text[]      NOT NULL DEFAULT '{}',
  owner               text,
  description         text,
  depends_on          text        REFERENCES public.feature_flags(key),
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

-- Kill switches are never cached — tag them for fast filter
CREATE INDEX IF NOT EXISTS idx_feature_flags_type
  ON public.feature_flags (type);
CREATE INDEX IF NOT EXISTS idx_feature_flags_tags
  ON public.feature_flags USING gin (tags);

-- ── feature_flag_evaluations ─────────────────────────────────────────────────
-- Per-request evaluation log (last N rows per flag; prune via cron)
CREATE TABLE IF NOT EXISTS public.feature_flag_evaluations (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key            text        NOT NULL REFERENCES public.feature_flags(key),
  user_id             uuid        REFERENCES auth.users(id),
  variant             text,
  result              boolean,
  context             jsonb       NOT NULL DEFAULT '{}',
  evaluated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ffe_flag_key
  ON public.feature_flag_evaluations (flag_key, evaluated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ffe_user_id
  ON public.feature_flag_evaluations (user_id)
  WHERE user_id IS NOT NULL;

-- ── feature_flag_audit ───────────────────────────────────────────────────────
-- Immutable audit trail — no UPDATE or DELETE permitted (enforced via RLS)
CREATE TABLE IF NOT EXISTS public.feature_flag_audit (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key            text        NOT NULL REFERENCES public.feature_flags(key),
  changed_by          uuid        NOT NULL REFERENCES auth.users(id),
  previous_state      jsonb       NOT NULL DEFAULT '{}',
  new_state           jsonb       NOT NULL DEFAULT '{}',
  reason              text,
  changed_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ffa_flag_key
  ON public.feature_flag_audit (flag_key, changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_ffa_changed_by
  ON public.feature_flag_audit (changed_by);

-- ── release_cohorts ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.release_cohorts (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text        NOT NULL UNIQUE,
  rules               jsonb       NOT NULL DEFAULT '{}',
  member_ids          uuid[]      NOT NULL DEFAULT '{}',
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

-- ── ab_experiment_results ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ab_experiment_results (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key            text        NOT NULL REFERENCES public.feature_flags(key),
  user_id             uuid        NOT NULL REFERENCES auth.users(id),
  variant             text        NOT NULL,
  outcome_event       text        NOT NULL,
  outcome_value       numeric,
  recorded_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ab_flag_key
  ON public.ab_experiment_results (flag_key, variant);
CREATE INDEX IF NOT EXISTS idx_ab_user_id
  ON public.ab_experiment_results (user_id);

-- ── updated_at trigger (feature_flags + release_cohorts) ─────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_feature_flags_updated_at ON public.feature_flags;
CREATE TRIGGER trg_feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_release_cohorts_updated_at ON public.release_cohorts;
CREATE TRIGGER trg_release_cohorts_updated_at
  BEFORE UPDATE ON public.release_cohorts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── RLS ───────────────────────────────────────────────────────────────────────
ALTER TABLE public.feature_flags              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flag_evaluations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flag_audit         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.release_cohorts            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ab_experiment_results      ENABLE ROW LEVEL SECURITY;

-- feature_flags: super+lead read/write; admin+staff read
CREATE POLICY "ff_select_admin" ON public.feature_flags
  FOR SELECT USING (
    (auth.jwt() ->> 'role') IN ('super','lead','admin','staff')
  );
CREATE POLICY "ff_insert_super_lead" ON public.feature_flags
  FOR INSERT WITH CHECK (
    (auth.jwt() ->> 'role') IN ('super','lead')
  );
CREATE POLICY "ff_update_super_lead" ON public.feature_flags
  FOR UPDATE USING (
    (auth.jwt() ->> 'role') IN ('super','lead')
  );
CREATE POLICY "ff_delete_super_only" ON public.feature_flags
  FOR DELETE USING (
    (auth.jwt() ->> 'role') = 'super'
  );
-- Service role bypasses RLS — evaluation engine reads flags server-side

-- feature_flag_evaluations: system insert via service_role; admin+ read
CREATE POLICY "ffe_select_admin" ON public.feature_flag_evaluations
  FOR SELECT USING (
    (auth.jwt() ->> 'role') IN ('super','lead','admin','staff')
  );

-- feature_flag_audit: immutable — no UPDATE/DELETE for any role
CREATE POLICY "ffa_select_all_admin" ON public.feature_flag_audit
  FOR SELECT USING (
    (auth.jwt() ->> 'role') IN ('super','lead','admin','staff')
  );
CREATE POLICY "ffa_insert_system_only" ON public.feature_flag_audit
  FOR INSERT WITH CHECK (
    (auth.jwt() ->> 'role') IN ('super','lead','admin','staff')
  );
-- No UPDATE or DELETE policies — intentionally omitted

-- release_cohorts: super+lead manage; admin+staff read
CREATE POLICY "rc_select_admin" ON public.release_cohorts
  FOR SELECT USING (
    (auth.jwt() ->> 'role') IN ('super','lead','admin','staff')
  );
CREATE POLICY "rc_write_super_lead" ON public.release_cohorts
  FOR ALL USING (
    (auth.jwt() ->> 'role') IN ('super','lead')
  );

-- ab_experiment_results: admin+ read; system insert via service_role
CREATE POLICY "ab_select_admin" ON public.ab_experiment_results
  FOR SELECT USING (
    (auth.jwt() ->> 'role') IN ('super','lead','admin','staff')
  );

-- ── Seed: master flag registry (all disabled at insert — admin enables) ───────
INSERT INTO public.feature_flags (key, type, is_enabled, tags, description) VALUES

  -- Booking
  ('BOOKING_FLOW_ENABLED',            'KILL_SWITCH', false, '{booking}',            'Master booking flow kill switch'),
  ('ESCROW_PROCESSING_ENABLED',       'KILL_SWITCH', false, '{booking,payments}',   'Escrow hold/release kill switch'),
  ('PRE_BOOKING_ADVANCE_WINDOW_HOURS','INFRA_LIMIT',  false, '{booking}',            'Minimum advance hours per route type'),
  ('BOOKING_WAITLIST_ENABLED',        'BOOLEAN',      false, '{booking}',            'Waitlist join when cruise at capacity'),
  ('PRIORITY_BOOKING_ENABLED',        'SEGMENT',      false, '{booking,priority}',   'Priority Access — Gold/Platinum loyalty only'),

  -- Payments / Wallet
  ('KORAPAY_CHECKOUT_ENABLED',        'KILL_SWITCH', false, '{payments}',            'KoraPay checkout kill switch'),
  ('WALLET_TOP_UP_ENABLED',           'KILL_SWITCH', false, '{payments,wallet}',     'Wallet top-up kill switch'),
  ('WALLET_WITHDRAWAL_ENABLED',       'KILL_SWITCH', false, '{payments,wallet}',     'Wallet withdrawal kill switch'),

  -- Surge
  ('SURGE_CALENDAR_ENABLED',          'KILL_SWITCH', false, '{surge}',               'Master surge pricing kill switch'),
  ('SURGE_WEEKEND_ENABLED',           'BOOLEAN',      false, '{surge}',               'Weekend uplift — Category A'),
  ('SURGE_PEAK_MONTHS_ENABLED',       'BOOLEAN',      false, '{surge}',               'Peak month uplift — Category B'),
  ('SURGE_PUBLIC_HOLIDAYS_ENABLED',   'BOOLEAN',      false, '{surge}',               'Public/Christian holiday uplift — Category C'),
  ('SURGE_EARLY_BIRD_ENABLED',        'BOOLEAN',      false, '{surge}',               'Early bird discount — Category D 28d+'),
  ('SURGE_ADVANCE_BOOKING_ENABLED',   'BOOLEAN',      false, '{surge}',               'Advance booking surcharge — Category D 7d-25h'),
  ('SURGE_LAST_MINUTE_ENABLED',       'BOOLEAN',      false, '{surge}',               'Last-minute surcharge — Category D 24h-1h'),
  ('SURGE_AVAILABILITY_GATE_ENABLED', 'BOOLEAN',      false, '{surge}',               'Suppress early bird / raise D cap at <20% seats'),

  -- Operator / Dispatch
  ('OPERATOR_MANIFEST_LOCK_ENABLED',  'KILL_SWITCH', false, '{operator,dispatch}',   'Manifest lock kill switch'),
  ('HEV_CERTIFICATION_GATE_ENABLED',  'BOOLEAN',      false, '{operator,fleet}',      'Hard HEV gate at operator onboarding'),
  ('EMERGENCY_SUSPENSION_ENABLED',    'BOOLEAN',      false, '{operator}',            'Operator Emergency Suspension flow'),
  ('OPERATOR_ROUTE_REPORTS_ENABLED',  'BOOLEAN',      false, '{operator}',            'Operator route condition reports'),

  -- Safety
  ('SOS_PANIC_ENABLED',               'KILL_SWITCH', false, '{safety}',              'SOS panic engine kill switch'),
  ('ESCORT_ENGINE_ENABLED',           'BOOLEAN',      false, '{safety}',              'Escort audio/video session'),
  ('SECURITY_ENGINE_ENABLED',         'BOOLEAN',      false, '{safety}',              'Tamper detection engine'),

  -- Notifications
  ('SMS_NOTIFICATIONS_ENABLED',       'KILL_SWITCH', false, '{notifications}',       'Termii SMS kill switch'),
  ('EMAIL_NOTIFICATIONS_ENABLED',     'KILL_SWITCH', false, '{notifications}',       'AWS SES email kill switch'),
  ('PUSH_NOTIFICATIONS_ENABLED',      'BOOLEAN',      false, '{notifications}',       'Push notification channel'),
  ('CALENDAR_SYNC_ENABLED',           'BOOLEAN',      false, '{notifications}',       'Google/ICS calendar sync'),
  ('REMINDERS_ENABLED',               'BOOLEAN',      false, '{notifications}',       'Scheduled reminder system'),

  -- Map / Location
  ('LIVE_TRACKING_ENABLED',           'BOOLEAN',      false, '{map}',                 'Real-time operator tracking on ActiveTripMap'),
  ('GLYDN_LOCATIONS_ENABLED',         'BOOLEAN',      false, '{map,location}',        'glydn_locations search + auto-detect'),
  ('CHANGE_CITY_ENABLED',             'BOOLEAN',      false, '{map,location}',        'Change City UI + auto-detect'),

  -- KYC / Compliance
  ('KYC_THRESHOLD_KOBO',             'INFRA_LIMIT',  false, '{kyc}',                 'Booking gate above this wallet amount requires KYC'),
  ('KYC_GATE_ENABLED',               'BOOLEAN',      false, '{kyc}',                 'Enforce KYC gate on booking'),

  -- Clique (single-q)
  ('CLIQUE_ENABLED',                  'BOOLEAN',      false, '{clique}',              'Clique social layer master toggle'),
  ('CLIQUE_FEED_ENABLED',             'BOOLEAN',      false, '{clique}',              'CruiseFeed algorithmic feed'),
  ('CLIQUE_COMMUNITIES_ENABLED',      'BOOLEAN',      false, '{clique}',              'Clique communities'),
  ('CLIQUE_HANDLE_CLAIM_ENABLED',     'BOOLEAN',      false, '{clique}',              'Handle claiming flow'),

  -- Cliqque (double-q)
  ('CLIQQUE_ENABLED',                 'BOOLEAN',      false, '{cliqque}',             'Cliqque group booking master toggle'),
  ('CLIQQUE_BILL_SPLIT_ENABLED',      'BOOLEAN',      false, '{cliqque}',             'Bill split in group booking'),

  -- Loyalty
  ('LOYALTY_POINTS_ENABLED',          'BOOLEAN',      false, '{loyalty}',             'Loyalty points ledger + tier progression'),

  -- i18n
  ('I18N_YORUBA_ENABLED',             'BOOLEAN',      false, '{i18n}',                'Yoruba language pack'),
  ('I18N_IGBO_ENABLED',               'BOOLEAN',      false, '{i18n}',                'Igbo language pack'),
  ('I18N_HAUSA_ENABLED',              'BOOLEAN',      false, '{i18n}',                'Hausa language pack'),
  ('I18N_FRENCH_ENABLED',             'BOOLEAN',      false, '{i18n}',                'French language pack'),
  ('I18N_SPANISH_ENABLED',            'BOOLEAN',      false, '{i18n}',                'Spanish language pack'),

  -- Admin / CRM
  ('ADMIN_SURGE_UI_ENABLED',          'BOOLEAN',      false, '{admin}',               'Surge rules admin UI'),
  ('ADMIN_FEATURE_FLAGS_ENABLED',     'BOOLEAN',      false, '{admin}',               'Feature flags admin UI'),
  ('CRM_CAMPAIGNS_ENABLED',           'BOOLEAN',      false, '{admin,crm}',           'CRM campaign builder'),
  ('CRM_BOOKING_MATRIX_ENABLED',      'BOOLEAN',      false, '{admin,crm}',           'Booking matrix CRM view'),

  -- HEV Telemetry
  ('HEV_TELEMETRY_ENABLED',           'BOOLEAN',      false, '{fleet,telemetry}',     'HEV telemetry ingestion pipeline'),

  -- Infrastructure limits
  ('MAX_CONCURRENT_REALTIME_SUBS',    'INFRA_LIMIT',  false, '{infra}',               'Cap on concurrent Supabase Realtime subscriptions'),
  ('MAX_BOOKING_SEATS_PER_REQUEST',   'INFRA_LIMIT',  false, '{infra,booking}',       'Max seats claimable in a single processBooking call')

ON CONFLICT (key) DO NOTHING;