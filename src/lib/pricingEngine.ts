// src/lib/pricingEngine.ts
//
// Computes a full FareBreakdown from route data, vehicle type, and rider count.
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

interface PricingInput {
  ride_class:        RideClass;
  trip_type:         TripType;
  vehicle_model:     VehicleModel;
  total_columns:     number;
  seats_per_column:  number;
  seat_count:        number;
  distance_m:        number;
  duration_s:        number;
  surge_multiplier:  number;          // 1.0 = no surge; sourced from regional_settings
  stationary_minutes: number;         // 0 unless traffic trigger fired
  is_first_trip_of_day: boolean;      // controls whether daily lease is deducted
  promo_discount_kobo?: number;       // optional promo reduction (pre-validated)
}

// ── Internal helpers ─────────────────────────────────────────────────────────

function baseKey(ride_class: RideClass, trip_type: TripType): string {
  return `${ride_class}_${trip_type}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Distance charge: per-metre rate × distance, split proportionally across seats
function distanceCharge(
  ride_class: RideClass,
  distance_m: number,
  seat_count: number,
  max_seats: number
): number {
  const gross = Math.round(PER_METRE_RATE[ride_class] * distance_m);
  // For SHARED bookings, rider only pays their seat fraction
  const seat_fraction = seat_count / Math.max(1, max_seats);
  return Math.round(gross * seat_fraction);
}

// Traffic penalty: only billed past the threshold window
function trafficPenalty(stationary_minutes: number): number {
  const billable = Math.max(0, stationary_minutes - TRAFFIC_THRESHOLD_MINUTES);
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

  // 2. Base fare from matrix
  const base_fare_pence = BASE_FARE[baseKey(ride_class, trip_type)] ?? nairaToKobo(500);

  // 3. Distance component
  const distance_charge_pence = distanceCharge(
    ride_class,
    distance_m,
    seat_count,
    max_seats
  );

  // 4. Time component (₦2.50/second — nominal, keeps meter running while in motion)
  const time_charge_pence = Math.round((input.duration_s / 60) * nairaToKobo(2.5));

  // 5. Traffic penalty
  const traffic_penalty_pence = trafficPenalty(stationary_minutes);

  // 6. Raw subtotal before surge
  const raw_subtotal =
    base_fare_pence +
    distance_charge_pence +
    time_charge_pence +
    traffic_penalty_pence;

  // 7. Apply surge (clamped at configured ceiling)
  const clamped_surge = clamp(surge_multiplier, 1.0, 3.0);
  let subtotal_pence = Math.round(raw_subtotal * clamped_surge);

  // 8. Apply promo discount (never below zero)
  subtotal_pence = Math.max(0, subtotal_pence - promo_discount_kobo);

  // ── Platform deductions (from driver gross, invisible to rider) ──────────
  const app_fee_pence         = Math.round(subtotal_pence * APP_FEE_RATE);
  const maintenance_fee_pence = Math.round(subtotal_pence * MAINTENANCE_FEE_RATE);
  const daily_lease_pence     = is_first_trip_of_day ? DAILY_LEASE_KOBO : 0;

  // ── Rider surcharges (added on top) ──────────────────────────────────────
  const booking_fee_pence = Math.round(subtotal_pence * BOOKING_FEE_RATE);
  const vat_pence         = Math.round(app_fee_pence  * VAT_RATE);  // VAT on app fee per FIRS
  const rif_levy_pence    = RIF_LEVY_KOBO;
  const union_levy_pence  = UNION_LEVY_KOBO;

  // ── Final amounts ─────────────────────────────────────────────────────────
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

// ── Traffic trigger handler ───────────────────────────────────────────────────
// Called when the driver app emits a stationary event mid-trip.
// Returns the additional kobo to charge and append to the booking's live fare.
export function computeTrafficSurcharge(stationary_minutes: number): number {
  return trafficPenalty(stationary_minutes);
}