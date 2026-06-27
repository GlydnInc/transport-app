/**
 * src/lib/payments/koraPayService.ts
 * Step 18 / S9 — KoraPay integration
 * Scope: wallet funding (charge) + operator withdrawal (payout)
 * Auth: Bearer secret key on all server-side calls
 * Webhook: HMAC SHA-256 of req.body.data, header x-korapay-signature
 */

import crypto from 'crypto';

// ─── Feature Flags ────────────────────────────────────────────────────────────
const KORAPAY_CHARGE_ENABLED = process.env.KORAPAY_CHARGE_ENABLED === 'true';
const KORAPAY_PAYOUT_ENABLED = process.env.KORAPAY_PAYOUT_ENABLED === 'true';
const KORAPAY_WEBHOOK_ENABLED = process.env.KORAPAY_WEBHOOK_ENABLED === 'true';
const KORAPAY_AUDIT_LOG = process.env.KORAPAY_AUDIT_LOG === 'true';

// ─── Config ───────────────────────────────────────────────────────────────────
const KORA_BASE = 'https://api.korapay.com/merchant/api/v1';
const SECRET_KEY = process.env.KORAPAY_SECRET_KEY ?? '';
const CURRENCY = 'NGN';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface KoraCustomer {
  email: string;
  name: string;
}

/** Wallet funding — initialize charge (returns checkout_url) */
export interface InitChargeParams {
  /** Unique reference per transaction — caller must guarantee uniqueness */
  reference: string;
  /** Amount in kobo — converted to naira before sending to Kora */
  amount_kobo: bigint;
  narration: string;
  customer: KoraCustomer;
  /** Absolute URL Kora redirects to after payment */
  redirect_url: string;
  /** Arbitrary key/value stored against the transaction */
  metadata?: Record<string, string>;
}

export interface InitChargeResult {
  checkout_url: string;
  reference: string;
}

/** Charge status query */
export interface ChargeStatusResult {
  reference: string;
  status: 'pending' | 'processing' | 'successful' | 'failed';
  amount_kobo: bigint;
  paid_at: string | null;
}

/** Operator withdrawal (payout to bank account) */
export interface DisburseParams {
  /** Unique reference per payout */
  reference: string;
  /** Amount in kobo — converted to naira before sending to Kora */
  amount_kobo: bigint;
  narration: string;
  bank_code: string;
  account_number: string;
  customer: KoraCustomer;
}

export interface DisburseResult {
  reference: string;
  /** Kora-assigned trace ID for reconciliation */
  trace_id: string | null;
  status: 'processing' | 'success' | 'failed';
}

/** Payout verification */
export interface PayoutStatusResult {
  reference: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  amount_kobo: bigint;
  message: string | null;
}

/** Bank resolution */
export interface ResolveBankParams {
  bank_code: string;
  account_number: string;
}

export interface ResolveBankResult {
  account_name: string;
  account_number: string;
  bank_code: string;
  bank_name: string;
}

export interface BankListItem {
  name: string;
  slug: string;
  code: string;
  nibss_bank_code: string;
  country: string;
}

/** Webhook event types Glydn handles */
export type KoraWebhookEvent =
  | 'charge.success'
  | 'charge.failed'
  | 'disbursement.success'
  | 'disbursement.failed'
  | 'transaction.completed';

export interface KoraWebhookPayload {
  event: KoraWebhookEvent;
  data: Record<string, unknown>;
}

export interface KoraServiceError {
  code: 'DISABLED' | 'CONFIG' | 'API_ERROR' | 'INVALID_SIGNATURE' | 'NOT_FOUND';
  message: string;
  raw?: unknown;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function assertConfig(): void {
  if (!SECRET_KEY) throw { code: 'CONFIG', message: 'KORAPAY_SECRET_KEY not set' } as KoraServiceError;
}

/** Convert kobo (bigint) to naira (number) for Kora API */
function toNaira(kobo: bigint): number {
  return Number(kobo) / 100;
}

/** Convert naira (number) back to kobo (bigint) from Kora response */
function toKobo(naira: number): bigint {
  return BigInt(Math.round(naira * 100));
}

async function koraFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  assertConfig();

  const res = await fetch(`${KORA_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SECRET_KEY}`,
      ...(options.headers ?? {}),
    },
  });

  const json = (await res.json()) as { status: boolean; message?: string; data?: T };

  if (!res.ok || !json.status) {
    const err: KoraServiceError = {
      code: 'API_ERROR',
      message: json.message ?? `HTTP ${res.status}`,
      raw: json,
    };
    throw err;
  }

  return json.data as T;
}

