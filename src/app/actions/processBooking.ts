// src/app/actions/processBooking.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { GeodesicEngine } from '@/lib/kalman-gps';
import { generateReference } from '@/lib/korapay/client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProcessBookingInput {
  origin_address: string;
  origin_lat: number;
  origin_lng: number;
  destination_address: string;
  destination_lat: number;
  destination_lng: number;
  category: 'CHARTER' | 'SHARED';
  is_priority: boolean;
  scheduled_at?: string;           // ISO datetime-local string
  negotiated_fare_kobo?: number;   // Only for PRIORITY; already in kobo
}

export interface ProcessBookingResult {
  bookingId?: string;
  paymentReference?: string;
  checkoutUrl?: string;
  installment_kobo?: number;
  error?: string;
}

// ─── Pricing Constants ────────────────────────────────────────────────────────

const BASE_RATE_KOBO_PER_KM = 15000;    // ₦150/km base
const MIN_FARE_KOBO          = 50000;   // ₦500 minimum
const PEAK_SURGE_BPS         = 2500;    // 25% surge in basis points
const PRIORITY_PREMIUM_BPS   = 1500;    // 15% priority premium
const INSTALLMENT_BPS        = 2500;    // 25% upfront escrow installment for PRIORITY
const PLATFORM_FEE_BPS       = 1000;    // 10% platform fee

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
  if (is_peak) fare = Math.round(fare * bpsMultiplier(PEAK_SURGE_BPS));
  if (is_priority) fare = Math.round(fare * bpsMultiplier(PRIORITY_PREMIUM_BPS));
  return Math.max(fare, MIN_FARE_KOBO);
}

function computeGrossEscrow(fareKobo: number): number {
  // Full fare + 10% platform buffer held in escrow
  return Math.round(fareKobo * bpsMultiplier(PLATFORM_FEE_BPS));
}

function computeInstallment(grossEscrowKobo: number): number {
  // 25% of gross escrow due at booking for PRIORITY
  return Math.round(grossEscrowKobo * (INSTALLMENT_BPS / 10000));
}

// ─── Deficit Recovery Check ───────────────────────────────────────────────────

async function checkAndRecoverDeficit(
  supabase: any,
  userId: string,
  walletKobo: number,
  requiredKobo: number
): Promise<{ allowed: boolean; deficit_kobo: number }> {
  if (walletKobo >= requiredKobo) return { allowed: true, deficit_kobo: 0 };

  const deficit = requiredKobo - walletKobo;

  // Log deficit transaction for accounting
  await supabase.from('transactions').insert({
    user_id: userId,
    amount_kobo: deficit,
    type: 'DEBIT',
    status: 'PENDING',
    reference: `DEFICIT-${userId.slice(0, 8)}-${Date.now()}`,
  });

  return { allowed: false, deficit_kobo: deficit };
}

// ─── Main Action ──────────────────────────────────────────────────────────────

export async function processBooking(
  input: ProcessBookingInput
): Promise<ProcessBookingResult> {
  const supabase = await createClient();

  // Auth
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) return { error: 'Authentication required.' };
  const userId = session.user.id;

  // Fetch user profile (wallet balance + email)
  const { data: profile, error: profileError } = await (supabase as any)
    .from('profiles')
    .select('wallet_balance, email, display_name')
    .eq('id', userId)
    .single();

  if (profileError || !profile) return { error: 'Profile not found.' };

  // Compute distance via Haversine
  const distanceMeters = GeodesicEngine.distanceMeters(
    { lat: input.origin_lat, lng: input.origin_lng },
    { lat: input.destination_lat, lng: input.destination_lng }
  );
  const distanceKm = distanceMeters / 1000;
  const durationSec = Math.round((distanceKm / 40) * 3600); // ~40km/h avg
  const is_peak = isPeakHour();

  // Fare computation
  let baseFareKobo: number;
  let surgeBps = is_peak ? PEAK_SURGE_BPS : 0;

  if (input.is_priority && input.negotiated_fare_kobo) {
    // PRIORITY path: use negotiated fare
    baseFareKobo = input.negotiated_fare_kobo;
  } else {
    // STANDARD path: engine-computed fare
    baseFareKobo = computeBaseFare(distanceKm, is_peak, input.is_priority);
  }

  const grossEscrowKobo = computeGrossEscrow(baseFareKobo);
  const walletKobo: number = profile.wallet_balance ?? 0;

  // For PRIORITY: check 25% installment coverage
  // For STANDARD: check full escrow coverage
  const requiredNowKobo = input.is_priority
    ? computeInstallment(grossEscrowKobo)
    : grossEscrowKobo;

  // Deficit check
  const { allowed, deficit_kobo } = await checkAndRecoverDeficit(
    supabase,
    userId,
    walletKobo,
    requiredNowKobo
  );

  const paymentReference = generateReference(userId);

  // ─── Insert booking record ────────────────────────────────────────────────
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
      payment_status:      allowed ? 'PENDING' : 'DEFICIT',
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

  // ─── PRIORITY path: escrow installment from wallet if sufficient ──────────
  if (input.is_priority && allowed) {
    const installmentKobo = computeInstallment(grossEscrowKobo);

    // Debit wallet for installment
    await (supabase as any).rpc('debit_passenger_wallet', {
      p_user_id:     userId,
      p_amount_kobo: installmentKobo,
      p_booking_id:  bookingId,
      p_reference:   paymentReference,
    });

    return {
      bookingId,
      paymentReference,
      installment_kobo: installmentKobo,
    };
  }

  // ─── STANDARD path: wallet debit if sufficient ────────────────────────────
  if (!input.is_priority && allowed) {
    await (supabase as any).rpc('debit_passenger_wallet', {
      p_user_id:     userId,
      p_amount_kobo: grossEscrowKobo,
      p_booking_id:  bookingId,
      p_reference:   paymentReference,
    });

    return { bookingId, paymentReference };
  }

  // ─── Insufficient funds: initiate KoraPay checkout ───────────────────────
  try {
    const { initiateKoraCharge } = await import('@/lib/korapay/client');
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://glydn.com';

    const koraRes = await initiateKoraCharge({
      reference:        paymentReference,
      amount:           requiredNowKobo, // KoraPay client divides by 100 internally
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
      checkoutUrl: koraRes.data.checkout_url,
      installment_kobo: input.is_priority ? computeInstallment(grossEscrowKobo) : undefined,
    };
  } catch (e: any) {
    return { error: `Payment gateway error: ${e.message}` };
  }
}