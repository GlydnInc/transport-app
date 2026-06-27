// supabase/functions/reminder-sweep/index.ts
// Step 26/I5
// Invoked by Supabase scheduled cron (pg_cron -> pg_net HTTP call).
// Secrets required (set via `supabase secrets set`, NOT inherited from
// Next.js .env.local): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// RESEND_API_KEY, RESEND_FROM_EMAIL, CRON_SECRET

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const REMINDER_WINDOWS_HOURS = [24, 2] as const;
type ReminderWindowHours = typeof REMINDER_WINDOWS_HOURS[number];

interface BookingRow {
  id: string;
  passenger_id: string;
  scheduled_departure_at: string;
  origin_label: string;
  destination_label: string;
}

// NOTE: cannot use SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY as secret
// names — Supabase CLI reserves the SUPABASE_ prefix and silently
// refuses to set secrets with it. Using non-reserved names instead.
const SUPABASE_URL = Deno.env.get('PROJECT_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('PROJECT_SERVICE_ROLE_KEY')!;
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!;
const RESEND_FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL') ?? 'noreply@glydn.live';
const CRON_SECRET = Deno.env.get('CRON_SECRET')!;

function reminderColumn(hours: ReminderWindowHours): 'reminder_24h_sent' | 'reminder_2h_sent' {
  return hours === 24 ? 'reminder_24h_sent' : 'reminder_2h_sent';
}

async function sendReminderEmail(
  to: string,
  booking: BookingRow,
  hours: ReminderWindowHours
): Promise<void> {
  const departure = new Date(booking.scheduled_departure_at);
  const formattedDeparture = departure.toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to,
      subject: `GLYDN: Your cruise departs in ${hours}h`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
          <h2 style="color:#0B1220;">Upcoming Cruise Reminder</h2>
          <p>Your booking departs in <strong>${hours} hours</strong>.</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr><td style="padding:6px 0;color:#555;">Boarding Point</td><td style="padding:6px 0;font-weight:600;">${booking.origin_label}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Destination</td><td style="padding:6px 0;font-weight:600;">${booking.destination_label}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Departure</td><td style="padding:6px 0;font-weight:600;">${formattedDeparture}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Booking ID</td><td style="padding:6px 0;font-family:monospace;">${booking.id}</td></tr>
          </table>
          <p style="color:#777;font-size:12px;">GLYDN — Pre-booked ground transport.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend API error (${res.status}): ${await res.text()}`);
  }
}

Deno.serve(async (req: Request) => {
  const authHeader = req.headers.get('Authorization');
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return new Response(JSON.stringify({ error: 'UNAUTHORIZED' }), { status: 401 });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const summary: Record<string, unknown>[] = [];

  for (const hours of REMINDER_WINDOWS_HOURS) {
    const errors: string[] = [];
    let emailsSent = 0;
    let smsAttempted = 0;

    const now = Date.now();
    const windowMs = hours * 60 * 60 * 1000;
    const toleranceMs = 30 * 60 * 1000;
    const lowerBound = new Date(now + windowMs - toleranceMs).toISOString();
    const upperBound = new Date(now + windowMs + toleranceMs).toISOString();
    const sentColumn = reminderColumn(hours);

    const { data: candidates, error: fetchErr } = await supabase
      .from('bookings')
      .select('id, passenger_id, scheduled_departure_at, origin_label, destination_label')
      .eq('status', 'CONFIRMED')
      .eq(sentColumn, false)
      .gte('scheduled_departure_at', lowerBound)
      .lte('scheduled_departure_at', upperBound);

    if (fetchErr) {
      summary.push({ window_hours: hours, error: fetchErr.message });
      continue;
    }

    for (const booking of (candidates ?? []) as BookingRow[]) {
      let emailed = false;

      const { data: userRes, error: userErr } = await supabase.auth.admin.getUserById(
        booking.passenger_id
      );
      const email = userErr ? null : userRes?.user?.email ?? null;

      if (email) {
        try {
          await sendReminderEmail(email, booking, hours);
          emailed = true;
          emailsSent += 1;
        } catch (e) {
          errors.push(`booking ${booking.id}: ${e instanceof Error ? e.message : 'email failed'}`);
        }
      }

      // SMS_ENABLED is false at present (no provider wired) — skipping
      // SMS dispatch here. Re-add fetch-based call when a provider
      // is chosen; sms-service.ts logic is not portable into Deno
      // without duplicating it here, so do not import it.

      if (emailed) {
        const { error: updateErr } = await supabase
          .from('bookings')
          .update({ [sentColumn]: true })
          .eq('id', booking.id);
        if (updateErr) {
          errors.push(`booking ${booking.id} update: ${updateErr.message}`);
        }
      }
    }

    summary.push({
      window_hours: hours,
      candidates_found: (candidates ?? []).length,
      emails_sent: emailsSent,
      sms_attempted: smsAttempted,
      errors,
    });
  }

  return new Response(JSON.stringify({ success: true, summary }), {
    headers: { 'Content-Type': 'application/json' },
  });
});