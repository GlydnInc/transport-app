-- =============================================================================
-- GLYDN Migration: STEP 10/B1 — feature_flags seed
-- File: supabase/migrations/20260616000010_b1_feature_flags_seed.sql
-- Session: 10
-- Purpose: Create feature_flags table and seed 80+ flags covering all
--          GLYDN product domains. Flags are region-aware and tier-gated.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.feature_flags (
  id            uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  key           text          NOT NULL UNIQUE,
  enabled       boolean       NOT NULL DEFAULT false,
  rollout_pct   smallint      NOT NULL DEFAULT 100 CHECK (rollout_pct BETWEEN 0 AND 100),
  min_tier      text          NULL,      -- NULL = all tiers; else BRONZE|SILVER|GOLD|DIAMOND|PLATINUM
  regions       text[]        NULL,      -- NULL = all regions; else ['NG','GB',...]
  roles         text[]        NULL,      -- NULL = all roles; else ['passenger','operator',...]
  description   text          NULL,
  created_at    timestamptz   NOT NULL DEFAULT NOW(),
  updated_at    timestamptz   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feature_flags_key     ON public.feature_flags (key);
CREATE INDEX IF NOT EXISTS idx_feature_flags_enabled ON public.feature_flags (enabled);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.touch_feature_flags()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;

DROP TRIGGER IF EXISTS trg_feature_flags_updated ON public.feature_flags;
CREATE TRIGGER trg_feature_flags_updated
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.touch_feature_flags();

-- =============================================================================
-- SEED — 80+ flags across all GLYDN domains
-- =============================================================================
INSERT INTO public.feature_flags (key, enabled, rollout_pct, min_tier, regions, roles, description)
VALUES

-- ── BOOKING & CRUISE CORE ────────────────────────────────────────────────────
('booking.share_cruise.enabled',           true,  100, NULL,       NULL,         NULL,                   'Allow Cruisers to book shared Cruises'),
('booking.charter_cruise.enabled',         true,  100, NULL,       NULL,         NULL,                   'Allow Cruisers to book chartered Cruises'),
('booking.advance_scheduling.enabled',     true,  100, NULL,       NULL,         NULL,                   'Allow advance scheduling of Cruises'),
('booking.waypoints.enabled',              true,  100, NULL,       NULL,         NULL,                   'Allow multi-stop waypoints on a Cruise'),
('booking.negotiated_fare.enabled',        false, 0,   'GOLD',     NULL,         NULL,                   'Fare negotiation between Cruiser and Operator'),
('booking.curvy_route.enabled',            true,  100, NULL,       NULL,         NULL,                   'Enable curvy route trip type'),
('booking.linear_route.enabled',           true,  100, NULL,       NULL,         NULL,                   'Enable linear route trip type'),
('booking.seat_selection.enabled',         true,  100, NULL,       NULL,         NULL,                   'Allow Cruisers to select specific seats'),
('booking.promo_code.enabled',             true,  100, NULL,       NULL,         NULL,                   'Allow promo code redemption at booking'),
('booking.notes_field.enabled',            true,  100, NULL,       NULL,         NULL,                   'Allow Cruiser to add notes to a booking'),
('booking.cancellation.enabled',           true,  100, NULL,       NULL,         NULL,                   'Allow bookings to be cancelled'),
('booking.no_show_tier.enabled',           true,  100, NULL,       NULL,         NULL,                   'Track NO_SHOW via cancellation_tier'),
('booking.dispute.enabled',                true,  100, NULL,       NULL,         NULL,                   'Allow Cruisers to raise booking disputes'),
('booking.escrow.enabled',                 true,  100, NULL,       NULL,         NULL,                   'Enable escrow hold on booking payment'),
('booking.escrow_auto_release.enabled',    true,  100, NULL,       NULL,         NULL,                   'Auto-release escrow after completion window'),
('booking.satisfaction_release.enabled',   true,  100, NULL,       NULL,         NULL,                   'Release escrow on Cruiser satisfaction signal'),
('booking.freeze_escrow.enabled',          true,  100, NULL,       NULL,         NULL,                   'Allow dissatisfied Cruiser to freeze escrow'),

-- ── SURGE & PRICING ──────────────────────────────────────────────────────────
('pricing.surge.enabled',                  true,  100, NULL,       NULL,         NULL,                   'Global surge pricing toggle'),
('pricing.surge_cap.enabled',              true,  100, NULL,       NULL,         NULL,                   'Enforce surge cap (Gold-Ink pill display)'),
('pricing.surge_cap.gold_ink_pill',        true,  100, NULL,       NULL,         NULL,                   'Show Gold-Ink #C9A84C "Maximum fare applied" pill'),
('pricing.platform_fee.enabled',           true,  100, NULL,       NULL,         NULL,                   'Apply platform fee to bookings'),
('pricing.discount.enabled',               true,  100, NULL,       NULL,         NULL,                   'Allow discounts on bookings'),
('pricing.loyalty_points_earn.enabled',    true,  100, NULL,       NULL,         NULL,                   'Award loyalty points on Cruise completion'),
('pricing.charter_multiplier.enabled',     true,  100, NULL,       NULL,         NULL,                   'Apply charter multiplier to charter Cruises'),

-- ── WALLET & PAYMENTS ────────────────────────────────────────────────────────
('wallet.enabled',                         true,  100, NULL,       NULL,         NULL,                   'Enable GLYDN wallet for Cruisers'),
('wallet.topup.enabled',                   true,  100, NULL,       NULL,         NULL,                   'Allow wallet top-up via Korapay'),
('wallet.withdrawal.enabled',              true,  100, NULL,       NULL,         'operator',             'Allow Operators to withdraw earnings'),
('wallet.deficit_recovery.enabled',        true,  100, NULL,       NULL,         NULL,                   'Enable deficit_kobo recovery flow'),
('wallet.korapay_webhook.enabled',         true,  100, NULL,       NULL,         NULL,                   'Process inbound Korapay webhook events'),
('wallet.idempotency_check.enabled',       true,  100, NULL,       NULL,         NULL,                   'Deduplicate webhook events via idempotency_key'),
('wallet.transaction_history.enabled',     true,  100, NULL,       NULL,         NULL,                   'Show transaction history to Cruiser'),
('wallet.escrow_balance_display.enabled',  true,  100, NULL,       NULL,         NULL,                   'Display escrow balance separately in wallet UI'),

-- ── KYC / KYB ────────────────────────────────────────────────────────────────
('kyc.required_above_threshold.enabled',   true,  100, NULL,       NULL,         NULL,                   'Enforce KYC above kyc_required_above_pence'),
('kyc.nin_verification.enabled',           true,  100, NULL,       ARRAY['NG'],  NULL,                   'NIN-based KYC for Nigerian Cruisers'),
('kyc.bvn_verification.enabled',           true,  100, NULL,       ARRAY['NG'],  NULL,                   'BVN-based KYC for Nigerian Cruisers'),
('kyc.document_upload.enabled',            true,  100, NULL,       NULL,         NULL,                   'Allow KYC document upload'),
('kyb.operator_verification.enabled',      true,  100, NULL,       NULL,         'operator',             'Operator KYB verification flow'),

-- ── LOYALTY ──────────────────────────────────────────────────────────────────
('loyalty.tier_refresh.enabled',           true,  100, NULL,       NULL,         NULL,                   'Auto-refresh loyalty tier on point change'),
('loyalty.bronze.enabled',                 true,  100, NULL,       NULL,         NULL,                   'BRONZE tier active'),
('loyalty.silver.enabled',                 true,  100, NULL,       NULL,         NULL,                   'SILVER tier active'),
('loyalty.gold.enabled',                   true,  100, NULL,       NULL,         NULL,                   'GOLD tier active'),
('loyalty.diamond.enabled',                true,  100, NULL,       NULL,         NULL,                   'DIAMOND tier active'),
('loyalty.platinum.enabled',               true,  100, NULL,       NULL,         NULL,                   'PLATINUM tier active'),

-- ── CLIQQUE (GROUP CRUISE) ───────────────────────────────────────────────────
('cliqque.enabled',                        true,  100, 'GOLD',     NULL,         NULL,                   'Enable Cliqque group cruise feature'),
('cliqque.group_create.enabled',           true,  100, 'GOLD',     NULL,         NULL,                   'Allow creation of Cliqque groups'),
('cliqque.invite.enabled',                 true,  100, 'GOLD',     NULL,         NULL,                   'Allow Cliqque group invitations'),
('cliqque.bill_split.equal.enabled',       true,  100, 'GOLD',     NULL,         NULL,                   'Equal bill split in Cliqque'),
('cliqque.bill_split.majority.enabled',    true,  100, 'DIAMOND',  NULL,         NULL,                   'Majority bill split in Cliqque'),
('cliqque.bill_split.initiator.enabled',   true,  100, 'PLATINUM', NULL,         NULL,                   'Initiator-pays bill split in Cliqque'),
('cliqque.memories.enabled',               true,  100, 'GOLD',     NULL,         NULL,                   'Enable Cliqque cruise memories/media'),
('cliqque.strike_system.enabled',          true,  100, NULL,       NULL,         NULL,                   'Enable Cliqque strike tracking'),
('cliqque.combined_groups.enabled',        false, 0,   'PLATINUM', NULL,         NULL,                   'Allow combining two Cliqque groups'),

-- ── ESCORT (SAFETY) ──────────────────────────────────────────────────────────
('escort.enabled',                         true,  100, NULL,       NULL,         NULL,                   'Enable Escort safety recording feature'),
('escort.audio_mode.enabled',              true,  100, NULL,       NULL,         NULL,                   'Audio recording mode for Escort'),
('escort.video_mode.enabled',              true,  100, NULL,       NULL,         NULL,                   'Video recording mode for Escort'),
('escort.instinct_mode.enabled',           true,  100, NULL,       NULL,         NULL,                   'Instinct (auto-trigger) mode for Escort'),
('escort.background_run.enabled',          true,  100, NULL,       NULL,         NULL,                   'Allow Escort to run in background'),
('escort.wifi_only_upload.enabled',        true,  100, NULL,       NULL,         NULL,                   'Restrict Escort clip upload to WiFi'),
('escort.emergency_alert.enabled',         true,  100, NULL,       NULL,         NULL,                   'Enable emergency alert from Escort session'),
('escort.speaker_diarization.enabled',     false, 50,  NULL,       NULL,         NULL,                   'Speaker diarization in Escort audio (beta)'),

-- ── CLIQUE (SOCIAL) ──────────────────────────────────────────────────────────
('clique.feed.enabled',                    true,  100, NULL,       NULL,         NULL,                   'Enable Clique social feed'),
('clique.messaging.enabled',               true,  100, NULL,       NULL,         NULL,                   'Enable Clique direct messaging'),
('clique.communities.enabled',             true,  100, NULL,       NULL,         NULL,                   'Enable Clique communities'),
('clique.post_media.enabled',              true,  100, NULL,       NULL,         NULL,                   'Allow media uploads in Clique posts'),
('clique.post_censor.enabled',             true,  100, NULL,       NULL,         NULL,                   'Enable content censorship on Clique posts'),
('clique.handle_change.enabled',           true,  100, NULL,       NULL,         NULL,                   'Allow Clique handle changes (max 1/year)'),
('clique.follow.enabled',                  true,  100, NULL,       NULL,         NULL,                   'Enable follow/unfollow on Clique'),

-- ── OPERATOR FEATURES ────────────────────────────────────────────────────────
('operator.telemetry.enabled',             true,  100, NULL,       NULL,         'operator',             'Enable live telemetry push from Operator'),
('operator.badge_system.enabled',          true,  100, NULL,       NULL,         'operator',             'Enable Operator badge computation'),
('operator.monthly_metrics.enabled',       true,  100, NULL,       NULL,         'operator',             'Enable monthly metrics aggregation for Operators'),
('operator.nearest_online.enabled',        true,  100, NULL,       NULL,         NULL,                   'Enable nearest online Operator query'),
('operator.emergency_suspension.enabled',  true,  100, NULL,       NULL,         'admin',                'Allow emergency suspension of Operator'),
('operator.online_toggle.enabled',         true,  100, NULL,       NULL,         'operator',             'Allow Operator to toggle online/offline status'),
('operator.manifest.enabled',              true,  100, NULL,       NULL,         'operator',             'Enable Cruise manifest access for Operators'),

-- ── ADMIN & MODERATION ───────────────────────────────────────────────────────
('admin.audit_log.enabled',                true,  100, NULL,       NULL,         'admin',                'Enable admin audit logging'),
('admin.dispute_resolution.enabled',       true,  100, NULL,       NULL,         'admin',                'Enable admin dispute resolution tools'),
('admin.kyc_review.enabled',               true,  100, NULL,       NULL,         'admin',                'Enable KYC review panel for admins'),
('admin.pricing_override.enabled',         false, 0,   NULL,       NULL,         'super',                'Allow super admin to override pricing config'),
('admin.feature_flag_toggle.enabled',      true,  100, NULL,       NULL,         'admin',                'Allow admins to toggle feature flags'),
('admin.panel_access.enabled',             true,  100, NULL,       NULL,         'admin',                'Enable admin panel access'),

-- ── NOTIFICATIONS ────────────────────────────────────────────────────────────
('notifications.push.enabled',             true,  100, NULL,       NULL,         NULL,                   'Enable push notifications'),
('notifications.sms.enabled',              true,  100, NULL,       ARRAY['NG'],  NULL,                   'Enable SMS notifications (NG only)'),
('notifications.email.enabled',            true,  100, NULL,       NULL,         NULL,                   'Enable email notifications'),
('notifications.in_app.enabled',           true,  100, NULL,       NULL,         NULL,                   'Enable in-app notification bell'),

-- ── REGIONAL ─────────────────────────────────────────────────────────────────
('region.ng.enabled',                      true,  100, NULL,       ARRAY['NG'],  NULL,                   'Nigeria region active'),
('region.gb.enabled',                      false, 0,   NULL,       ARRAY['GB'],  NULL,                   'UK region (Phase 2 — disabled)'),
('region.shared_bus.enabled',              true,  100, NULL,       ARRAY['NG'],  NULL,                   'Shared bus class enabled (NG)'),
('region.live_tracking.enabled',           true,  100, NULL,       NULL,         NULL,                   'Live Cruise tracking enabled'),

-- ── MAINTENANCE / SYSTEM ─────────────────────────────────────────────────────
('system.maintenance_mode.enabled',        false, 0,   NULL,       NULL,         NULL,                   'Put platform into maintenance mode'),
('system.readonly_mode.enabled',           false, 0,   NULL,       NULL,         NULL,                   'Disallow all write operations (emergency)'),
('system.debug_logging.enabled',           false, 0,   NULL,       NULL,         'admin',                'Enable verbose debug logging')

ON CONFLICT (key) DO UPDATE
  SET description = EXCLUDED.description,
      updated_at  = NOW();

-- =============================================================================
-- RLS: service_role full access; authenticated read-only
-- =============================================================================
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "feature_flags_service_all"    ON public.feature_flags;
DROP POLICY IF EXISTS "feature_flags_auth_read"      ON public.feature_flags;

CREATE POLICY "feature_flags_service_all"
  ON public.feature_flags FOR ALL
  TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "feature_flags_auth_read"
  ON public.feature_flags FOR SELECT
  TO authenticated USING (true);