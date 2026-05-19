import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { updatePaymentStatus } from '@/lib/bookingService';

export const dynamic = 'force-dynamic';

function isValidSignature(payloadString: string, signatureHeader: string | null, secret: string): boolean {
  if (!signatureHeader) return false;
  const computedHash = crypto.createHmac('sha512', secret).update(payloadString).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(computedHash, 'utf-8'), Buffer.from(signatureHeader, 'utf-8'));
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-korapay-signature');
    const secret = process.env.KORAPAY_SECRET_KEY;

    if (!secret) return NextResponse.json({ error: 'Configuration missing' }, { status: 500 });
    if (!isValidSignature(rawBody, signature, secret)) return NextResponse.json({ error: 'Unauthorized signature' }, { status: 401 });

    const payload = JSON.parse(rawBody);
    const { reference, status, metadata } = payload.data;
    const bookingId = metadata?.booking_id;

    if (!bookingId) return NextResponse.json({ error: 'Missing metadata context' }, { status: 400 });

    const supabase = await createClient();
    const { data: booking } = await supabase.from('bookings').select('payment_status').eq('id', bookingId).single();

    if (!booking || booking.payment_status === 'PAID') {
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    if (payload.event === 'charge.success' && status.toLowerCase() === 'success') {
      await updatePaymentStatus(bookingId, 'PAID', reference);
    } else {
      await updatePaymentStatus(bookingId, 'FAILED', reference);
    }

    return NextResponse.json({ processed: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
