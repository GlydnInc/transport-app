-- GLYDN — Migration 20260618000016
-- FLAG 1: feature_flags schema reconciliation
--
-- DOC 7  (20260615000004) created the table with:
--   key text PRIMARY KEY, type, is_enabled, config, tags, owner,
--   description, depends_on, created_at, updated_at
--
-- DOC 11 (20260616000010) assumed a different schema:
--   id uuid PK, key text UNIQUE, enabled boolean, rollout_pct,
--   min_tier, regions, roles, description
--
-- DOC 11's CREATE TABLE IF NOT EXISTS was silently skipped (table existed).
-- Its seed INSERT referenced 'enabled' (doesn't exist) + missing cols.
-- This migration:
--   1. Adds DOC 11's missing columns to the DOC 7 base schema (additive only).
--   2. 'id' added as UNIQUE uuid (cannot replace key as PK retroactively).
--   3. 'enabled' NOT added — 'is_enabled' is canonical truth source.
--      All code must use is_enabled. DOC 11 seed re-written below to match.
--   4. Re-seeds DOC 11's 80+ flags using is_enabled; ON CONFLICT upserts safely.

-- ── Step 1: Add missing columns ───────────────────────────────────────────────

ALTER TABLE public.feature_flags
  -- Surrogate uuid for clients that need a non-text PK reference
  ADD COLUMN IF NOT EXISTS id              uuid      NOT NULL DEFAULT gen_random_uuid(),
  -- Percentage rollout gate (0–100); 100 = fully rolled out
  ADD COLUMN IF NOT EXISTS rollout_pct     smallint  NOT NULL DEFAULT 100
                                           CHECK (rollout_pct BETWEEN 0 AND 100),
  -- Loyalty tier gate: NULL = all tiers; else BRONZE|SILVER|GOLD|DIAMOND|PLATINUM
  ADD COLUMN IF NOT EXISTS min_tier        text,
  -- Region gate: NULL = all regions; else ARRAY['NG','GB',...]
  ADD COLUMN IF NOT EXISTS regions         text[],
  -- Role gate: NULL = all roles; else ARRAY['cruiser','operator','admin',...]
  ADD COLUMN IF NOT EXISTS roles           text[];

-- Unique index on the new id column
CREATE UNIQUE INDEX IF NOT EXISTS uidx_feature_flags_id
  ON public.feature_flags (id);

-- Indexes for new gate columns
CREATE INDEX IF NOT EXISTS idx_feature_flags_min_tier
  ON public.feature_flags (min_tier)
  WHERE min_tier IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_feature_flags_regions
  ON public.feature_flags USING gin (regions)
  WHERE regions IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_feature_flags_roles
  ON public.feature_flags USING gin (roles)
  WHERE roles IS NOT NULL;

-- ── Step 2: Re-seed DOC 11's 80+ flags (is_enabled replaces enabled) ─────────
-- ON CONFLICT (key) DO UPDATE: safe upsert — enriches existing DOC 7 rows
-- with rollout_pct/min_tier/regions/roles; preserves is_enabled state already set.

INSERT INTO public.feature_flags
  (key, is_enabled, rollout_pct, min_tier, regions, roles, description)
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
('wallet.topup.enabled',                   true,  100, NULL,       NULL,         NULL,                   'Allow wallet top-up via KoraPay'),
('wallet.withdrawal.enabled',              true,  100, NULL,       NULL,         ARRAY['operator'],      'Allow Operators to withdraw earnings'),
('wallet.deficit_recovery.enabled',        true,  100, NULL,       NULL,         NULL,                   'Enable deficit_kobo recovery flow'),
('wallet.korapay_webhook.enabled',         true,  100, NULL,       NULL,         NULL,                   'Process inbound KoraPay webhook events'),
('wallet.idempotency_check.enabled',       true,  100, NULL,       NULL,         NULL,                   'Deduplicate webhook events via idempotency_key'),
('wallet.transaction_history.enabled',     true,  100, NULL,       NULL,         NULL,                   'Show transaction history to Cruiser'),
('wallet.escrow_balance_display.enabled',  true,  100, NULL,       NULL,         NULL,                   'Display escrow balance separately in wallet UI'),

-- ── KYC / KYB ────────────────────────────────────────────────────────────────
('kyc.required_above_threshold.enabled',   true,  100, NULL,       NULL,         NULL,                   'Enforce KYC above kyc_required_above_pence'),
('kyc.nin_verification.enabled',           true,  100, NULL,       ARRAY['NG'],  NULL,                   'NIN-based KYC for Nigerian Cruisers'),
('kyc.bvn_verification.enabled',           true,  100, NULL,       ARRAY['NG'],  NULL,                   'BVN-based KYC for Nigerian Cruisers'),
('kyc.document_upload.enabled',            true,  100, NULL,       NULL,         NULL,                   'Allow KYC document upload'),
('kyb.operator_verification.enabled',      true,  100, NULL,       NULL,         ARRAY['operator'],      'Operator KYB verification flow'),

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
('operator.telemetry.enabled',             true,  100, NULL,       NULL,         ARRAY['operator'],      'Enable live telemetry push from Operator'),
('operator.badge_system.enabled',          true,  100, NULL,       NULL,         ARRAY['operator'],      'Enable Operator badge computation'),
('operator.monthly_metrics.enabled',       true,  100, NULL,       NULL,         ARRAY['operator'],      'Enable monthly metrics aggregation for Operators'),
('operator.nearest_online.enabled',        true,  100, NULL,       NULL,         NULL,                   'Enable nearest online Operator query'),
('operator.emergency_suspension.enabled',  true,  100, NULL,       NULL,         ARRAY['admin'],         'Allow emergency suspension of Operator'),
('operator.online_toggle.enabled',         true,  100, NULL,       NULL,         ARRAY['operator'],      'Allow Operator to toggle online/offline status'),
('operator.manifest.enabled',              true,  100, NULL,       NULL,         ARRAY['operator'],      'Enable Cruise manifest access for Operators'),

-- ── ADMIN & MODERATION ───────────────────────────────────────────────────────
('admin.audit_log.enabled',                true,  100, NULL,       NULL,         ARRAY['admin'],         'Enable admin audit logging'),
('admin.dispute_resolution.enabled',       true,  100, NULL,       NULL,         ARRAY['admin'],         'Enable admin dispute resolution tools'),
('admin.kyc_review.enabled',               true,  100, NULL,       NULL,         ARRAY['admin'],         'Enable KYC review panel for admins'),
('admin.pricing_override.enabled',         false, 0,   NULL,       NULL,         ARRAY['super'],         'Allow super admin to override pricing config'),
('admin.feature_flag_toggle.enabled',      true,  100, NULL,       NULL,         ARRAY['admin'],         'Allow admins to toggle feature flags'),
('admin.panel_access.enabled',             true,  100, NULL,       NULL,         ARRAY['admin'],         'Enable admin panel access'),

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
('system.debug_logging.enabled',           false, 0,   NULL,       NULL,         ARRAY['admin'],         'Enable verbose debug logging')

ON CONFLICT (key) DO UPDATE
  SET rollout_pct  = EXCLUDED.rollout_pct,
      min_tier     = EXCLUDED.min_tier,
      regions      = EXCLUDED.regions,
      roles        = EXCLUDED.roles,
      description  = EXCLUDED.description,
      updated_at   = now();
-- NOTE: is_enabled is intentionally NOT updated on conflict — preserves
-- any admin-toggled state already in the DB from DOC 7 seed.