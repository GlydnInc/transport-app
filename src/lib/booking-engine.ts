// src/lib/booking-engine.ts
import { createClient } from '@/lib/supabase-clients';
import {
  getPricingConfig,
  calculateFare,
  checkWallet,
  executeBookingHandshake,
  type FareBreakdown,
  type TripClass,
} from '@/lib/fintech-engine';
import { scheduleBookingNotifications } from '@/lib/notifications';

// ============================================================
// TYPES & LEGACY SUPPORT (Harmonized from Old Code)
// ============================================================
export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'disputed';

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
  baggageWeightKg?: number; // Added back from legacy
}

export interface BookingQuote {
  fare: FareBreakdown;
  distanceKm: number;
  estimatedMins: number;
  pricingConfig: Awaited<ReturnType<typeof getPricingConfig>>;
  walletCheck: {
    sufficient: boolean;
    balance: number;
    shortfall: number;
    kyc_verified: boolean;
    kyc_status: string;
  };
  bookingRef: string; // Added back from legacy
}

// ... [Claude's DriverMatch and Result interfaces stay exactly here] ...

// ============================================================
// UTILITIES: REFERENCE & BAGGAGE (Rescued from Old Code)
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
// CORE ENGINE (Claude's Logic)
// ============================================================

export async function getBookingQuote(req: BookingRequest): Promise<BookingQuote | null> {
  const distanceKm = haversineKm(req.pickupLat, req.pickupLng, req.dropoffLat, req.dropoffLng);
  const estimatedMins = Math.ceil((distanceKm / 25) * 60);
  const region = req.region ?? 'Lagos';

  const [pricingConfig, walletCheck] = await Promise.all([
    getPricingConfig(req.tripClass, region),
    checkWallet(req.riderId, 0),
  ]);

  const fare = calculateFare(pricingConfig, distanceKm, estimatedMins);
  const fullWalletCheck = await checkWallet(req.riderId, fare.total_fare);

  return {
    fare,
    distanceKm: parseFloat(distanceKm.toFixed(2)),
    estimatedMins,
    pricingConfig,
    walletCheck: fullWalletCheck,
    bookingRef: generateBookingRef(), // Ensuring every quote has a reference
  };
}

// ... [Insert Claude's findNearestDriver, assignRandomMarshal, and initiateBooking functions here] ...

// ============================================================
// SATELLITE SOS — Offline emergency trigger
// ============================================================
export async function triggerSatelliteSOS(params: {
  userId: string;
  bookingId?: string;
  lat: number;
  lng: number;
  message?: string;
}): Promise<{ success: boolean }> {
  const supabase = createClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, emergency_contact_phone')
    .eq('id', params.userId)
    .single();

  await supabase.from('notifications').insert([
    {
      user_id: params.userId,
      type: 'sos_triggered',
      title: '🆘 SOS Alert — Glydn',
      body: `Emergency SOS triggered by ${profile?.full_name ?? 'User'} at ${params.lat}, ${params.lng}.`,
      channel: ['push', 'whatsapp'],
      metadata: { lat: params.lat, lng: params.lng, booking_id: params.bookingId ?? null },
    }
  ]);
  return { success: true };
}