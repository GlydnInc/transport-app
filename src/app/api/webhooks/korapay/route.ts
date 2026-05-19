import { NextRequest, NextResponse } from 'next/server';
import { verifyKoraWebhookSignature } from '@/lib/korapay/client';
import { confirmPayment, cancelBooking } from '@/lib/booking-engine';
import type { KoraWebhookPayload } from '@/lib/korapay/types';
import { createClient } from '@/lib/supabase/server';

// Required for raw body access during signature verification
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-korapay-signature');

    if (!verifyKoraWebhookSignature(rawBody, signature))
      return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });

    const payload = JSON.parse(rawBody) as KoraWebhookPayload;
    const { event, data } = payload;

    if (event === 'charge.success') {
      if (!data.metadata?.booking_id)
        return NextResponse.json({ error: 'Missing booking_id in metadata.' }, { status: 400 });

      const result = await confirmPayment(data.metadata.booking_id, data.reference);

      if (!result.success) {
        console.error('[webhook/korapay] confirmPayment failed:', result.error);
        return NextResponse.json({ error: result.error }, { status: 422 });
      }
    }

    if (event === 'charge.failed') {
      if (!data.metadata?.booking_id || !data.metadata?.user_id)
        return NextResponse.json({ error: 'Missing metadata.' }, { status: 400 });

      // Revert booking to PENDING and clear processing reference
      const supabase = await createClient();
      await supabase
        .from('bookings')
        .update({
          payment_status: 'FAILED',
          payment_reference: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', data.metadata.booking_id)
        .eq('payment_status', 'PROCESSING');
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error('[webhook/korapay]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
