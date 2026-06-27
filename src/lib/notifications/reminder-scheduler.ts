// src/lib/notifications/reminder-scheduler.ts
import { createClient } from '@supabase/supabase-js';
import { sendSms } from '@/lib/sms/sms-service';
import { sendReminderEmail } from '@/lib/email/resend-client';

const REMINDERS_ENABLED = process.env.REMINDERS_ENABLED !== 'false';
const REMINDER_WINDOWS_HOURS = [24, 2] as const;
type ReminderWindowHours = typeof REMINDER_WINDOWS_HOURS[number];

function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
}

interface BookingRow {
  id: string;
  cruiser_id: string;
  scheduled_departure_at: string;
  status: string;
  reminder_24h_sent: boolean;
  reminder_2h_sent: boolean;
  origin_label: string;
  destination_label: string;
}

interface ReminderRunResult {
  window_hours: ReminderWindowHours;
  candidates_found: number;
  emails_sent: number;
  sms_attempted: number;
  errors: string[];
}

function reminderColumn(hours: ReminderWindowHours): 'reminder_24h_sent' | 'reminder_2h_sent' {
  return hours === 24 ? 'reminder_24h_sent' : 'reminder_2h_sent';
}

async function fetchCandidates(
  supabase: ReturnType<typeof createServiceRoleClient>,
  hours: ReminderWindowHours
): Promise<BookingRow[]> {
  const now = Date.now();
  const windowMs = hours * 60 * 60 * 1000;
  const toleranceMs = 30 * 60 * 1000;
  const lowerBound = new Date(now + windowMs - toleranceMs).toISOString();
  const upperBound = new Date(now + windowMs + toleranceMs).toISOString();
  const sentColumn = reminderColumn(hours);

  const { data, error } = await (supabase as any)
    .from('bookings')
    .select('id, cruiser_id, scheduled_departure_at, status, reminder_24h_sent, reminder_2h_sent, origin_label, destination_label')
    .eq('status', 'CONFIRMED')
    .eq(sentColumn, false)
    .gte('scheduled_departure_at', lowerBound)
    .lte('scheduled_departure_at', upperBound);

  if (error) throw new Error(`fetchCandidates(${hours}h) failed: ${error.message}`);
  return (data ?? []) as BookingRow[];
}

async function resolveContact(
  supabase: ReturnType<typeof createServiceRoleClient>,
  cruiser_id: string
): Promise<{ email: string | null; phone: string | null }> {
  const { data: userRes, error: userErr } = await supabase.auth.admin.getUserById(cruiser_id);
  const email = userErr ? null : userRes?.user?.email ?? null;

  const { data: profile, error: profileErr } = await (supabase as any)
    .from('profiles')
    .select('phone_number')
    .eq('id', cruiser_id)
    .single();

  const phone = profileErr ? null : profile?.phone_number ?? null;
  return { email, phone };
}

async function dispatchReminder(
  supabase: ReturnType<typeof createServiceRoleClient>,
  booking: BookingRow,
  hours: ReminderWindowHours
): Promise<{ emailed: boolean; smsAttempted: boolean; error?: string }> {
  const sentColumn = reminderColumn(hours);
  const { email, phone } = await resolveContact(supabase, booking.cruiser_id);

  let emailed = false;
  let smsAttempted = false;
  let lastError: string | undefined;

  if (email) {
    try {
      await sendReminderEmail({
        to: email,
        booking_id: booking.id,
        departure_at: booking.scheduled_departure_at,
        boarding_point: booking.origin_label,
        destination: booking.destination_label,
        hours_until_departure: hours,
      });
      emailed = true;
    } catch (e) {
      lastError = e instanceof Error ? e.message : 'email send failed';
    }
  }

  if (phone) {
    smsAttempted = true;
    const smsResult = await sendSms({
      to: phone,
      message: `GLYDN: Your cruise to ${booking.destination_label} departs in ${hours}h from ${booking.origin_label}.`,
      reference: booking.id,
    });
    if (!smsResult.success && smsResult.provider !== 'NONE') {
      lastError = smsResult.error ?? lastError;
    }
  }

  if (emailed || smsAttempted) {
    const { error: updateErr } = await (supabase as any)
      .from('bookings')
      .update({ [sentColumn]: true })
      .eq('id', booking.id);
    if (updateErr) lastError = updateErr.message;
  }

  return { emailed, smsAttempted, error: lastError };
}

export async function runReminderSweep(): Promise<ReminderRunResult[]> {
  if (!REMINDERS_ENABLED) {
    return REMINDER_WINDOWS_HOURS.map((hours) => ({
      window_hours: hours, candidates_found: 0, emails_sent: 0, sms_attempted: 0,
      errors: ['REMINDERS_ENABLED=false'],
    }));
  }

  const supabase = createServiceRoleClient();
  const results: ReminderRunResult[] = [];

  for (const hours of REMINDER_WINDOWS_HOURS) {
    const errors: string[] = [];
    let emailsSent = 0;
    let smsAttempted = 0;
    let candidates: BookingRow[] = [];

    try {
      candidates = await fetchCandidates(supabase, hours);
    } catch (e) {
      errors.push(e instanceof Error ? e.message : 'fetch failed');
      results.push({ window_hours: hours, candidates_found: 0, emails_sent: 0, sms_attempted: 0, errors });
      continue;
    }

    for (const booking of candidates) {
      const outcome = await dispatchReminder(supabase, booking, hours);
      if (outcome.emailed) emailsSent += 1;
      if (outcome.smsAttempted) smsAttempted += 1;
      if (outcome.error) errors.push(`booking ${booking.id}: ${outcome.error}`);
    }

    results.push({ window_hours: hours, candidates_found: candidates.length, emails_sent: emailsSent, sms_attempted: smsAttempted, errors });
  }

  return results;
}