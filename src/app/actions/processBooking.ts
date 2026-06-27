'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { computeFare } from '@/lib/pricingEngine';
import {
  toServiceMode,
  toVehicleClass,
  toDbCategory,
} from '@/lib/bookingTypes';
import type {
  BookingSubCategory,
  ProcessBookingInput,
  ProcessBookingResult,
} from '@/lib/bookingTypes';
import type { VehicleClass } from '@/lib/pricingEngine';

export type { BookingSubCategory, ProcessBookingInput, ProcessBookingResult };

function isPeakHour(date: Date): boolean {
  const h = date.getUTCHours() + 1; // UTC+1 Lagos
  return (h >= 6 && h < 10) || (h >= 16 && h < 21);
}

export async function processBooking(
  input: ProcessBookingInput,
): Promise<ProcessBookingResult> {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    },
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { success: false, error: 'Authentication required.' };
  }

  try {
    const departureAt = new Date(input.scheduled_at);
    const bookingAt   = new Date();
    const distanceKm  = input.distanceM / 1000;

    const resolvedVehicleClass: VehicleClass =
      input.vehicleClass ?? toVehicleClass(input.serviceSubCategory);
    const resolvedServiceMode = toServiceMode(input.serviceSubCategory);

    const fare = computeFare({
      vehicleClass:       resolvedVehicleClass,
      serviceMode:        resolvedServiceMode,
      distanceKm,
      durationSec:        input.durationSec,
      departureAt,
      bookingAt,
      riderBadge:         'none',
      cliqqueMemberCount: 0,
    });

    const platformFeeBps  = isPeakHour(departureAt) ? 1500n : 1400n;
    const platformFeeKobo = Number(
      (BigInt(fare.grandTotalKobo) * platformFeeBps) / 10000n
    );

    const { data: booking, error: insertError } = await (supabase as any)
      .from('bookings')
      .insert({
        cruiser_id:            user.id, // FIX: was rider_id (non-existent column)
        origin_label:         input.origin_address,
        destination_label:    input.destination_address,
        estimated_distance_m: input.distanceM,
        estimated_duration_s: input.durationSec,
        base_fare_pence:      fare.grandTotalKobo,
        platform_fee_pence:   platformFeeKobo,
        total_fare_pence:     fare.grandTotalKobo + platformFeeKobo,
        surge_multiplier:     fare.effectiveMultiplierBps / 10000,
        seat_count:           input.passengerCount,
        scheduled_pickup_at:  departureAt.toISOString(),
        category:             toDbCategory(input.serviceSubCategory),
        service_tier:         input.serviceSubCategory,
        status:               'PENDING',
        is_instant_priority:  input.is_priority,
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('[processBooking] insert error:', insertError);
      return { success: false, error: 'Booking could not be saved. Please try again.' };
    }

    return { success: true, bookingId: booking.id };
  } catch (err) {
    console.error('[processBooking] unexpected error:', err);
    return { success: false, error: 'An unexpected error occurred.' };
  }
}

export async function cancelBooking(
  bookingId: string,
): Promise<{ success: boolean; error?: string }> {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    },
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { success: false, error: 'Authentication required.' };
  }

  const { error } = await (supabase as any)
    .from('bookings')
    .update({ status: 'CANCELLED' })
    .eq('id', bookingId)
    .eq('cruiser_id', user.id) // FIX: was rider_id
    .in('status', ['PENDING', 'CONFIRMED']);

  if (error) {
    console.error('[cancelBooking] error:', error);
    return { success: false, error: 'Cancellation failed. Please try again.' };
  }

  return { success: true };
}