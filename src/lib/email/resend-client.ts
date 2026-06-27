// src/lib/email/resend-client.ts
// Step 25a — Resend = primary transactional provider (confirmed via .env.local)
// NOT AWS SES — canon doc tech-stack entry is stale for email.

interface SendReminderEmailInput {
  to: string;
  booking_id: string;
  departure_at: string; // ISO timestamp
  boarding_point: string;
  destination: string;
  hours_until_departure: number;
  ics_attachment?: { filename: string; content: string };
}

interface ResendApiResponse {
  id: string;
}

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'noreply@glydn.live';

export async function sendReminderEmail(input: SendReminderEmailInput): Promise<{ id: string }> {
  if (!RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY not set');
  }

  const departure = new Date(input.departure_at);
  const formattedDeparture = departure.toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  });

  const subject = `GLYDN: Your cruise departs in ${input.hours_until_departure}h`;
  const html = `
    <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
      <h2 style="color:#0B1220;">Upcoming Cruise Reminder</h2>
      <p>Your booking departs in <strong>${input.hours_until_departure} hours</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:6px 0;color:#555;">Boarding Point</td><td style="padding:6px 0;font-weight:600;">${input.boarding_point}</td></tr>
        <tr><td style="padding:6px 0;color:#555;">Destination</td><td style="padding:6px 0;font-weight:600;">${input.destination}</td></tr>
        <tr><td style="padding:6px 0;color:#555;">Departure</td><td style="padding:6px 0;font-weight:600;">${formattedDeparture}</td></tr>
        <tr><td style="padding:6px 0;color:#555;">Booking ID</td><td style="padding:6px 0;font-family:monospace;">${input.booking_id}</td></tr>
      </table>
      <p style="color:#777;font-size:12px;">GLYDN — Pre-booked ground transport.</p>
    </div>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: input.to,
      subject,
      html,
      // Resend expects base64-encoded attachment content
      ...(input.ics_attachment && {
        attachments: [
          {
            filename: input.ics_attachment.filename,
            content: Buffer.from(input.ics_attachment.content).toString('base64'),
          },
        ],
      }),
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Resend API error (${res.status}): ${detail}`);
  }

  const data: ResendApiResponse = await res.json();
  return { id: data.id };
}

interface SendBookingConfirmationInput {
  to: string;
  booking_id: string;
  boarding_point: string;
  destination: string;
  departure_at: string;
  ics_attachment: { filename: string; content: string };
}

// Fires once on booking confirmation — distinct from sendReminderEmail
// (24h/2h pre-departure timer). Always carries the .ics attachment so
// the Cruiser can add to their calendar on any device immediately.
export async function sendBookingConfirmationEmail(
  input: SendBookingConfirmationInput
): Promise<{ id: string }> {
  if (!RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY not set');
  }

  const departure = new Date(input.departure_at);
  const formattedDeparture = departure.toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  });

  const html = `
    <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
      <h2 style="color:#0B1220;">Booking Confirmed</h2>
      <p>Your GLYDN cruise is confirmed. Add it to your calendar using the attached file.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:6px 0;color:#555;">Boarding Point</td><td style="padding:6px 0;font-weight:600;">${input.boarding_point}</td></tr>
        <tr><td style="padding:6px 0;color:#555;">Destination</td><td style="padding:6px 0;font-weight:600;">${input.destination}</td></tr>
        <tr><td style="padding:6px 0;color:#555;">Departure</td><td style="padding:6px 0;font-weight:600;">${formattedDeparture}</td></tr>
        <tr><td style="padding:6px 0;color:#555;">Booking ID</td><td style="padding:6px 0;font-family:monospace;">${input.booking_id}</td></tr>
      </table>
      <p style="color:#777;font-size:12px;">GLYDN — Pre-booked ground transport.</p>
    </div>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: input.to,
      subject: 'GLYDN: Booking Confirmed',
      html,
      attachments: [
        {
          filename: input.ics_attachment.filename,
          content: Buffer.from(input.ics_attachment.content).toString('base64'),
        },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Resend API error (${res.status}): ${detail}`);
  }

  const data: ResendApiResponse = await res.json();
  return { id: data.id };
}