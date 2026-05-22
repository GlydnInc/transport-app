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

export interface BookingDetailsRecord {
  id: string;
  userId: string;
  routeId: string;
  passengerCount: number;
  seatClass: string;
  tripType: string;
  luggageTier: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
}

function mapRowToBookingRecord(row: any) { return row; }

function mapRowToLegacyRecord(row: any) {
  return {
    id: row.id,
    userId: row.user_id,
    routeId: row.route_id,
    passengerCount: row.passenger_count,
    seatClass: row.seat_class,
    tripType: row.trip_type,
    luggageTier: row.luggage_tier,
    totalPrice: row.fare_kobo,
    status: row.booking_status,
    createdAt: row.created_at,
  };
}

function validatePayload(p: any) {
  if (!p.userId?.trim()) return 'userId is required.';
  if (!p.routeId?.trim()) return 'routeId is required.';
  if (!['ECONOMY', 'BUSINESS', 'FIRST'].includes(p.seatClass)) return `Invalid seatClass: ${p.seatClass}`;
  if (!['ONE_WAY', 'ROUND_TRIP'].includes(p.tripType)) return `Invalid tripType: ${p.tripType}`;
  if (!['NONE', 'CABIN', 'CHECKED', 'EXTRA'].includes(p.luggageTier)) return `Invalid luggageTier: ${p.luggageTier}`;
  if (!Number.isInteger(p.passengerCount) || p.passengerCount < 1 || p.passengerCount > 10) return 'passengerCount must be an integer between 1 and 10.';
  return null;
}

async function loadActiveRoute(routeId: any) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('routes').select('*').eq('id', routeId).eq('active', true).single();
  if (error || !data) return null;
  return data;
}

export async function createBookingService(payload: any) {
  const validationError = validatePayload(payload);
  if (validationError) return { success: false, error: validationError };
  const [route, overrides] = await Promise.all([loadActiveRoute(payload.routeId), getAdminOverrides()]);
  if (!route) return { success: false, error: 'Route not found or inactive.' };
  if (route.available_seats < payload.passengerCount) return { success: false, error: 'Insufficient available seats on this route.' };
  const { fareKobo, breakdown } = computeFare({
    seatClass: payload.seatClass,
    tripType: payload.tripType,
    luggageTier: payload.luggageTier,
    vehicleModel: route.vehicle_model,
    passengerCount: payload.passengerCount,
  }, overrides);
  const supabase = await createClient();
  const { error: seatError } = await supabase.rpc('decrement_seats', { p_route_id: payload.routeId, p_count: payload.passengerCount });
  if (seatError) return { success: false, error: 'Failed to reserve seats. Please try again.' };
  const { data, error: insertError } = await supabase.from('bookings').insert({
    user_id: payload.userId,
    route_id: payload.routeId,
    seat_class: payload.seatClass,
    trip_type: payload.tripType,
    luggage_tier: payload.luggageTier,
    passenger_count: payload.passengerCount,
    fare_kobo: fareKobo,
    breakdown,
    booking_status: 'PENDING',
    payment_status: 'UNPAID',
    payment_reference: null,
  }).select().single();
  if (insertError || !data) {
    await supabase.rpc('increment_seats', { p_route_id: payload.routeId, p_count: payload.passengerCount });
    return { success: false, error: 'Booking could not be created. Please try again.' };
  }
  return { success: true, booking: mapRowToBookingRecord(data), fareKobo, breakdown };
}

export async function getBookingDetail(bookingId: any, userId: any) {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };
  const supabase = await createClient();
  const { data: bookingData, error: bookingError } = await supabase.from('bookings').select('*').eq('id', bookingId).eq('user_id', userId).single();
  if (bookingError || !bookingData) return { success: false, error: 'Booking not found or access denied.' };
  const booking = mapRowToBookingRecord(bookingData);
  const { data: routeData } = await supabase.from('routes').select('*').eq('id', booking.route_id).single();
  return { success: true, booking, route: routeData || undefined };
}

