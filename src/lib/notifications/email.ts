// src/lib/notifications/email.ts
// Resend (primary transactional) + Brevo (secondary/bulk)
// Resend is tried first. On failure, Brevo is the automatic fallback.

interface EmailPayload {
  to:       string;
  subject:  string;
  html:     string;
  from?:    string;
}

interface EmailResult {
  success:    boolean;
  provider:   'resend' | 'brevo' | 'none';
  messageId?: string;
  error?:     string;
}

async function sendViaResend(payload: EmailPayload): Promise<EmailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { success: false, provider: 'none', error: 'RESEND_API_KEY not set.' };

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method:  'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from:    payload.from ?? process.env.RESEND_FROM_EMAIL ?? 'noreply@glydn.live',
        to:      [payload.to],
        subject: payload.subject,
        html:    payload.html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      return { success: false, provider: 'resend', error: `Resend ${res.status}: ${(b as any)?.message ?? ''}` };
    }

    const data = await res.json() as { id?: string };
    return { success: true, provider: 'resend', messageId: data.id };
  } catch (err) {
    return { success: false, provider: 'resend', error: err instanceof Error ? err.message : 'Resend timeout' };
  }
}

async function sendViaBrevo(payload: EmailPayload): Promise<EmailResult> {
  const key = process.env.BREVO_API_KEY;
  if (!key) return { success: false, provider: 'none', error: 'BREVO_API_KEY not set.' };

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method:  'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender:      { name: process.env.BREVO_FROM_NAME ?? 'GLYDN', email: process.env.BREVO_FROM_EMAIL ?? 'noreply@glydn.live' },
        to:          [{ email: payload.to }],
        subject:     payload.subject,
        htmlContent: payload.html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      return { success: false, provider: 'brevo', error: `Brevo ${res.status}: ${(b as any)?.message ?? ''}` };
    }

    const data = await res.json() as { messageId?: string };
    return { success: true, provider: 'brevo', messageId: data.messageId };
  } catch (err) {
    return { success: false, provider: 'brevo', error: err instanceof Error ? err.message : 'Brevo timeout' };
  }
}

// Primary: Resend. Automatic fallback: Brevo.
export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  const primary = await sendViaResend(payload);
  if (primary.success) return primary;
  // Resend failed — fall through to Brevo
  const fallback = await sendViaBrevo(payload);
  return fallback;
}