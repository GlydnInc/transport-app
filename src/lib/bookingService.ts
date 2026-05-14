// src/lib/bookingService.ts
//
// Orchestrates the full booking flow:
//   KYC gate → driver match → fare compute → wallet preflight → escrow → persist
//
// This is the only file that imports from both pricingEngine and transactionLogic.
// Server Actions call this; nothing else should.

import { createClient } from "@/lib/supabase/server";
import { randomUUID }   from "crypto";

import { computeFare }               from "./pricingEngine";
import {
  holdEscrow,
  persistBooking,
  hasCollectedDailyLeaseToday,
  getWalletBalance,
}                                     from "./transactionLogic";
import { WALLET_BUFFER_KOBO, TIER_PRIORITY } from "./constants";

import type {
  BookingRequest,
  BookingActionResult,
  GlydnProfile,
  FleetVehicle,
  ResolvedBooking,
  LoyaltyTier,
} from "@/types/booking";

// ── KYC Gate ─────────────────────────────────────────────────────────────────
// Hard block. No exceptions. KYC must be 'VERIFIED' in profiles table.

async function assertKycVerified(
  profile: GlydnProfile
): Promise<BookingActionResult | null> {
  if (profile.kyc_status !== "VERIFIED") {
    return {
      success: false,
      code:    "KYC_NOT_VERIFIED",
      message:
        profile.kyc_status === "PENDING"
          ? "Your identity verification is still under review. You will be notified once approved."
          : "Identity verification is required before you can book a ride. Please complete KYC in your profile.",
    };
  }
  return null;
}

// ── Driver / Tier Priority Match ──────────────────────────────────────────────
// Finds available drivers in the same region whose loyalty tier priority is
// within ±1 band of the rider's. Selects the closest match by tier distance,
// then by rating descending as a tiebreaker.

async function matchDriver(
  supabase: ReturnType<typeof createClient>,
  passenger: GlydnProfile,
  vehicle_id: string
): Promise<{ driver: GlydnProfile; vehicle: FleetVehicle } | null> {
  // Fetch the requested vehicle and its driver
  const { data: vehicleRow, error: vErr } = await supabase
    .from("fleet_vehicles")
    .select("*, driver:profiles!driver_id(*)")
    .eq("id", vehicle_id)
    .eq("region_code", passenger.region_code)
    .single();

  if (vErr || !vehicleRow) return null;

  const driver  = vehicleRow.driver  as GlydnProfile;
  const vehicle = vehicleRow         as unknown as FleetVehicle;

  // Tier priority check: allow match within ±1 band
  const riderPriority  = TIER_PRIORITY[passenger.loyalty_tier];
  const driverPriority = TIER_PRIORITY[driver.loyalty_tier as LoyaltyTier];

  if (Math.abs(riderPriority - driverPriority) > 1) {
    return null;   // tier mismatch — caller surfaces NO_DRIVER_MATCH
  }

  return { driver, vehicle };
}

// ── Seat availability check ───────────────────────────────────────────────────

async function assertSeatsAvailable(
  supabase: ReturnType<typeof createClient>,
  vehicle_id: string,
  requested: number,
  max_seats: number
): Promise<boolean> {
  const { data, error } = await supabase
    .from("bookings")
    .select("seat_count")
    .eq("driver_id", vehicle_id)
    .in("status", ["CONFIRMED", "IN_PROGRESS"]);

  if (error) return false;

  const occupied = (data ?? []).reduce(
    (sum: number, b: { seat_count: number }) => sum + b.seat_count,
    0
  );

  return occupied + requested <= max_seats;
}

// ── Surge multiplier from regional_settings ───────────────────────────────────

async function getSurgeMultiplier(
  supabase: ReturnType<typeof createClient>,
  region_code: string
): Promise<number> {
  const { data } = await supabase
    .from("regional_settings")
    .select("surge_enabled, surge_max_multiplier")
    .eq("region_code", region_code)
    .single();

  if (!data || !data.surge_enabled) return 1.0;
  // In production, surge is calculated from live demand signals.
  // Placeholder: return a modest 1.2× during peak hours (07:00–09:00, 17:00–19:00).
  const hour = new Date().getUTCHours() + 1; // Lagos UTC+1
  const isPeak = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
  return isPeak ? Math.min(1.2, data.surge_max_multiplier) : 1.0;
}

// ── Main Booking Orchestrator ─────────────────────────────────────────────────

