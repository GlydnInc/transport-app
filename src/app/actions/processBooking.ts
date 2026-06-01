// src/app/actions/processBooking.ts
'use server';

import { revalidatePath }    from 'next/cache';
import { createClient }      from '@/lib/supabase/server';
import { GeodesicEngine }    from '@/lib/kalman-gps';
import { generateReference } from '@/lib/korapay/client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProcessBookingInput {
  routeId: string;
  vehicleClass: string;
  serviceCategory: ServiceCategory;
  passengerCount: number;
  origin_address:       string;
  origin_lat:           number;
  origin_lng:           number;
  destination_address:  string;
  destination_lat:      number;
  destination_lng:      number;
  category:             'CHARTER' | 'SHARE';
  is_priority:          boolean;
  scheduled_at?:        string;
  negotiated_fare_kobo?: number;
}

export interface ProcessBookingResult {
  success:           boolean;
  bookingId?:        string;
  paymentReference?: string;
  checkoutUrl?:      string;
  installment_kobo?: number;
  error?:            string;
}

export interface CancelBookingResult {
  success: boolean;
  error?:  string;
}

// ─── Pricing Constants ────────────────────────────────────────────────────────

const BASE_RATE_KOBO_PER_KM = 15000;
const MIN_FARE_KOBO          = 50000;
const PEAK_SURGE_BPS         = 2500;
const PRIORITY_PREMIUM_BPS   = 1500;
const INSTALLMENT_BPS        = 2500;
const PLATFORM_FEE_BPS       = 1000;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function bpsMultiplier(bps: number): number {
  return 1 + bps / 10000;
}

function isPeakHour(): boolean {
  const h = new Date().getUTCHours() + 1; // WAT = UTC+1
  return (h >= 6 && h <= 9) || (h >= 16 && h <= 20);
}

function computeBaseFare(distanceKm: number, is_peak: boolean, is_priority: boolean): number {
  let fare = Math.round(distanceKm * BASE_RATE_KOBO_PER_KM);
  if (is_peak)     fare = Math.round(fare * bpsMultiplier(PEAK_SURGE_BPS));
  if (is_priority) fare = Math.round(fare * bpsMultiplier(PRIORITY_PREMIUM_BPS));
  return Math.max(fare, MIN_FARE_KOBO);
}

function computeGrossEscrow(fareKobo: number): number {
  return Math.round(fareKobo * bpsMultiplier(PLATFORM_FEE_BPS));
}

function computeInstallment(grossEscrowKobo: number): number {
  return Math.round(grossEscrowKobo * (INSTALLMENT_BPS / 10000));
}

async function resolveUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user.id;
}

// ─── Action: Process Booking ──────────────────────────────────────────────────

