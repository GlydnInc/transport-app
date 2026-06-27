/**
 * src/app/api/webhooks/korapay/route.ts
 * Step 19 / U1 — KoraPay webhook handler
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseWebhook, KoraWebhookPayload } from '@/lib/payments/koraPayService';

const WEBHOOK_ENABLED      = process.env.KORAPAY_WEBHOOK_ENABLED === 'true';
const ENABLE_WALLET_CREDIT = process.env.ENABLE_WALLET_CREDITS   === 'true';
const ENABLE_AUDIT_LOG     = process.env.ENABLE_AUDIT_LOG         === 'true';

function ok(): NextResponse {
  return NextResponse.json({ received: true }, { status: 200 });
}

function err(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!WEBHOOK_ENABLED) return ok();

  let body: { event?: string; data?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return err('Invalid JSON body');
  }

  const signature = req.headers.get('x-korapay-signature') ?? '';

  let payload: KoraWebhookPayload;
  try {
    payload = parseWebhook(body, signature);
  } catch (e: unknown) {
    const koraErr = e as { code: string; message: string };
    if (koraErr?.code === 'INVALID_SIGNATURE') {
      console.warn('[webhook/korapay] invalid signature');
      return ok();
    }
    return err('Webhook parse error');
  }

  const supabase = createClient();
  const reference = String(payload.data.reference ?? '');
  const eventKey  = `${payload.event}:${reference}`;

  // OD9: idempotency_key column may not exist — wrapped in try/catch
  try {
    const { data: existing } = await (supabase as any)
      .from('webhook_events')
      .select('id, processed_at')
      .eq('idempotency_key', eventKey)
      .maybeSingle();

    if (existing?.processed_at) return ok();

    await (supabase as any).from('webhook_events').upsert(
      {
        reference,
        event_type:      payload.event,
        raw_payload:     payload.data,
        idempotency_key: eventKey,
        processed_at:    null,
      },
      { onConflict: 'idempotency_key' }
    );
  } catch (dedupErr: unknown) {
    console.warn('[webhook/korapay] dedup unavailable (OD9):', (dedupErr as Error).message);
  }

  try {
    switch (payload.event) {
      case 'charge.success':
        await handleChargeSuccess(payload.data, supabase);
        break;
      case 'disbursement.failed':
        await handleDisbursementFailed(payload.data, supabase);
        break;
      default:
        console.info('[webhook/korapay] unhandled event:', payload.event);
    }

    try {
      await (supabase as any)
        .from('webhook_events')
        .update({ processed_at: new Date().toISOString() })
        .eq('idempotency_key', eventKey);
    } catch { /* OD9 — non-fatal */ }

  } catch (dispatchErr: unknown) {
    const message = (dispatchErr as Error).message ?? 'dispatch error';
    console.error('[webhook/korapay] dispatch failed:', message);

    try {
      await (supabase as any)
        .from('webhook_events')
        .update({ processing_error: message })
        .eq('idempotency_key', eventKey);
    } catch { /* OD9 — non-fatal */ }

    return ok();
  }

  return ok();
}

async function handleChargeSuccess(
  data: Record<string, unknown>,
  supabase: ReturnType<typeof createClient>
): Promise<void> {
  if (!ENABLE_WALLET_CREDIT) return;

  const reference    = String(data.reference ?? '');
  const amount_naira = Number(data.amount ?? 0);
  // Math.round — safe for supabase-js bigint RPC params (no BigInt serialisation issues)
  const amount_kobo  = Math.round(amount_naira * 100);

  const metadata = (data.metadata ?? {}) as Record<string, unknown>;
  const user_id  = String(metadata.user_id ?? '');

  if (!user_id) {
    throw new Error(`charge.success missing metadata.user_id [ref=${reference}]`);
  }

  const { error } = await (supabase as any).rpc('increment_wallet', {
    p_user_id:     user_id,
    p_amount_kobo: amount_kobo,
  });

  if (error) throw new Error(`WALLET_CREDIT_FAILED: ${error.message} [ref=${reference}]`);

  if (ENABLE_AUDIT_LOG) {
    await (supabase as any).from('audit_log').insert({
      entity_type:   'wallet',
      entity_id:     user_id,
      action:        'wallet_topped_up',
      actor_user_id: user_id,
      actor_role:    'cruiser',
      metadata:      { reference, amount_kobo, source: 'korapay_webhook' },
    });
  }
}

async function handleDisbursementFailed(
  data: Record<string, unknown>,
  supabase: ReturnType<typeof createClient>
): Promise<void> {
  const reference    = String(data.reference ?? '');
  const metadata     = (data.metadata ?? {}) as Record<string, unknown>;
  const operator_id  = String(metadata.operator_id ?? '');

  if (!operator_id) {
    throw new Error(`disbursement.failed missing metadata.operator_id [ref=${reference}]`);
  }

  const amount_naira = Number(data.amount ?? 0);
  const fee_naira    = Number(data.fee    ?? 0);
  // Math.round — safe for supabase-js bigint RPC params
  const total_kobo   = Math.round((amount_naira + fee_naira) * 100);

  const { error } = await (supabase as any).rpc('reverse_operator_withdrawal_debit', {
    p_reference:           reference,
    p_operator_id:         operator_id,
    p_total_returned_kobo: total_kobo,
  });

  if (error) throw new Error(`WITHDRAWAL_REVERSAL_FAILED: ${error.message} [ref=${reference}]`);

  if (ENABLE_AUDIT_LOG) {
    await (supabase as any).from('audit_log').insert({
      entity_type:   'wallet',
      entity_id:     operator_id,
      action:        'withdrawal_reversed',
      actor_user_id: operator_id,
      actor_role:    'operator',
      metadata:      { reference, total_kobo, source: 'korapay_webhook' },
    });
  }
}