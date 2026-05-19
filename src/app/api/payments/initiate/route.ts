import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { initiateKoraCharge, generateReference } from '@/lib/korapay/client';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user)
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const body = await req.json();
    const { bookingId } = body as { bookingId?: string };

    if (!bookingId?.trim())
      return NextResponse.json({ error: 'bookingId is required.' }, { status: 400 });

    // Verify booking belongs to authenticated user and is still PENDING
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('id, fare_kobo, booking_status, payment_status, route_id')
      .eq('id', bookingId)
      .eq('user_id', user.id)
      .eq('booking_status', 'PENDING')
      .eq('payment_status', 'UNPAID')
      .single();

    if (bookingError || !booking)
      return NextResponse.json(
        { error: 'Booking not found, already paid, or access denied.' },
        { status: 404 }
      );

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single();

    const reference = generateReference(booking.id);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) throw new Error('NEXT_PUBLIC_APP_URL is not set.');

    const charge = await initiateKoraCharge({
      reference,
      amount: booking.fare_kobo,
      currency: 'NGN',
      customer: {
        email: profile?.email ?? user.email ?? '',
        name: profile?.full_name ?? 'Glydn Passenger',
      },
      notification_url: `${appUrl}/api/webhooks/korapay`,
      redirect_url: `${appUrl}/bookings/${booking.id}/confirmation`,
      narration: `Glydn booking ${booking.id.slice(0, 8).toUpperCase()}`,
      metadata: { booking_id: booking.id, user_id: user.id },
    });

    if (!charge.status || !charge.data?.checkout_url)
      return NextResponse.json(
        { error: 'Payment provider failed to initialize.' },
        { status: 502 }
      );

    // Persist reference and mark payment as PROCESSING
    await supabase
      .from('bookings')
      .update({
        payment_reference: reference,
        payment_status: 'PROCESSING',
        updated_at: new Date().toISOString(),
      })
      .eq('id', booking.id);

    return NextResponse.json({ checkoutUrl: charge.data.checkout_url, reference });
  } catch (err) {
    console.error('[payments/initiate]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
