// src/lib/bookingService.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import { getAdminOverrides } from '@/lib/adminOverrides.server';
import type {
  BookingRecord,
  BookingStatus,
  PaymentStatus,
  RouteRecord,
} from '@/lib/booking-engine';

// ─── Input / Result Types ─────────────────────────────────────────────────────

export interface CreateBookingPayload {
  userId: string;
  routeId: string;
  seatClass: 'ECONOMY' | 'BUSINESS' | 'FIRST';
  tripType: 'ONE_WAY' | 'ROUND_TRIP';
  luggageTier: 'NONE' | 'CABIN' | 'CHECKED' | 'EXTRA';
  passengerCount: number;
}

export interface BookingServiceResult {
  success: boolean;
  booking?: BookingRecord;
  fareKobo?: number;
  breakdown?: {
    baseFareKobo: number;
    surchargeKobo: number;
    luggageFeeKobo: number;
    totalKobo: number;
  };
  error?: string;
}

export interface BookingListResult {
  success: boolean;
  bookings?: BookingRecord[];
  error?: string;
}

export interface BookingDetailResult {
  success: boolean;
  booking?: BookingRecord;
  route?: RouteRecord;
  error?: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validatePayload(p: CreateBookingPayload): string | null {
  if (!p.userId?.trim())   return 'userId is required.';
  if (!p.routeId?.trim())  return 'routeId is required.';
  if (!['ECONOMY', 'BUSINESS', 'FIRST'].includes(p.seatClass))
    return `Invalid seatClass: ${p.seatClass}`;
  if (!['ONE_WAY', 'ROUND_TRIP'].includes(p.tripType))
    return `Invalid tripType: ${p.tripType}`;
  if (!['NONE', 'CABIN', 'CHECKED', 'EXTRA'].includes(p.luggageTier))
    return `Invalid luggageTier: ${p.luggageTier}`;
  if (!Number.isInteger(p.passengerCount) || p.passengerCount < 1 || p.passengerCount > 10)
    return 'passengerCount must be an integer between 1 and 10.';
  return null;
}

// ─── Route Loader ─────────────────────────────────────────────────────────────

async function loadActiveRoute(routeId: string): Promise<RouteRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('routes')
    .select('*')
    .eq('id', routeId)
    .eq('active', true)
    .single();
  if (error || !data) return null;
  return data as RouteRecord;
}

// ─── Create Booking ───────────────────────────────────────────────────────────

export async function createBookingService(
  payload: CreateBookingPayload
): Promise<BookingServiceResult> {
  const validationError = validatePayload(payload);
  if (validationError) return { success: false, error: validationError };

  const [route, overrides] = await Promise.all([
    loadActiveRoute(payload.routeId),
    getAdminOverrides(),
  ]);

  if (!route)
    return { success: false, error: 'Route not found or inactive.' };

  if (route.available_seats < payload.passengerCount)
    return { success: false, error: 'Insufficient available seats on this route.' };

  const { fareKobo, breakdown } = computeFare(
    {
      seatClass:      payload.seatClass      as Parameters<typeof computeFare>[0]['seatClass'],
      tripType:       payload.tripType       as Parameters<typeof computeFare>[0]['tripType'],
      luggageTier:    payload.luggageTier    as Parameters<typeof computeFare>[0]['luggageTier'],
      vehicleModel:   route.vehicle_model,
      passengerCount: payload.passengerCount,
    },
    overrides
  );

  const supabase = await createClient();

  // Atomically reserve seats via RPC
  const { error: seatError } = await supabase.rpc('decrement_seats', {
    p_route_id: payload.routeId,
    p_count:    payload.passengerCount,
  });

  if (seatError)
    return { success: false, error: 'Failed to reserve seats. Please try again.' };

  // Map camelCase payload → snake_case DB columns
  const { data, error: insertError } = await supabase
    .from('bookings')
    .insert({
      user_id:         payload.userId,
      route_id:        payload.routeId,
      seat_class:      payload.seatClass,
      trip_type:       payload.tripType,
      luggage_tier:    payload.luggageTier,
      passenger_count: payload.passengerCount,
      fare_kobo:       fareKobo,
      breakdown,
      booking_status:  'PENDING'  satisfies BookingStatus,
      payment_status:  'UNPAID'   satisfies PaymentStatus,
      payment_reference: null,
    })
    .select()
    .single();

  if (insertError || !data) {
    // Compensate: restore seats on insert failure
    await supabase.rpc('increment_seats', {
      p_route_id: payload.routeId,
      p_count:    payload.passengerCount,
    });
    return { success: false, error: 'Booking could not be created. Please try again.' };
  }

  return {
    success: true,
    booking: data as BookingRecord,
    fareKobo,
    breakdown,
  };
}

