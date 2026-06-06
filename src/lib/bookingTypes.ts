// src/lib/bookingTypes.ts
// Types and mapping functions for booking categories and fare engine integration
import type { VehicleClass, ServiceMode } from '@/lib/pricingEngine';

// ─── BOOKING SUB-CATEGORY (DB storage axis) ───────────────────────────────────

export type BookingSubCategory =
  | 'CHARTER'
  | 'SHARE_ECONOMY_A'
  | 'SHARE_ECONOMY_B'
  | 'SHARE_BUSINESS_A'
  | 'SHARE_BUSINESS_B'
  | 'SHARE_FIRST_PLUS'
  | 'SHARE_FIRST_MINUS';

// ─── MAP BookingSubCategory → ServiceMode (fare engine axis) ──────────────────

export function toServiceMode(sub: BookingSubCategory): ServiceMode {
  if (sub === 'CHARTER') return 'CHARTER';
  return 'SHARE';
}

// ─── MAP BookingSubCategory → VehicleClass (fare engine axis) ─────────────────

export function toVehicleClass(sub: BookingSubCategory): VehicleClass {
  switch (sub) {
    case 'SHARE_ECONOMY_A':  return 'ECONOMY_A';
    case 'SHARE_ECONOMY_B':  return 'ECONOMY_B';
    case 'SHARE_BUSINESS_A': return 'BUSINESS_A';
    case 'SHARE_BUSINESS_B': return 'BUSINESS_B';
    case 'SHARE_FIRST_PLUS': return 'FIRST_A_PLUS';
    case 'SHARE_FIRST_MINUS': return 'FIRST_A_MINUS';
    case 'CHARTER':          return 'BUSINESS_B';
  }
}

// ─── MAP BookingSubCategory → DB category enum ────────────────────────────────
// DB enum value is SHARE (renamed from SHARED via migration, June 6 2026).

export function toDbCategory(sub: BookingSubCategory): 'SHARE' | 'CHARTER' {
  return sub === 'CHARTER' ? 'CHARTER' : 'SHARE';
}

// ─── ProcessBookingInput ──────────────────────────────────────────────────────

export interface ProcessBookingInput {
  routeId:             string;
  origin_address:      string;
  origin_lat:          number;
  origin_lng:          number;
  destination_address: string;
  destination_lat:     number;
  destination_lng:     number;
  vehicleClass?:       VehicleClass;
  serviceSubCategory:  BookingSubCategory;
  passengerCount:      number;
  scheduled_at:        string;
  is_priority:         boolean;
  distanceM:           number;
  durationSec:         number;
}

// ─── ProcessBookingResult ─────────────────────────────────────────────────────

export interface ProcessBookingResult {
  success:      boolean;
  bookingId?:   string;
  checkoutUrl?: string;
  error?:       string;
}