export async function listUserBookings(userId: any, status: any) {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };
  const supabase = await createClient();
  let query = supabase.from('bookings').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (status) query = query.eq('booking_status', status);
  const { data, error } = await query;
  if (error) return { success: false, error: 'Failed to fetch bookings.' };
  return { success: true, bookings: data || [] };
}

export async function cancelBookingService(bookingId: any, userId: any) {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };
  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase.from('bookings').select('*').eq('id', bookingId).eq('user_id', userId).single();
  if (fetchError || !existing) return { success: false, error: 'Booking not found or access denied.' };
  if (['CANCELLED', 'COMPLETED', 'REFUNDED'].includes(existing.booking_status)) return { success: false, error: `Booking is already ${existing.booking_status}.` };
  const { data, error: updateError } = await supabase.from('bookings').update({ booking_status: 'CANCELLED', updated_at: new Date().toISOString() }).eq('id', bookingId).select().single();
  if (updateError || !data) return { success: false, error: 'Cancellation failed. Please try again.' };
  await supabase.rpc('increment_seats', { p_route_id: existing.route_id, p_count: existing.passenger_count });
  return { success: true, booking: mapRowToBookingRecord(data) };
}

export async function updatePaymentStatus(bookingId: any, paymentStatus: any, paymentReference: any) {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  const supabase = await createClient();
  const updatePayload: Record<string, any> = { payment_status: paymentStatus, updated_at: new Date().toISOString() };
  if (paymentStatus === 'PAID') {
    updatePayload.booking_status = 'CONFIRMED';
    updatePayload.payment_reference = paymentReference || null;
  }
  if (paymentStatus === 'FAILED') updatePayload.payment_reference = null;
  const { data, error } = await supabase.from('bookings').update(updatePayload).eq('id', bookingId).select().single();
  if (error || !data) return { success: false, error: 'Payment status update failed.' };
  return { success: true, booking: mapRowToBookingRecord(data) };
}

export async function adminListBookings(limit = 50, offset = 0, status: any) {
  const supabase = await createClient();
  let query = supabase.from('bookings').select('*').order('created_at', { ascending: false }).range(offset, offset + limit - 1);
  if (status) query = query.eq('booking_status', status);
  const { data, error } = await query;
  if (error) return { success: false, error: 'Failed to fetch bookings.' };
  return { success: true, bookings: data || [] };
}

export async function completeBookingService(bookingId: any) {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  const supabase = await createClient();
  const { data, error } = await supabase.from('bookings').update({ booking_status: 'COMPLETED', updated_at: new Date().toISOString() }).eq('id', bookingId).eq('booking_status', 'CONFIRMED').select().single();
  if (error || !data) return { success: false, error: 'Could not mark booking as completed.' };
  return { success: true, booking: mapRowToBookingRecord(data) };
}

export async function calculateLegacyFare(_client: any, routeId: any, options: any) {
  const overrides = await getAdminOverrides();
  const route = await loadActiveRoute(routeId);
  if (!route) throw new Error('Route not found or inactive.');
  const { fareKobo, breakdown } = computeFare({
    seatClass: options.seatClass,
    tripType: 'ONE_WAY' as any,
    luggageTier: options.luggageTier,
    vehicleModel: route.vehicle_model,
    passengerCount: options.count,
  }, overrides);
  return { baseFare: breakdown.baseFareKobo, adjustments: breakdown.luggageFeeKobo, grandTotal: fareKobo };
}

export async function createLegacyBooking(_client: any, userId: any, payload: any) {
  const result = await createBookingService({
    userId,
    routeId: payload.routeId,
    seatClass: payload.seatClass,
    tripType: payload.tripType,
    luggageTier: payload.luggageTier,
    passengerCount: payload.passengerCount,
  });
  if (!result.success || !result.booking) throw new Error(result.error || 'Booking creation failed.');
  return mapRowToLegacyRecord(result.booking);
}

export async function getLegacyBookingById(_client: any, bookingId: any, userId: any) {
  const supabase = await createClient();
  let query = supabase.from('bookings').select('*').eq('id', bookingId);
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(`Failed to query booking record: ${error.message}`);
  if (!data) return null;
  return mapRowToLegacyRecord(data);
}