// ─── Get Single Booking with Route ───────────────────────────────────────────

export async function getBookingDetail(
  bookingId: string,
  userId: string
): Promise<BookingDetailResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data: bookingData, error: bookingError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .eq('user_id', userId)
    .single();

  if (bookingError || !bookingData)
    return { success: false, error: 'Booking not found or access denied.' };

  const booking = bookingData as BookingRecord;

  const { data: routeData } = await supabase
    .from('routes')
    .select('*')
    .eq('id', booking.route_id)
    .single();

  return {
    success: true,
    booking,
    route: routeData ? (routeData as RouteRecord) : undefined,
  };
}

// ─── List User Bookings ───────────────────────────────────────────────────────

export async function listUserBookings(
  userId: string,
  status?: BookingStatus
): Promise<BookingListResult> {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  let query = supabase
    .from('bookings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('booking_status', status);
  }

  const { data, error } = await query;

  if (error) return { success: false, error: 'Failed to fetch bookings.' };

  return { success: true, bookings: (data ?? []) as BookingRecord[] };
}

// ─── Cancel Booking ───────────────────────────────────────────────────────────

export async function cancelBookingService(
  bookingId: string,
  userId: string
): Promise<BookingServiceResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .eq('user_id', userId)
    .single();

  if (fetchError || !existing)
    return { success: false, error: 'Booking not found or access denied.' };

  const record = existing as BookingRecord;

  if (['CANCELLED', 'COMPLETED', 'REFUNDED'].includes(record.booking_status))
    return { success: false, error: `Booking is already ${record.booking_status}.` };

  const { data, error: updateError } = await supabase
    .from('bookings')
    .update({
      booking_status: 'CANCELLED' satisfies BookingStatus,
      updated_at:     new Date().toISOString(),
    })
    .eq('id', bookingId)
    .select()
    .single();

  if (updateError || !data)
    return { success: false, error: 'Cancellation failed. Please try again.' };

  // Restore seats after cancellation
  await supabase.rpc('increment_seats', {
    p_route_id: record.route_id,
    p_count:    record.passenger_count,
  });

  return { success: true, booking: data as BookingRecord };
}

// ─── Update Payment Status ────────────────────────────────────────────────────

export async function updatePaymentStatus(
  bookingId: string,
  paymentStatus: PaymentStatus,
  paymentReference?: string
): Promise<BookingServiceResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };

  const supabase = await createClient();

  const updatePayload: Record<string, unknown> = {
    payment_status: paymentStatus,
    updated_at:     new Date().toISOString(),
  };

  if (paymentStatus === 'PAID') {
    updatePayload.booking_status    = 'CONFIRMED' satisfies BookingStatus;
    updatePayload.payment_reference = paymentReference ?? null;
  }

  if (paymentStatus === 'FAILED') {
    updatePayload.payment_reference = null;
  }

  const { data, error } = await supabase
    .from('bookings')
    .update(updatePayload)
    .eq('id', bookingId)
    .select()
    .single();

  if (error || !data)
    return { success: false, error: 'Payment status update failed.' };

  return { success: true, booking: data as BookingRecord };
}

// ─── Admin: List All Bookings ─────────────────────────────────────────────────

export async function adminListBookings(
  limit = 50,
  offset = 0,
  status?: BookingStatus
): Promise<BookingListResult> {
  const supabase = await createClient();

  let query = supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status) {
    query = query.eq('booking_status', status);
  }

  const { data, error } = await query;

  if (error) return { success: false, error: 'Failed to fetch bookings.' };

  return { success: true, bookings: (data ?? []) as BookingRecord[] };
}

// ─── Admin: Complete Booking ──────────────────────────────────────────────────

export async function completeBookingService(
  bookingId: string
): Promise<BookingServiceResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .update({
      booking_status: 'COMPLETED' satisfies BookingStatus,
      updated_at:     new Date().toISOString(),
    })
    .eq('id', bookingId)
    .eq('booking_status', 'CONFIRMED')
    .select()
    .single();

  if (error || !data)
    return { success: false, error: 'Could not mark booking as completed.' };

  return { success: true, booking: data as BookingRecord };
}
