// src/lib/notifications/whatsapp.ts
// Meta WhatsApp Business Cloud API — direct, no third-party

const GRAPH_URL = 'https://graph.facebook.com/v19.0';

interface WhatsAppTextPayload {
  to: string;        // E.164 format e.g. 2348012345678
  message: string;
}

interface WhatsAppResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Normalise Nigerian numbers to E.164
function normalisePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return '234' + digits.slice(1);
  }
  if (digits.startsWith('234')) return digits;
  return digits;
}

export async function sendWhatsApp(
  payload: WhatsAppTextPayload,
): Promise<WhatsAppResult> {
  const token         = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    return { success: false, error: 'WhatsApp env vars not configured.' };
  }

  const to = normalisePhone(payload.to);

  try {
    const res = await fetch(`${GRAPH_URL}/${phoneNumberId}/messages`, {
      method:  'POST',
      headers: {
        Authorization:  `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type:    'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: payload.message },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return {
        success: false,
        error: `Meta API ${res.status}: ${(body as any)?.error?.message ?? 'unknown'}`,
      };
    }

    const data = await res.json() as { messages?: { id: string }[] };
    return { success: true, messageId: data.messages?.[0]?.id };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'WhatsApp send timeout',
    };
  }
}