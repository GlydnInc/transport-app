// src/app/api/bookings/cancel/route.ts
// Step 23 / A7
// Flag: BOOKING_CANCEL_ENABLED

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  getCancellationPolicy,
  type CancellationPolicyInput,
} from '@/lib/bookings/cancellation-policy';

const BOOKING_CANCEL_ENABLED = process.env.BOOKING_CANCEL_ENABLED !== 'false';

export async function POST(req: NextRequest) {
  if (!BOOKING_CANCEL_ENABLED) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  let body: { booking_id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_BODY' }, { status: 400 });
  }

  const { booking_id } = body;
  if (!booking_id) {
    return NextResponse.json({ error: 'booking_id required' }, { status: 400 });
  }

  const { data: booking, error: bookingErr } = await (supabase as any)
    .from('bookings')
    .select(
      'id, status, cruiser_id, gross_escrow_kobo, negotiated_fare_kobo, scheduled_departure_at'
    )
    .eq('id', booking_id)
    .eq('cruiser_id', user.id)
    .single();

  if (bookingErr || !booking) {
    return NextResponse.json({ error: 'BOOKING_NOT_FOUND' }, { status: 404 });
  }

  if (!['CONFIRMED', 'PENDING'].includes(booking.status)) {
    return NextResponse.json(
      { error: 'BOOKING_NOT_CANCELLABLE', current_status: booking.status },
      { status: 409 }
    );
  }

  const policyInput: CancellationPolicyInput = { booking_id, cancelled_by: user.id };
  const policy = await getCancellationPolicy(policyInput);

  // policy.refund_amount / cancellation_fee are ₦ naira (float).
  const total_held_kobo: number = booking.gross_escrow_kobo ?? 0;
  const refund_kobo = Math.round(policy.refund_amount * 100);
  const fee_kobo = Math.max(0, total_held_kobo - refund_kobo);

  const toNaira = (k: number) => k / 100;

  // penalty_amount derived directly from policy.penalty_pct against held amount —
  // no re-derivation from negotiated_fare_kobo, policy is the single source of truth.
  const penalty_amount_naira = Number(
    ((policy.penalty_pct / 100) * toNaira(total_held_kobo)).toFixed(2)
  );

  const { error: rpcErr } = await (supabase as any).rpc(
    'release_escrow_for_booking',
    {
      p_booking_id: booking_id,
      p_refund_amount: policy.refund_amount,
      p_platform_amount: toNaira(fee_kobo),
      p_fee_amount: policy.cancellation_fee,
      p_penalty_amount: penalty_amount_naira,
    }
  );

  if (rpcErr) {
    return NextResponse.json(
      { error: 'ESCROW_RELEASE_FAILED', detail: rpcErr.message },
      { status: 500 }
    );
  }

  if (refund_kobo > 0) {
    const { error: walletErr } = await (supabase as any).rpc('increment_wallet', {
      p_user_id: user.id,
      p_amount_kobo: refund_kobo,
    });
    if (walletErr) {
      console.error('[cancel] wallet credit failed:', walletErr.message);
    }
  }

  const { error: updateErr } = await (supabase as any)
    .from('bookings')
    .update({
      status: 'CANCELLED',
      cancellation_tier: policy.policy_tier,
      cancelled_at: new Date().toISOString(),
    })
    .eq('id', booking_id);

  if (updateErr) {
    return NextResponse.json(
      { error: 'BOOKING_UPDATE_FAILED', detail: updateErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    booking_id,
    policy_tier: policy.policy_tier,
    penalty_pct: policy.penalty_pct,
    cancellation_fee: policy.cancellation_fee,
    refund_pct: policy.refund_pct,
    refund_amount_naira: policy.refund_amount,
    refund_kobo,
    refund_destination: 'GLYDN_WALLET',
    message: policy.message,
  });
}