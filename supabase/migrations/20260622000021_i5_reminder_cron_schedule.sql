-- Step 26/I5 — cron registration
-- Run in Supabase SQL editor. Requires pg_cron + pg_net extensions enabled
-- (Dashboard -> Database -> Extensions).
-- Replace <PROJECT_REF> and <CRON_SECRET_VALUE> before running.

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

SELECT cron.schedule(
  'glydn-reminder-sweep',
  '*/15 * * * *', -- every 15 minutes
  $$
  SELECT net.http_post(
    url := 'https://mwrmthwuasumgsrkfvoo.supabase.co/functions/v1/reminder-sweep',
    headers := jsonb_build_object(
      'Authorization', 'Bearer 07754964c2de0dfdea23a5afc29ff52dd425ca9a9becb363',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);