function auditLog(action: string, payload: unknown): void {
  if (KORAPAY_AUDIT_LOG) {
    console.log(`[KoraPay][${action}]`, JSON.stringify(payload));
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Initialize a wallet top-up charge.
 * Returns checkout_url — caller redirects the Cruiser to this URL.
 */
export async function initializeCharge(
  params: InitChargeParams
): Promise<InitChargeResult> {
  if (!KORAPAY_CHARGE_ENABLED) {
    throw { code: 'DISABLED', message: 'KORAPAY_CHARGE_ENABLED is false' } as KoraServiceError;
  }

  auditLog('initializeCharge', { reference: params.reference, amount_kobo: params.amount_kobo.toString() });

  const body = {
    reference: params.reference,
    amount: toNaira(params.amount_kobo),
    currency: CURRENCY,
    narration: params.narration,
    customer: params.customer,
    redirect_url: params.redirect_url,
    metadata: params.metadata ?? {},
  };

  const data = await koraFetch<{ checkout_url: string; reference: string }>(
    '/charges/initialize',
    { method: 'POST', body: JSON.stringify(body) }
  );

  return {
    checkout_url: data.checkout_url,
    reference: data.reference,
  };
}

/**
 * Query charge status by reference.
 * Call this server-side on redirect_url callback — never trust client data.
 */
export async function getChargeStatus(
  reference: string
): Promise<ChargeStatusResult> {
  if (!KORAPAY_CHARGE_ENABLED) {
    throw { code: 'DISABLED', message: 'KORAPAY_CHARGE_ENABLED is false' } as KoraServiceError;
  }

  const data = await koraFetch<{
    reference: string;
    status: string;
    amount: number;
    paid_at?: string | null;
  }>(`/charges/${encodeURIComponent(reference)}`);

  return {
    reference: data.reference,
    status: data.status as ChargeStatusResult['status'],
    amount_kobo: toKobo(data.amount),
    paid_at: data.paid_at ?? null,
  };
}

/**
 * Disburse funds to an operator's bank account (withdrawal).
 * CRITICAL: Do NOT treat 5xx errors as failed — always call verifyPayout()
 * before updating wallet state on non-2xx responses.
 */
export async function disburseToOperator(
  params: DisburseParams
): Promise<DisburseResult> {
  if (!KORAPAY_PAYOUT_ENABLED) {
    throw { code: 'DISABLED', message: 'KORAPAY_PAYOUT_ENABLED is false' } as KoraServiceError;
  }

  auditLog('disburseToOperator', { reference: params.reference, amount_kobo: params.amount_kobo.toString() });

  const body = {
    reference: params.reference,
    destination: {
      type: 'bank_account',
      amount: toNaira(params.amount_kobo),
      currency: CURRENCY,
      narration: params.narration,
      bank_account: {
        bank: params.bank_code,
        account: params.account_number,
      },
      customer: params.customer,
    },
  };

  const data = await koraFetch<{
    reference: string;
    trace_id?: string | null;
    status: string;
  }>('/transactions/disburse', { method: 'POST', body: JSON.stringify(body) });

  return {
    reference: data.reference,
    trace_id: data.trace_id ?? null,
    status: data.status as DisburseResult['status'],
  };
}

/**
 * Verify payout status by reference.
 * Must be called after any 5xx on disburseToOperator() before treating as failed.
 */
export async function verifyPayout(
  reference: string
): Promise<PayoutStatusResult> {
  if (!KORAPAY_PAYOUT_ENABLED) {
    throw { code: 'DISABLED', message: 'KORAPAY_PAYOUT_ENABLED is false' } as KoraServiceError;
  }

  const data = await koraFetch<{
    reference: string;
    status: string;
    amount: number;
    message?: string | null;
  }>(`/transactions/disburse/verify/${encodeURIComponent(reference)}`);

  return {
    reference: data.reference,
    status: data.status as PayoutStatusResult['status'],
    amount_kobo: toKobo(data.amount),
    message: data.message ?? null,
  };
}

/**
 * Resolve a bank account before disbursement (recommended by Kora).
 */
export async function resolveBankAccount(
  params: ResolveBankParams
): Promise<ResolveBankResult> {
  const data = await koraFetch<ResolveBankResult>('/misc/banks/resolve', {
    method: 'POST',
    body: JSON.stringify({
      bank: params.bank_code,
      account: params.account_number,
    }),
  });

  return data;
}

/**
 * List all available Nigerian banks.
 */
export async function listBanks(): Promise<BankListItem[]> {
  const data = await koraFetch<BankListItem[]>('/misc/banks?countryCode=NG');
  return data;
}

/**
 * Verify an incoming KoraPay webhook.
 * Per Kora docs: HMAC SHA-256 of JSON.stringify(req.body.data) with secret key.
 * Uses timingSafeEqual to prevent timing attacks.
 *
 * @param rawDataObject - The `data` field from the parsed webhook body (object, not string)
 * @param signatureHeader - Value of the x-korapay-signature header
 * @returns true if signature is valid
 */
export function verifyWebhookSignature(
  rawDataObject: Record<string, unknown>,
  signatureHeader: string
): boolean {
  if (!KORAPAY_WEBHOOK_ENABLED) return false;
  if (!SECRET_KEY) return false;

  const computed = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(JSON.stringify(rawDataObject))
    .digest('hex');

  // timingSafeEqual requires same-length buffers
  const a = Buffer.from(computed, 'utf8');
  const b = Buffer.from(signatureHeader, 'utf8');

  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

/**
 * Parse and validate a raw webhook request body.
 * Returns typed payload or throws KoraServiceError with INVALID_SIGNATURE.
 *
 * Usage in API route:
 *   const body = await req.json();
 *   const payload = parseWebhook(body, req.headers.get('x-korapay-signature') ?? '');
 */
export function parseWebhook(
  body: { event?: string; data?: Record<string, unknown> },
  signatureHeader: string
): KoraWebhookPayload {
  if (!body.data) {
    throw { code: 'INVALID_SIGNATURE', message: 'Missing data field in webhook body' } as KoraServiceError;
  }

  if (!verifyWebhookSignature(body.data, signatureHeader)) {
    throw { code: 'INVALID_SIGNATURE', message: 'Webhook signature mismatch' } as KoraServiceError;
  }

  return {
    event: (body.event ?? '') as KoraWebhookEvent,
    data: body.data,
  };
}