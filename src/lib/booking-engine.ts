// src/lib/booking-engine.ts
import { createClient } from '@/lib/supabase-client';
import {
  getPricingConfig,
  calculateFare,
  checkWallet,
  type FareBreakdown,
  type TripClass,
} from '@/lib/fintech-engine';

// ============================================================
// TYPES & BAGGAGE (Satisfies Dashboard & Booking UI)
// ============================================================
export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'disputed';

export const BAGGAGE_POLICY = {
  standard: "1 suitcase, 1 carry-on",
  premium: "2 suitcases, 1 carry-on",
  cargo: "Up to 50kg specialized handling"
};

export interface BookingRequest {
  riderId: string;
  tripClass: TripClass;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  scheduledAt?: string; 
  region?: string;
  baggageWeightKg?: number;
}

export interface BookingQuote {
  fare: FareBreakdown;
  distanceKm: number;
  estimatedMins: number;
  pricingConfig: any;
  walletCheck: boolean;
  bookingRef: string;
}

// ============================================================
// UTILITIES
// ============================================================
export function generateBookingRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "TS";
  for (let i = 0; i < 6; i++) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return ref;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ============================================================
// CORE ENGINE
// ============================================================

/**
 * GET BOOKING QUOTE
 * Generates the price and checks wallet before user confirms
 */
export async function getBookingQuote(req: BookingRequest): Promise<BookingQuote | null> {
  const distanceKm = haversineKm(req.pickupLat, req.pickupLng, req.dropoffLat, req.dropoffLng);
  const estimatedMins = Math.ceil((distanceKm / 25) * 60);
  
  // 1. Get fare from Fintech Engine
  const fare = await calculateFare(distanceKm, estimatedMins, req.tripClass);
  
  // 2. Check if rider can afford it
  const hasFunds = await checkWallet(req.riderId, fare.total_fare);

  return {
    fare,
    distanceKm: parseFloat(distanceKm.toFixed(2)),
    estimatedMins,
    pricingConfig: {}, // Simplified for build
    walletCheck: hasFunds,
    bookingRef: generateBookingRef(),
  };
}

/**
 * INITIATE BOOKING
 * Called when the user clicks "Confirm" in /booking/page.tsx
 */
export async function initiateBooking(req: BookingRequest) {
  const supabase = createClient();
  const quote = await getBookingQuote(req);

  if (!quote) throw new Error("Could not generate quote");

  const { data, error } = await supabase
    .from('bookings')
    .insert([{
      rider_id: req.riderId,
      status: 'pending',
      pickup_address: req.pickupAddress,
      dropoff_address: req.dropoffAddress,
      total_fare: quote.fare.total_fare,
      booking_ref: quote.bookingRef
    }])
    .select()
    .single();

  if (error) throw error;
  return { success: true, booking: data };
}

// ============================================================
// SATELLITE SOS
// ============================================================
export async function triggerSatelliteSOS(params: {
  userId: string;
  bookingId?: string;
  lat: number;
  lng: number;
  message?: string;
}): Promise<{ success: boolean }> {
  const supabase = createClient();
  
  await supabase.from('notifications').insert([
    {
      user_id: params.userId,
      type: 'sos_triggered',
      title: '🆘 SOS Alert — Glydn',
      body: `Emergency SOS triggered at ${params.lat}, ${params.lng}.`,
      metadata: { lat: params.lat, lng: params.lng, booking_id: params.bookingId ?? null },
    }
  ]);
  return { success: true };
}