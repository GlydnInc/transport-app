'use server';

import { getAdminOverrides } from '@/lib/adminOverrides.server';
import {
  computeFare,
  SeatClass,
  TripType,
  LuggageTier,
  VehicleModel,
  type FareRequest,
  type AdminOverrides,
} from '@/lib/pricingEngine';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// ─── Domain Types ────────────────────────────────────────────────────────────

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'REFUNDED';

export type PaymentStatus =
  | 'UNPAID'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED';

export interface RouteRecord {
  id: string;
  origin: string;
  destination: string;
  distance_km: number;
  estimated_duration_min: number;
  vehicle_model: VehicleModel;
  available_seats: number;
  departure_time: string; // ISO string
  active: boolean;
}

export interface BookingRecord {
  id: string;
  user_id: string;
  route_id: string;
  seat_class: SeatClass;
  trip_type: TripType;
  luggage_tier: LuggageTier;
  passenger_count: number;
  fare_kobo: number;
  breakdown: {
    baseFareKobo: number;
    surchargeKobo: number;
    luggageFeeKobo: number;
    totalKobo: number;
  };
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateBookingInput {
  userId: string;
  routeId: string;
  seatClass: SeatClass;
  tripType: TripType;
  luggageTier: LuggageTier;
  passengerCount: number;
}

export interface BookingResult {
  success: boolean;
  booking?: BookingRecord;
  fareKobo?: number;
  breakdown?: BookingRecord['breakdown'];
  error?: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validateCreateInput(input: CreateBookingInput): string | null {
  if (!input.userId?.trim()) return 'User ID is required.';
  if (!input.routeId?.trim()) return 'Route ID is required.';
  if (!Object.values(SeatClass).includes(input.seatClass))
    return `Invalid seat class: ${input.seatClass}`;
  if (!Object.values(TripType).includes(input.tripType))
    return `Invalid trip type: ${input.tripType}`;
  if (!Object.values(LuggageTier).includes(input.luggageTier))
    return `Invalid luggage tier: ${input.luggageTier}`;
  if (
    !Number.isInteger(input.passengerCount) ||
    input.passengerCount < 1 ||
    input.passengerCount > 10
  )
    return 'Passenger count must be an integer between 1 and 10.';
  return null;
}

// ─── Route Loader ─────────────────────────────────────────────────────────────

async function fetchRoute(routeId: string): Promise<RouteRecord | null> {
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

export async function createBooking(
  input: CreateBookingInput
): Promise<BookingResult> {
  const validationError = validateCreateInput(input);
  if (validationError) return { success: false, error: validationError };

  const [route, overrides] = await Promise.all([
    fetchRoute(input.routeId),
    getAdminOverrides(),
  ]);

  if (!route) return { success: false, error: 'Route not found or inactive.' };

  if (route.available_seats < input.passengerCount)
    return { success: false, error: 'Insufficient available seats.' };

  const fareRequest: FareRequest = {
    seatClass: input.seatClass,
    tripType: input.tripType,
    luggageTier: input.luggageTier,
    vehicleModel: route.vehicle_model,
    passengerCount: input.passengerCount,
  };

  const { fareKobo, breakdown } = computeFare(fareRequest, overrides);

  const supabase = await createClient();

  // Decrement seats atomically before inserting booking
  const { error: seatError } = await supabase.rpc('decrement_seats', {
    p_route_id: input.routeId,
    p_count: input.passengerCount,
  });

  if (seatError)
    return { success: false, error: 'Failed to reserve seats. Try again.' };

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id: input.userId,
      route_id: input.routeId,
      seat_class: input.seatClass,
      trip_type: input.tripType,
      luggage_tier: input.luggageTier,
      passenger_count: input.passengerCount,
      fare_kobo: fareKobo,
      breakdown,
      booking_status: 'PENDING' satisfies BookingStatus,
      payment_status: 'UNPAID' satisfies PaymentStatus,
      payment_reference: null,
    })
    .select()
    .single();

  if (error || !data) {
    // Compensate: restore seats if insert failed
    await supabase.rpc('increment_seats', {
      p_route_id: input.routeId,
      p_count: input.passengerCount,
    });
    return { success: false, error: 'Booking insert failed.' };
  }

  revalidatePath('/bookings');
  return { success: true, booking: data as BookingRecord, fareKobo, breakdown };
}

// ─── Confirm Payment ──────────────────────────────────────────────────────────

export async function confirmPayment(
  bookingId: string,
  paymentReference: string
): Promise<BookingResult> {
  if (!bookingId?.trim()) return { success: false, error: 'Booking ID required.' };
  if (!paymentReference?.trim())
    return { success: false, error: 'Payment reference required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .update({
      booking_status: 'CONFIRMED' satisfies BookingStatus,
      payment_status: 'PAID' satisfies PaymentStatus,
      payment_reference: paymentReference,
      updated_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
    .eq('booking_status', 'PENDING')
    .select()
    .single();

  if (error || !data)
    return { success: false, error: 'Confirmation failed. Booking may already be processed.' };

  revalidatePath('/bookings');
  return { success: true, booking: data as BookingRecord };
}

// ─── Cancel Booking ───────────────────────────────────────────────────────────

export async function cancelBooking(
  bookingId: string,
  userId: string
): Promise<BookingResult> {
  if (!bookingId?.trim()) return { success: false, error: 'Booking ID required.' };
  if (!userId?.trim()) return { success: false, error: 'User ID required.' };

  const supabase = await createClient();

  // Fetch first to validate ownership and current status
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

  const { data, error } = await supabase
    .from('bookings')
    .update({
      booking_status: 'CANCELLED' satisfies BookingStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
    .select()
    .single();

  if (error || !data)
    return { success: false, error: 'Cancellation failed.' };

  // Restore seats after confirmed cancellation
  await supabase.rpc('increment_seats', {
    p_route_id: record.route_id,
    p_count: record.passenger_count,
  });

  revalidatePath('/bookings');
  return { success: true, booking: data as BookingRecord };
}

// ─── Get User Bookings ────────────────────────────────────────────────────────

export async function getUserBookings(
  userId: string
): Promise<{ success: boolean; bookings?: BookingRecord[]; error?: string }> {
  if (!userId?.trim()) return { success: false, error: 'User ID required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: 'Failed to fetch bookings.' };

  return { success: true, bookings: (data ?? []) as BookingRecord[] };
}