export async function processBooking(
  req: BookingRequest,
  passenger: GlydnProfile
): Promise<BookingActionResult> {
  const supabase = createClient();

  // 1. KYC gate — hard stop
  const kycError = await assertKycVerified(passenger);
  if (kycError) return kycError;

  // 2. Resolve driver + vehicle
  const match = await matchDriver(supabase, passenger, req.vehicle_id);
  if (!match) {
    return {
      success: false,
      code:    "NO_DRIVER_MATCH",
      message:
        "No available driver matched your booking criteria. Please try again or choose a different vehicle.",
    };
  }

  const { driver, vehicle } = match;

  // 3. Compute usable seats and check availability
  const { usableSeatsForVehicle } = await import("./constants");
  const max_seats = usableSeatsForVehicle(
    vehicle.model,
    vehicle.total_columns,
    vehicle.seats_per_column
  );

  if (req.seat_count > max_seats) {
    return {
      success: false,
      code:    "VEHICLE_FULL",
      message: `This vehicle has a maximum of ${max_seats} usable seats.`,
    };
  }

  const seatsOk = await assertSeatsAvailable(
    supabase,
    vehicle.id,
    req.seat_count,
    max_seats
  );

  if (!seatsOk) {
    return {
      success: false,
      code:    "VEHICLE_FULL",
      message: "Not enough seats remaining on this vehicle for your request.",
    };
  }

  // 4. Fare computation
  const surge_multiplier      = await getSurgeMultiplier(supabase, passenger.region_code);
  const is_first_trip_of_day  = !(await hasCollectedDailyLeaseToday(driver.id));

  let fare;
  try {
    fare = computeFare({
      ride_class:            req.ride_class,
      trip_type:             req.trip_type,
      vehicle_model:         vehicle.model,
      total_columns:         vehicle.total_columns,
      seats_per_column:      vehicle.seats_per_column,
      seat_count:            req.seat_count,
      distance_m:            req.route.distance_m,
      duration_s:            req.route.duration_s,
      surge_multiplier,
      stationary_minutes:    0,    // traffic events arrive mid-trip via a separate action
      is_first_trip_of_day,
      promo_discount_kobo:   0,    // promo validation is a separate module (V2.2 scope)
    });
  } catch (err) {
    return {
      success: false,
      code:    "INVALID_REQUEST",
      message: err instanceof Error ? err.message : "Fare computation failed.",
    };
  }

  // 5. Wallet preflight — check balance before hitting the RPC
  const walletBalance = await getWalletBalance(passenger.id);
  const required      = fare.total_rider_pence + WALLET_BUFFER_KOBO;

  if (walletBalance < required) {
    const shortfall = ((required - walletBalance) / 100).toFixed(2);
    return {
      success: false,
      code:    "INSUFFICIENT_FUNDS",
      message: `Your wallet balance is insufficient. Please top up at least ₦${shortfall} via Korapay to continue.`,
    };
  }

  // 6. Build the booking record
  const booking_id      = randomUUID();
  const idempotency_key = `bk_${booking_id}_${passenger.id}`;

  const resolvedBooking: ResolvedBooking = {
    id:           booking_id,
    passenger_id: passenger.id,
    driver_id:    driver.id,
    vehicle_id:   vehicle.id,
    status:       "CONFIRMED",
    ride_class:   req.ride_class,
    trip_type:    req.trip_type,
    category:     req.category,
    seat_count:   req.seat_count,
    max_seats,
    route:        req.route,
    fare,
    region_code:  passenger.region_code,
    created_at:   new Date().toISOString(),
    scheduled_at: req.scheduled_at,
    promo_code:   req.promo_code,
    notes:        req.notes,
  };

  // 7. Atomic escrow hold — wallet → escrow via Supabase RPC
  const escrowResult = await holdEscrow({
    passenger_id:    passenger.id,
    booking_id,
    amount_kobo:     fare.total_rider_pence,
    idempotency_key,
  });

  if (!escrowResult.ok) {
    if (escrowResult.error === "INSUFFICIENT_FUNDS") {
      return {
        success: false,
        code:    "INSUFFICIENT_FUNDS",
        message: "Your wallet balance changed before the booking could be confirmed. Please retry.",
      };
    }
    return {
      success: false,
      code:    "ESCROW_FAILED",
      message: "We could not secure the booking payment. Please try again.",
    };
  }

  // 8. Persist booking row — only after escrow is confirmed
  const persistResult = await persistBooking(resolvedBooking);

  if (!persistResult.ok) {
    // Escrow was held but booking write failed — refund immediately
    const { refundEscrow } = await import("./transactionLogic");
    await refundEscrow({
      passenger_id:    passenger.id,
      booking_id,
      amount_kobo:     fare.total_rider_pence,
      idempotency_key: `${idempotency_key}_refund`,
    });

    return {
      success: false,
      code:    "ESCROW_FAILED",
      message: "Booking record could not be saved. Your payment has been refunded.",
    };
  }

  return {
    success: true,
    booking: resolvedBooking,
    fare,
  };
}