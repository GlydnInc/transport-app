// src/types/booking.ts

export type LoyaltyTier = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM";
export type KycStatus   = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED" | "SUSPENDED";
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED";
export type RideClass       = "BUS" | "CAR";
export type TripType        = "LINEAR" | "CURVY";
export type BookingCategory = "SHARED" | "CHARTER";
export type VehicleModel    = "SIENNA" | "SUV" | "SEDAN" | "BUS_MINI" | "BUS_MAXI";
export type MapProvider     = "MAPLIBRE" | "GOOGLE";

// ── Rider / Driver profile shape (partial — only fields used here) ────────────
export interface GlydnProfile {
  id:                  string;
  full_name:           string;
  kyc_status:          KycStatus;
  loyalty_tier:        LoyaltyTier;
  wallet_balance_pence: number;   // kobo — integer
  escrow_balance_pence: number;
  is_driver:           boolean;
  region_code:         string;
  currency:            string;
}

// ── Raw route data coming from MapLibre / Google fallback ────────────────────
export interface RouteSnapshot {
  origin_label:       string;
  origin_lat:         number;
  origin_lng:         number;
  destination_label:  string;
  destination_lat:    number;
  destination_lng:    number;
  distance_m:         number;   // metres
  duration_s:         number;   // seconds
  polyline:           string;
  map_provider:       MapProvider;
}

// ── Vehicle / fleet descriptor ───────────────────────────────────────────────
export interface FleetVehicle {
  id:               string;
  driver_id:        string;
  model:            VehicleModel;
  plate:            string;
  total_columns:    number;
  seats_per_column: number;     // gross — engine applies -1 per column for Sienna/SUV
  ride_class:       RideClass;
  region_code:      string;
}

// ── Structured fare breakdown (all amounts in kobo / pence integers) ─────────
export interface FareBreakdown {
  base_fare_pence:          number;
  distance_charge_pence:    number;
  time_charge_pence:        number;
  surge_multiplier:         number;
  traffic_penalty_pence:    number;   // ₦25/min × stationary minutes
  subtotal_pence:           number;

  // Deductions retained by platform (not charged to rider)
  app_fee_pence:            number;   // 15% of subtotal
  maintenance_fee_pence:    number;   // 3% of subtotal
  daily_lease_pence:        number;   // ₦15,000 if first transaction of calendar day

  // Surcharges added on top for rider
  booking_fee_pence:        number;   // 5% of subtotal
  vat_pence:                number;   // 7.5% of app_fee only
  rif_levy_pence:           number;   // flat ₦20
  union_levy_pence:         number;   // flat ₦50

  total_rider_pence:        number;   // what leaves rider wallet → escrow
  driver_net_pence:         number;   // what driver receives on release
  platform_net_pence:       number;   // platform keeps
}

// ── Booking request submitted by rider ───────────────────────────────────────
export interface BookingRequest {
  passenger_id:   string;
  vehicle_id:     string;
  seat_count:     number;
  ride_class:     RideClass;
  trip_type:      TripType;
  category:       BookingCategory;
  route:          RouteSnapshot;
  scheduled_at?:  string;           // ISO — null = immediate
  promo_code?:    string;
  notes?:         string;
}

// ── Validated, enriched booking ready for persistence ───────────────────────
export interface ResolvedBooking {
  id:              string;
  passenger_id:    string;
  driver_id:       string;
  vehicle_id:      string;
  status:          BookingStatus;
  ride_class:      RideClass;
  trip_type:       TripType;
  category:        BookingCategory;
  seat_count:      number;
  max_seats:       number;
  route:           RouteSnapshot;
  fare:            FareBreakdown;
  region_code:     string;
  created_at:      string;
  scheduled_at?:   string;
  promo_code?:     string;
  notes?:          string;
}

// ── Traffic trigger event (emitted by driver app) ────────────────────────────
export interface TrafficEvent {
  booking_id:          string;
  stationary_minutes:  number;
  triggered_at:        string;   // ISO
}

// ── Server Action response shape ─────────────────────────────────────────────
export type BookingActionResult =
  | { success: true;  booking: ResolvedBooking; fare: FareBreakdown }
  | { success: false; code: BookingErrorCode; message: string };

export type BookingErrorCode =
  | "KYC_NOT_VERIFIED"
  | "INSUFFICIENT_FUNDS"
  | "NO_DRIVER_MATCH"
  | "VEHICLE_FULL"
  | "ESCROW_FAILED"
  | "INVALID_REQUEST"
  | "REGION_INACTIVE"
  | "UNKNOWN";