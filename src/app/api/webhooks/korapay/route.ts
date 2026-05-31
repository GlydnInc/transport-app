// src/app/api/webhooks/korapay/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyKoraWebhookSignature } from '@/lib/korapay/client';
import { updatePaymentStatus } from '@/lib/bookingService';
import type { KoraWebhookPayload } from '@/lib/korapay/types';
import { createClient } from '@supabase/supabase-js';

// Required for raw body access during signature verification
export const dynamic = 'force-dynamic';

// Service-role client: bypasses RLS safely strictly for webhook processing locks
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-korapay-signature');

    // ─── 1. Security Check: Cryptographic Handshake ──────────────────────────
    if (!verifyKoraWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as KoraWebhookPayload;
    const { event, data } = payload;

    const reference = data.reference;
    const bookingId = data.metadata?.booking_id;
    if (!bookingId || !reference) {
      return NextResponse.json({ error: 'Missing critical metadata tracking indices.' }, { status: 400 });
    }

    // ─── 2. Concurrency Check: Idempotency Lock Layer ──────────────────────
    const { data: existingEvent, error: checkErr } = await supabaseAdmin
      .from('webhook_events')
      .select('id')
      .eq('reference', reference)
      .eq('event_type', event)
      .maybeSingle();

    if (checkErr) {
      console.error('[webhook/korapay] Idempotency read trace error:', checkErr.message);
      return NextResponse.json({ error: 'Database pipeline tracking failure' }, { status: 500 });
    }

    if (existingEvent) {
      // Event already logged and settled previously — kill retry loops early
      return NextResponse.json({ received: true, status: 'already_processed' }, { status: 200 });
    }

    // Write lock allocation row immediately before domain mutation occurs
    const { error: lockErr } = await supabaseAdmin
      .from('webhook_events')
      .insert({
        reference,
        event_type: event,
        raw_payload: payload as any,
        processed_at: new Date().toISOString(),
      });

    if (lockErr) {
      if (lockErr.code === '23505') {
        return NextResponse.json({ received: true, status: 'concurrent_lock_match' }, { status: 200 });
      }
      console.error('[webhook/korapay] Lock log write faulted:', lockErr.message);
      return NextResponse.json({ error: 'Lock registry failure' }, { status: 500 });
    }

    // ─── 3. Domain Dispatch: Route To Target Operations ────────────────────
    
    // CASE A: Payment Settled Successfully
    if (event === 'charge.success') {
      const result = await (updatePaymentStatus as any)(bookingId, 'PAID', reference);
      if (!result.success) {
        throw new Error(`Domain update payment status PAID rejected: ${result.error}`);
      }
      
      // Look up target wallet info safely using the booking ledger parameters
      const { data: bookingData } = await supabaseAdmin
        .from('bookings')
        .select('passenger_id, total_fare_pence')
        .eq('id', bookingId)
        .maybeSingle();

      if (bookingData) {
        const amountNaira = (bookingData.total_fare_pence || data.amount || 0) / 100;
        
        // Locate user wallet row reference
        const { data: walletData } = await supabaseAdmin
          .from('wallets')
          .select('id')
          .eq('user_id', bookingData.passenger_id)
          .maybeSingle();

        if (walletData) {
          // Commit structural wallet transaction ledger event
          await supabaseAdmin.from('wallet_transactions').insert({
            wallet_id: walletData.id,
            user_id: bookingData.passenger_id,
            booking_id: bookingId,
            type: 'escrow_hold',
            amount: amountNaira,
            currency: 'NGN',
            status: 'completed',
            reference,
            description: `Escrow hold applied for booking token: ${bookingId}`,
            created_at: new Date().toISOString(),
          });

          // Run atomic calculation logic directly on database memory space
          await supabaseAdmin.rpc('increment_wallet_escrow_balance', {
            p_wallet_id: walletData.id,
            p_amount: amountNaira,
          });
        }
      }
    }

    // CASE B: Payment Failed at Gateway
    if (event === 'charge.failed') {
      const result = await updatePaymentStatus(bookingId, 'FAILED');
      if (!result.success) {
        throw new Error(`Domain update payment status FAILED rejected: ${result.error}`);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error('[webhook/korapay] Execution Exception Caught:', err);
    return NextResponse.json({ error: 'Internal pipeline error.' }, { status: 500 });
  }
}