-- =============================================================================
-- GLYDN Migration: B15 — webhook_events idempotency_key
-- File: supabase/migrations/20260615000001_b15_webhook_idempotency.sql
-- Session: 8
-- Purpose: Add idempotency_key (UNIQUE) to webhook_events so the Korapay
--          webhook handler can perform a fast, race-safe duplicate check.
-- Safe:    Column is nullable on creation; existing rows (0) are unaffected.
--          UNIQUE index is created CONCURRENTLY to avoid table lock in prod.
-- =============================================================================

-- Step 1: Add the column (nullable so existing rows pass without a default)
ALTER TABLE public.webhook_events
  ADD COLUMN IF NOT EXISTS idempotency_key text;

-- Step 2: Add a UNIQUE constraint (partial index — only non-null values enforced)
--         This allows legacy rows that pre-date idempotency without NULL collisions.
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS
  uidx_webhook_events_idempotency_key
  ON public.webhook_events (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- =============================================================================
-- POST-MIGRATION ACTION (manual / code):
--   Uncomment `idempotency_key` in WebhookEventRow inside src/types/supabase.ts
-- =============================================================================