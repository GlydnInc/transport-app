// src/types/booking.ts
// CF-7 / OD8 — Rewritten to align with pricingEngine.ts FareBreakdown output
// and canonical GLYDN terminology.

import type {
  VehicleClass,
  ServiceMode,
  SurgeTier,
  HolidayWindow,
  BadgeTier,
} from "@/lib/pricingEngine";

export type { VehicleClass, ServiceMode, SurgeTier, HolidayWindow, BadgeTier };

// ── Enums ────────────────────────────────────────────────────────────────────

export type LoyaltyTier =
  | "BRONZE"
  | "SILVER"
  | "GOLD"
  | "DIAMOND"
  | "PLATINUM";

export type KycStatus =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED"
  | "SUSPENDED";

// Aligned to DB booking_status enum — NO_SHOW added (was missing)
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED"
  | "NO_SHOW";

export type RideClass = "BUS" | "CAR";
export type TripType  = "LINEAR" | "CURVY";

// Fixed: was "SHARED" — DB enum is "SHARE"
export type BookingCategory = "SHARE" | "CHARTER";

export type VehicleModel =
  | "SIENNA"
  | "SUV"
  | "SEDAN"
  | "BUS_MINI"
  | "BUS_MAXI";

export type MapProvider = "MAPLIBRE" | "GOOGLE";

// ── Profile ──────────────────────────────────────────────────────────────────

export interface GlydnProfile {
  id:                   string;
  full_name:            string;
  kyc_status:           KycStatus;
  loyalty_tier:         LoyaltyTier;
  wallet_balance_pence: number; // kobo integer
  escrow_balance_pence: number;
  is_operator:          boolean; // was is_driver — operator is canonical
  region_code:          string;
  currency:             string;
}

// ── Route snapshot from MapLibre / Google fallback ───────────────────────────

export interface RouteSnapshot {
  origin_label:      string;
  origin_lat:        number;
  origin_lng:        number;
  destination_label: string;
  destination_lat:   number;
  destination_lng:   number;
  distance_m:        number; // metres
  duration_s:        number; // seconds
  polyline:          string;
  map_provider:      MapProvider;
}

// ── Fleet vehicle ─────────────────────────────────────────────────────────────

export interface FleetVehicle {
  id:               string;
  operator_id:      string; // was driver_id — banned term
  model:            VehicleModel;
  plate:            string;
  total_columns:    number;
  seats_per_column: number; // gross — engine applies -1 per column for SIENNA/SUV
  ride_class:       RideClass;
  region_code:      string;
}

// ── FareBreakdown — aligned EXACTLY to pricingEngine.ts computeFare() output ─
// All amounts in kobo (integer). No _pence suffix here; engine uses Kobo suffix.

export interface FareBreakdown {
  // Raw build-up
  baseFareKobo:           number;
  distanceFareKobo:       number;
  rawSubtotalKobo:        number;

  // Surge
  surgeTierApplied:       SurgeTier;
  holidayWindowApplied:   HolidayWindow;
  effectiveMultiplierBps: number;
  surgeAdjustedKobo:      number;

  // Traffic
  trafficSurchargeKobo:   number;
  preTaxSubtotalKobo:     number;

  // Statutory fees
  bookingFeeKobo:         number;
  vatKobo:                number;
  rifLevyKobo:            number;
  unionLevyKobo:          number;

  // Final
  grandTotalKobo:         number;
  grandTotalFormatted:    string;
  isNegotiatedFare:       boolean;
}

// ── Booking request (CRUISER submits) ────────────────────────────────────────

export interface BookingRequest {
  cruiser_id:   string;    // was passenger_id — banned term
  vehicle_id:   string;
  seat_count:   number;
  ride_class:   RideClass;
  trip_type:    TripType;
  category:     BookingCategory;
  route:        RouteSnapshot;
  scheduled_at?: string;  // ISO — null = immediate
  promo_code?:  string;
  notes?:       string;
}

// ── Validated, enriched booking ready for persistence ────────────────────────

export interface ResolvedBooking {
  id:           string;
  cruiser_id:   string;    // was passenger_id
  operator_id:  string;    // was driver_id
  vehicle_id:   string;
  status:       BookingStatus;
  ride_class:   RideClass;
  trip_type:    TripType;
  category:     BookingCategory;
  seat_count:   number;
  max_seats:    number;
  route:        RouteSnapshot;
  fare:         FareBreakdown;
  region_code:  string;
  created_at:   string;
  scheduled_at?: string;
  promo_code?:  string;
  notes?:       string;
}

// ── Traffic trigger event (emitted by OPERATOR app) ──────────────────────────

export interface TrafficEvent {
  booking_id:         string;
  stationary_minutes: number;
  triggered_at:       string; // ISO
}

// ── Server Action response shape ─────────────────────────────────────────────

export type BookingActionResult =
  | { success: true;  booking: ResolvedBooking; fare: FareBreakdown }
  | { success: false; code: BookingErrorCode;   message: string };

export type BookingErrorCode =
  | "KYC_NOT_VERIFIED"
  | "INSUFFICIENT_FUNDS"
  | "NO_OPERATOR_MATCH"   // was NO_DRIVER_MATCH
  | "VEHICLE_FULL"
  | "ESCROW_FAILED"
  | "INVALID_REQUEST"
  | "REGION_INACTIVE"
  | "UNKNOWN";