export async function processBooking(
  input: ProcessBookingInput
): Promise<ProcessBookingResult> {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) return { error: 'Authentication required.' };
  const userId = session.user.id;

  const { data: profile, error: profileError } = await (supabase as any)
    .from('profiles')
    .select('wallet_balance, email, display_name')
    .eq('id', userId)
    .single();

  if (profileError || !profile) return { error: 'Profile not found.' };

  const distanceMeters = GeodesicEngine.distanceMeters(
    { lat: input.origin_lat, lng: input.origin_lng },
    { lat: input.destination_lat, lng: input.destination_lng }
  );
  const distanceKm = distanceMeters / 1000;
  const durationSec = Math.round((distanceKm / 40) * 3600);
  const is_peak = isPeakHour();

  let baseFareKobo: number;
  const surgeBps = is_peak ? PEAK_SURGE_BPS : 0;

  if (input.is_priority && input.negotiated_fare_kobo) {
    baseFareKobo = input.negotiated_fare_kobo;
  } else {
    baseFareKobo = computeBaseFare(distanceKm, is_peak, input.is_priority);
  }

  const grossEscrowKobo = computeGrossEscrow(baseFareKobo);
  const walletKobo: number = profile.wallet_balance ?? 0;
  const requiredNowKobo = input.is_priority
    ? computeInstallment(grossEscrowKobo)
    : grossEscrowKobo;

  const paymentReference = generateReference(userId);

  // Log deficit if wallet insufficient
  if (walletKobo < requiredNowKobo) {
    const deficit = requiredNowKobo - walletKobo;
    await (supabase as any).from('transactions').insert({
      user_id:     userId,
      amount_kobo: deficit,
      type:        'DEBIT',
      status:      'PENDING',
      reference:   `DEFICIT-${userId.slice(0, 8)}-${Date.now()}`,
    });
  }

  const { data: booking, error: bookingError } = await (supabase as any)
    .from('bookings')
    .insert({
      passenger_id:        userId,
      origin_address:      input.origin_address,
      origin_lat:          input.origin_lat,
      origin_lng:          input.origin_lng,
      destination_address: input.destination_address,
      destination_lat:     input.destination_lat,
      destination_lng:     input.destination_lng,
      category:            input.category,
      distance_km:         Math.round(distanceKm * 100) / 100,
      duration_sec:        durationSec,
      base_fare:           baseFareKobo,
      gross_escrow_kobo:   grossEscrowKobo,
      surge_bps:           surgeBps,
      is_peak,
      scheduled_at:        input.scheduled_at ? new Date(input.scheduled_at).toISOString() : null,
      payment_reference:   paymentReference,
      payment_status:      walletKobo >= requiredNowKobo ? 'PENDING' : 'DEFICIT',
      status:              'PENDING',
      dispatch_mode:       input.is_priority ? 'PRIORITY' : 'STANDARD',
      waypoints:           [],
    })
    .select('id')
    .single();

  if (bookingError || !booking) {
    return { error: bookingError?.message ?? 'Booking creation failed.' };
  }

  const bookingId: string = booking.id;

  // Wallet sufficient — debit now
  if (walletKobo >= requiredNowKobo) {
    await (supabase as any).rpc('debit_passenger_wallet', {
      p_user_id:     userId,
      p_amount_kobo: requiredNowKobo,
      p_booking_id:  bookingId,
      p_reference:   paymentReference,
    });

    revalidatePath('/bookings');
    revalidatePath('/dashboard');

    return {
      bookingId,
      paymentReference,
      installment_kobo: input.is_priority ? computeInstallment(grossEscrowKobo) : undefined,
    };
  }

  // Insufficient — initiate KoraPay checkout
  try {
    const { initiateKoraCharge } = await import('@/lib/korapay/client');
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://glydn.com';

    const koraRes = await initiateKoraCharge({
      reference:        paymentReference,
      amount:           requiredNowKobo,
      currency:         'NGN',
      customer: {
        email: profile.email,
        name:  profile.display_name ?? 'Glydn Passenger',
      },
      notification_url: `${appUrl}/api/webhooks/korapay`,
      redirect_url:     `${appUrl}/bookings/${bookingId}/confirmation`,
      narration:        `Glydn ${input.is_priority ? 'PRIORITY' : 'STANDARD'} reservation — ${bookingId.slice(0, 8).toUpperCase()}`,
      metadata: {
        booking_id: bookingId,
        user_id:    userId,
        type:       input.is_priority ? 'PRIORITY_INSTALLMENT' : 'STANDARD_ESCROW',
      },
    });

    if (!koraRes.status || !koraRes.data?.checkout_url) {
      return { error: 'Payment gateway initiation failed. Please try again.' };
    }

    return {
      bookingId,
      paymentReference,
      checkoutUrl:      koraRes.data.checkout_url,
      installment_kobo: input.is_priority ? computeInstallment(grossEscrowKobo) : undefined,
    };
  } catch (e: any) {
    return { error: `Payment gateway error: ${e.message}` };
  }
}

// ─── Action: Cancel Booking ───────────────────────────────────────────────────

export async function cancelBooking(
  bookingId: string
): Promise<CancelBookingResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };

  const userId = await resolveUserId();
  if (!userId) return { success: false, error: 'Unauthenticated. Please sign in.' };

  const supabase = await createClient();

  // Verify ownership before cancellation
  const { data: booking, error: fetchError } = await (supabase as any)
    .from('bookings')
    .select('id, status, passenger_id, payment_status, gross_escrow_kobo')
    .eq('id', bookingId)
    .eq('passenger_id', userId)
    .single();

  if (fetchError || !booking) {
    return { success: false, error: 'Booking not found or access denied.' };
  }

  if (['COMPLETED', 'CANCELLED', 'IN_TRANSIT'].includes(booking.status)) {
    return { success: false, error: `Cannot cancel a booking with status: ${booking.status}` };
  }

  const { error: updateError } = await (supabase as any)
    .from('bookings')
    .update({ status: 'CANCELLED', payment_status: 'REFUNDED', updated_at: new Date().toISOString() })
    .eq('id', bookingId)
    .eq('passenger_id', userId);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  // Refund escrow if it was paid
  if (booking.payment_status === 'PAID' && booking.gross_escrow_kobo > 0) {
    await (supabase as any).rpc('credit_passenger_wallet', {
      p_user_id:     userId,
      p_amount_kobo: booking.gross_escrow_kobo,
      p_reference:   `REFUND-${bookingId.slice(0, 8)}-${Date.now()}`,
    }).catch(() => null); // Non-blocking — log separately if needed
  }

  revalidatePath('/bookings');
  revalidatePath('/rider/history');
  revalidatePath('/dashboard');

  return { success: true };
}