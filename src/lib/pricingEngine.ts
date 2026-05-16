// src/lib/pricingEngine.ts
//
// Computes a full FareBreakdown from route data, vehicle type, and rider count.
// Upgraded to accept dynamic system parameter overrides directly from the Admin Engine.
// Pure functions only — no I/O, no Supabase calls. Fully testable in isolation.

import type { FareBreakdown, RideClass, TripType, VehicleModel } from "@/types/booking";
import {
  nairaToKobo,
  APP_FEE_RATE,
  MAINTENANCE_FEE_RATE,
  DAILY_LEASE_KOBO,
  BOOKING_FEE_RATE,
  VAT_RATE,
  RIF_LEVY_KOBO,
  UNION_LEVY_KOBO,
  TRAFFIC_THRESHOLD_MINUTES,
  TRAFFIC_RATE_PER_MIN_KOBO,
  BASE_FARE,
  PER_METRE_RATE,
  usableSeatsForVehicle,
} from "./constants";

// Dynamic adjustments structure from the Admin/CRM console
interface AdminOverrides {
  custom_base_fare_kobo?: number;
  custom_commission_rate?: number; // scale: 0.0 to 1.0 (e.g., 0.145)
  custom_daily_lease_kobo?: number;
  custom_rif_levy_kobo?: number;
  custom_rider_discount_pct?: number; // scale: 0 to 100
  custom_stationary_threshold_min?: number;
}

interface PricingInput {
  ride_class:          RideClass;
  trip_type:           TripType;
  vehicle_model:       VehicleModel;
  total_columns:       number;
  seats_per_column:    number;
  seat_count:          number;
  distance_m:          number;
  duration_s:          number;
  surge_multiplier:    number;          // 1.0 = no surge
  stationary_minutes:  number;          // 0 unless traffic trigger fired
  is_first_trip_of_day: boolean;       // controls whether daily lease is deducted
  promo_discount_kobo?: number;        // optional promo reduction
  admin_overrides?:    AdminOverrides;  // Central Admin workspace injector hook
}

// ── Internal helpers ─────────────────────────────────────────────────────────

function baseKey(ride_class: RideClass, trip_type: TripType): string {
  return `${ride_class}_${trip_type}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function distanceCharge(
  ride_class: RideClass,
  distance_m: number,
  seat_count: number,
  max_seats: number
): number {
  const gross = Math.round(PER_METRE_RATE[ride_class] * distance_m);
  const seat_fraction = seat_count / Math.max(1, max_seats);
  return Math.round(gross * seat_fraction);
}

function trafficPenalty(stationary_minutes: number, threshold_mins: number): number {
  const billable = Math.max(0, stationary_minutes - threshold_mins);
  return billable * TRAFFIC_RATE_PER_MIN_KOBO;
}

// ── Main export ──────────────────────────────────────────────────────────────

export function computeFare(input: PricingInput): FareBreakdown {
  const {
    ride_class,
    trip_type,
    vehicle_model,
    total_columns,
    seats_per_column,
    seat_count,
    distance_m,
    surge_multiplier,
    stationary_minutes,
    is_first_trip_of_day,
    promo_discount_kobo = 0,
    admin_overrides = {},
  } = input;

  // 1. Usable seats after Sienna/SUV -1-per-column rule
  const max_seats = usableSeatsForVehicle(
    vehicle_model,
    total_columns,
    seats_per_column
  );

  if (seat_count > max_seats) {
    throw new RangeError(
      `Requested ${seat_count} seats but vehicle only has ${max_seats} usable seats.`
    );
  }

  // 2. Base fare (Fallback to constant if override absent)
  const base_fare_pence = admin_overrides.custom_base_fare_kobo ?? 
    (BASE_FARE[baseKey(ride_class, trip_type)] ?? nairaToKobo(500));

  // 3. Distance component
  const distance_charge_pence = distanceCharge(
    ride_class,
    distance_m,
    seat_count,
    max_seats
  );

  // 4. Time component (₦2.50/second)
  const time_charge_pence = Math.round((input.duration_s / 60) * nairaToKobo(2.5));

  // 5. Traffic penalty with adjustable threshold limits
  const traffic_threshold = admin_overrides.custom_stationary_threshold_min ?? TRAFFIC_THRESHOLD_MINUTES;
  const traffic_penalty_pence = trafficPenalty(stationary_minutes, traffic_threshold);

  // 6. Raw subtotal before surge adjustments
  const raw_subtotal =
    base_fare_pence +
    distance_charge_pence +
    time_charge_pence +
    traffic_penalty_pence;

  // 7. Apply surge
  const clamped_surge = clamp(surge_multiplier, 1.0, 3.0);
  let subtotal_pence = Math.round(raw_subtotal * clamped_surge);

  // 8. Apply dynamic rider account level discounts if configured
  if (admin_overrides.custom_rider_discount_pct && admin_overrides.custom_rider_discount_pct > 0) {
    const discountFactor = (100 - admin_overrides.custom_rider_discount_pct) / 100;
    subtotal_pence = Math.round(subtotal_pence * discountFactor);
  }

  // 9. Apply promo discount (never below zero)
  subtotal_pence = Math.max(0, subtotal_pence - promo_discount_kobo);

  // ── Platform deductions (Dynamically scalable per driver asset class) ──
  const dynamic_commission_rate = admin_overrides.custom_commission_rate ?? APP_FEE_RATE;
  const app_fee_pence         = Math.round(subtotal_pence * dynamic_commission_rate);
  const maintenance_fee_pence = Math.round(subtotal_pence * MAINTENANCE_FEE_RATE);
  
  // Custom vehicle-specific daily lease adjustments loaded live from panel arrays
  const daily_lease_pence     = is_first_trip_of_day 
    ? (admin_overrides.custom_daily_lease_kobo ?? DAILY_LEASE_KOBO) 
    : 0;

  // ── Rider surcharges ──────────────────────────────────────
  const booking_fee_pence = Math.round(subtotal_pence * BOOKING_FEE_RATE);
  const vat_pence         = Math.round(app_fee_pence * VAT_RATE); 
  const rif_levy_pence    = admin_overrides.custom_rif_levy_kobo ?? RIF_LEVY_KOBO;
  const union_levy_pence  = UNION_LEVY_KOBO;

  // ── Final calculations ─────────────────────────────────────────────────────────
  const total_rider_pence =
    subtotal_pence +
    booking_fee_pence +
    vat_pence +
    rif_levy_pence +
    union_levy_pence;

  const platform_net_pence =
    app_fee_pence +
    maintenance_fee_pence +
    booking_fee_pence +
    vat_pence +
    rif_levy_pence +
    union_levy_pence +
    daily_lease_pence;

  const driver_net_pence = Math.max(
    0,
    subtotal_pence - app_fee_pence - maintenance_fee_pence - daily_lease_pence
  );

  return {
    base_fare_pence,
    distance_charge_pence,
    time_charge_pence,
    surge_multiplier: clamped_surge,
    traffic_penalty_pence,
    subtotal_pence,
    app_fee_pence,
    maintenance_fee_pence,
    daily_lease_pence,
    booking_fee_pence,
    vat_pence,
    rif_levy_pence,
    union_levy_pence,
    total_rider_pence,
    driver_net_pence,
    platform_net_pence,
  };
}

export function computeTrafficSurcharge(stationary_minutes: number): number {
  return stationary_minutes * TRAFFIC_RATE_PER_MIN_KOBO;
}
