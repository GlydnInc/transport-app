-- supabase/migrations/004_module4_panic_extensions.sql
-- GLYDN MODULE 4 — Idempotent Row Level Security & Telemetry Core Extensions

-- 1. Construct target relational logging table safely
CREATE TABLE IF NOT EXISTS public.notification_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  panic_id UUID NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('sms', 'email')),
  recipient TEXT NOT NULL,
  success BOOLEAN NOT NULL,
  error_msg TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS layers explicitly
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;

-- 2. Idempotent PL/pgSQL Guard Blocks preventing CI/CD deployment failures
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'notification_log' AND policyname = 'notification_log_admin_all'
  ) THEN
    -- == HIGHLIGHTED UPDATE: Idempotent transaction policy creation ==
    CREATE POLICY "notification_log_admin_all" ON public.notification_log
    FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- 3. == HIGHLIGHTED UPDATE: Secured SECURITY DEFINER Execution Pattern ==
CREATE OR REPLACE FUNCTION public.append_contact_notified(
  p_session_id UUID,
  p_contact_id UUID
)
RETURNS VOID 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public -- 👈 CRITICAL FIX: Mitigates malicious local search_path manipulation overrides
AS $$
  UPDATE public.panic_sessions
  SET contacts_notified = array_append(contacts_notified, p_contact_id)
  WHERE id = p_session_id
    AND NOT (p_contact_id = ANY(contacts_notified));
$$;

-- 4. == HIGHLIGHTED UPDATE: Optimized Location History Query Policy ==
-- Replaces old string casting (ps.id::TEXT) which invalidated standard B-Tree indexes under production volumes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'location_history' AND policyname = 'location_history_panic_observer'
  ) THEN
    CREATE POLICY "location_history_panic_observer" ON public.location_history
    FOR SELECT TO authenticated
    USING (
      EXISTS (
        SELECT 1
        FROM public.panic_sessions ps
        JOIN public.emergency_contacts ec ON ec.user_id = ps.user_id
        -- 👈 CRITICAL FIX: Cast session variable to raw UUID directly to ensure native index usage matches
        WHERE ps.id = NULLIF(current_setting('app.panic_session_id', true), '')::UUID 
          AND ps.status = 'active'
          AND ec.id = ANY(ps.contacts_notified)
      )
    );
  END IF;
END $$;