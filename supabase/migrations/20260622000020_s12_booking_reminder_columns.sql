-- Step 25-MIGRATION / S12
-- bookings.reminder_24h_sent / reminder_2h_sent confirmed absent via
-- information_schema.columns audit. Adding now.

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS reminder_24h_sent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS reminder_2h_sent boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_bookings_reminder_sweep
  ON bookings (status, scheduled_departure_at)
  WHERE status = 'CONFIRMED';