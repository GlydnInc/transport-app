import crypto from 'crypto';
import type {
  KoraPayChargeRequest,
  KoraPayChargeResponse,
} from '@/lib/korapay/types';

const KORAPAY_BASE_URL = 'https://api.korapay.com/merchant/api/v1';

function getSecretKey(): string {
  const key = process.env.KORAPAY_SECRET_KEY;
  if (!key) throw new Error('KORAPAY_SECRET_KEY is not set.');
  return key;
}

export function generateReference(bookingId: string): string {
  const timestamp = Date.now();
  return `GLYDN-${bookingId.slice(0, 8).toUpperCase()}-${timestamp}`;
}

// ─── Initiate Checkout ────────────────────────────────────────────────────────

export async function initiateKoraCharge(
  payload: KoraPayChargeRequest
): Promise<KoraPayChargeResponse> {
  const res = await fetch(`${KORAPAY_BASE_URL}/charges/initialize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getSecretKey()}`,
    },
    body: JSON.stringify({
      ...payload,
      // Korapay expects amount in the major unit (Naira), not kobo
      amount: payload.amount / 100,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`KoraPay charge initiation failed: ${error}`);
  }

  return res.json() as Promise<KoraPayChargeResponse>;
}

// ─── HMAC Webhook Signature Verification ─────────────────────────────────────

export function verifyKoraWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  if (!signatureHeader) return false;

  const hmac = crypto
    .createHmac('sha256', getSecretKey())
    .update(rawBody)
    .digest('hex');

  // Constant-time comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(hmac, 'hex'),
      Buffer.from(signatureHeader, 'hex')
    );
  } catch {
    return false;
  }
}
