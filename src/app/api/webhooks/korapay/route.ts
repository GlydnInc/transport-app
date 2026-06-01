// src/app/api/webhooks/korapay/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient }              from '@/lib/supabase/server';
import crypto                        from 'crypto';

const KORAPAY_SECRET = process.env.KORAPAY_SECRET_KEY ?? '';

function verifyHmac(rawBody: string, signature: string): boolean {
  const expected = crypto
    .createHmac('sha256', KORAPAY_SECRET)
    .update(rawBody)
    .digest('hex');
  // Constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(expected, 'hex'),
    Buffer.from(signature.replace('sha256=', ''), 'hex'),
  );
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const rawBody  = await req.text();
  const sig      = req.headers.get('x-korapay-signature') ?? '';

  if (!sig || !verifyHmac(rawBody, sig)) {
    return NextResponse.json({ error: 'INVALID_SIGNATURE' }, { status: 401 });
  }

  let payload: { event: string; data: Record<string, any> };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'MALFORMED_PAYLOAD' }, { status: 400 });
  }

  const supabase = await createClient();
  const { event, data } = payload;

  try {
    if (event === 'charge.success') {
      await handleChargeSuccess(supabase, data);
    } else if (event === 'transfer.failed') {
      await handleTransferFailed(supabase, data);
    }
    // All other events acknowledged but not processed
    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error('[korapay-webhook]', err?.message);
    return NextResponse.json({ error: 'PROCESSING_ERROR' }, { status: 500 });
  }
}

// ─── charge.success ──────────────────────────────────────────────────────────

async function handleChargeSuccess(
  supabase: Awaited<ReturnType<typeof createClient>>,
  data: Record<string, any>,
): Promise<void> {
  const reference: string  = data.reference;
  const amountNaira: number = data.amount;
  const amountKobo          = Math.round(amountNaira * 100);
  const meta: Record<string, any> = data.metadata ?? {};

  // 1. Locate the pending CREDIT transaction by reference
  const { data: txRow, error: txErr } = await (supabase as any)
    .from('transactions')
    .select('id, user_id, booking_id, status')
    .eq('reference', reference)
    .single();

  if (txErr || !txRow) {
    // Idempotency: already processed or unknown reference
    throw new Error(`TX_NOT_FOUND: ${reference}`);
  }

  if (txRow.status === 'PAID') return; // Already processed — idempotent

  // 2. Credit the wallet balance atomically
  const { error: walletErr } = await (supabase as any).rpc('credit_rider_wallet', {
    p_user_id:     txRow.user_id,
    p_amount_kobo: amountKobo,
    p_reference:   reference,
  });

  if (walletErr) throw new Error(`WALLET_CREDIT_FAILED: ${walletErr.message}`);

  // 3. Mark transaction as PAID
  await (supabase as any)
    .from('transactions')
    .update({ status: 'PAID', updated_at: new Date().toISOString() })
    .eq('reference', reference);

  // 4. If this charge was for a booking installment, update booking payment_status
  const bookingId: string | null = meta.booking_id ?? txRow.booking_id ?? null;
  if (bookingId) {
    await reconcileBookingPayment(supabase, bookingId, txRow.user_id);
  }
}

// ─── Booking payment reconciliation ─────────────────────────────────────────

async function reconcileBookingPayment(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bookingId: string,
  userId: string,
): Promise<void> {
  const { data: booking, error: bErr } = await (supabase as any)
    .from('bookings')
    .select('id, gross_escrow_kobo, payment_status')
    .eq('id', bookingId)
    .single();

  if (bErr || !booking) return;

  // Sum all PAID CREDIT transactions for this booking
  const { data: paidTxs } = await (supabase as any)
    .from('transactions')
    .select('amount_kobo')
    .eq('booking_id', bookingId)
    .eq('user_id', userId)
    .eq('status', 'PAID')
    .eq('type', 'CREDIT');

  const totalPaidKobo: number = (paidTxs ?? []).reduce(
    (sum: number, t: { amount_kobo: number }) => sum + t.amount_kobo,
    0,
  );

  // Derive new payment_status based on coverage against gross_escrow_kobo
  const required: number = booking.gross_escrow_kobo;
  let newPaymentStatus: string;

  if (totalPaidKobo >= required) {
    newPaymentStatus = 'PAID';
  } else if (totalPaidKobo >= Math.round(required * 0.25)) {
    // ≥25% installment threshold met
    newPaymentStatus = 'PARTIAL';
  } else {
    newPaymentStatus = 'PROCESSING';
  }

  if (newPaymentStatus !== booking.payment_status) {
    await (supabase as any)
      .from('bookings')
      .update({ payment_status: newPaymentStatus, updated_at: new Date().toISOString() })
      .eq('id', bookingId);
  }
}

// ─── transfer.failed ─────────────────────────────────────────────────────────

async function handleTransferFailed(
  supabase: Awaited<ReturnType<typeof createClient>>,
  data: Record<string, any>,
): Promise<void> {
  const reference: string     = data.reference;
  const amountNaira: number   = data.amount ?? 0;
  const feeNaira: number      = data.fee ?? 0;
  const totalReturnKobo       = Math.round((amountNaira + feeNaira) * 100);
  const driverId: string | null = data.metadata?.driver_id ?? null;

  if (!driverId) return; // Not a driver withdrawal — skip

  // Reverse the debit lock via existing RPC
  const { error } = await (supabase as any).rpc('reverse_driver_withdrawal_debit', {
    p_reference:             reference,
    p_driver_id:             driverId,
    p_total_returned_kobo:   totalReturnKobo,
  });

  if (error) throw new Error(`REVERSAL_FAILED: ${error.message}`);
}