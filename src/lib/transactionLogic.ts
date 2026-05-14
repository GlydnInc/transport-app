// src/lib/transactionLogic.ts
//
// All Supabase money movements live here and nowhere else.
// Every function that touches wallet or escrow balances must go through
// the server-side RPCs defined in the SQL schema — never raw UPDATE statements
// from the client, which would bypass RLS and the atomic balance checks.

import { createClient } from "@/lib/supabase/server";
import type { FareBreakdown, ResolvedBooking } from "@/types/booking";

// ── Types ────────────────────────────────────────────────────────────────────

interface EscrowHoldParams {
  passenger_id:   string;
  booking_id:     string;
  amount_kobo:    number;
  idempotency_key: string;
}

interface EscrowReleaseParams {
  passenger_id:   string;
  driver_id:      string;
  booking_id:     string;
  amount_kobo:    number;
  fee_kobo:       number;
  idempotency_key: string;
}

interface EscrowRefundParams {
  passenger_id:   string;
  booking_id:     string;
  amount_kobo:    number;
  idempotency_key: string;
}

interface TransactionResult {
  ok:    boolean;
  error?: string;
}

// ── Escrow Hold ───────────────────────────────────────────────────────────────
// Moves `amount_kobo` from rider wallet → escrow_balance atomically via the
// `escrow_hold` RPC defined in the Supabase schema. On duplicate idempotency_key
// Postgres raises a unique-constraint error which we surface as ok: false so the
// caller can return the existing booking ID without double-charging.

export async function holdEscrow(
  params: EscrowHoldParams
): Promise<TransactionResult> {
  const supabase = createClient();

  const { error } = await supabase.rpc("escrow_hold", {
    p_profile_id:   params.passenger_id,
    p_booking_id:   params.booking_id,
    p_amount_pence: params.amount_kobo,
    p_idempotency:  params.idempotency_key,
  });

  if (error) {
    // INSUFFICIENT_FUNDS is raised explicitly in the RPC — expose it clearly
    const isInsufficientFunds = error.message?.includes("INSUFFICIENT_FUNDS");
    return {
      ok: false,
      error: isInsufficientFunds
        ? "INSUFFICIENT_FUNDS"
        : error.message ?? "ESCROW_HOLD_FAILED",
    };
  }

  return { ok: true };
}

// ── Escrow Release ─────────────────────────────────────────────────────────
// Called on trip completion. Splits the held amount: driver receives net,
// platform fee is retained. Both legs are written as separate transaction rows
// inside the RPC for a clean audit trail.

export async function releaseEscrow(
  params: EscrowReleaseParams
): Promise<TransactionResult> {
  const supabase = createClient();

  const { error } = await supabase.rpc("escrow_release", {
    p_passenger_id: params.passenger_id,
    p_driver_id:    params.driver_id,
    p_booking_id:   params.booking_id,
    p_amount_pence: params.amount_kobo,
    p_fee_pence:    params.fee_kobo,
    p_idempotency:  params.idempotency_key,
  });

  if (error) {
    return { ok: false, error: error.message ?? "ESCROW_RELEASE_FAILED" };
  }

  return { ok: true };
}

// ── Escrow Refund ─────────────────────────────────────────────────────────
// Returns held funds to the rider wallet on cancellation or dispute resolution.

export async function refundEscrow(
  params: EscrowRefundParams
): Promise<TransactionResult> {
  const supabase = createClient();

  const { error } = await supabase.rpc("escrow_refund", {
    p_passenger_id: params.passenger_id,
    p_booking_id:   params.booking_id,
    p_amount_pence: params.amount_kobo,
    p_idempotency:  params.idempotency_key,
  });

  if (error) {
    return { ok: false, error: error.message ?? "ESCROW_REFUND_FAILED" };
  }

  return { ok: true };
}

// ── Persist booking row ───────────────────────────────────────────────────────
// Writes the resolved booking to public.bookings.
// Called AFTER escrow is confirmed — never before.

export async function persistBooking(
  booking: ResolvedBooking
): Promise<TransactionResult> {
  const supabase = createClient();

  const { error } = await supabase.from("bookings").insert({
    id:                   booking.id,
    passenger_id:         booking.passenger_id,
    driver_id:            booking.driver_id,
    status:               booking.status,
    ride_class:           booking.ride_class,
    trip_type:            booking.trip_type,
    category:             booking.category,
    seat_count:           booking.seat_count,
    max_seats:            booking.max_seats,
    origin_label:         booking.route.origin_label,
    origin_lat:           booking.route.origin_lat,
    origin_lng:           booking.route.origin_lng,
    destination_label:    booking.route.destination_label,
    destination_lat:      booking.route.destination_lat,
    destination_lng:      booking.route.destination_lng,
    polyline:             booking.route.polyline,
    estimated_distance_m: booking.route.distance_m,
    estimated_duration_s: booking.route.duration_s,
    base_fare_pence:      booking.fare.base_fare_pence,
    surge_multiplier:     booking.fare.surge_multiplier,
    platform_fee_pence:   booking.fare.platform_net_pence,
    total_fare_pence:     booking.fare.total_rider_pence,
    loyalty_points_earned: 0,   // awarded post-completion by a separate trigger
    region_code:          booking.region_code,
    scheduled_pickup_at:  booking.scheduled_at ?? null,
    promo_code:           booking.promo_code   ?? null,
    notes:                booking.notes        ?? null,
  });

  if (error) {
    return { ok: false, error: error.message ?? "BOOKING_INSERT_FAILED" };
  }

  return { ok: true };
}

// ── Check whether daily lease has already been collected today ────────────────
// Queries the transactions table for an ESCROW_HOLD with a daily_lease amount
// for this driver on today's calendar date (Lagos UTC+1).

export async function hasCollectedDailyLeaseToday(
  driver_id: string
): Promise<boolean> {
  const supabase = createClient();

  // Lagos is UTC+1; compute today's date in that zone
  const lagosOffset = 60;
  const now = new Date(Date.now() + lagosOffset * 60_000);
  const todayStr = now.toISOString().slice(0, 10); // "YYYY-MM-DD"

  const { data, error } = await supabase
    .from("transactions")
    .select("id")
    .eq("profile_id", driver_id)
    .eq("transaction_type", "ESCROW_HOLD")
    .gte("created_at", `${todayStr}T00:00:00+01:00`)
    .lte("created_at", `${todayStr}T23:59:59+01:00`)
    .limit(1);

  if (error || !data) return false;
  return data.length > 0;
}

// ── Wallet balance check ─────────────────────────────────────────────────────
// Reads the live wallet balance for a profile. Used to pre-validate before the
// RPC call so we can return a clean error without hitting the DB transaction.

export async function getWalletBalance(profile_id: string): Promise<number> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("wallet_balance_pence")
    .eq("id", profile_id)
    .single();

  if (error || !data) return -1;
  return data.wallet_balance_pence;
}