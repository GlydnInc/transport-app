// src/lib/constants.ts
//
// Single source of truth for every rate, levy, and fleet rule in GLYDN V2.1.
// Import from here — never hardcode a figure elsewhere.

import type { LoyaltyTier, VehicleModel } from "@/types/booking";

// ── Monetary base unit ───────────────────────────────────────────────────────
// All money is stored and computed in kobo (1 NGN = 100 kobo).
// Use these helpers at boundaries only — the engine stays in integers throughout.
export const KOBO_PER_NAIRA = 100;
export const nairaToKobo = (n: number) => Math.round(n * KOBO_PER_NAIRA);
export const koboToNaira = (k: number) => k / KOBO_PER_NAIRA;

// ── Platform deduction rates (applied to driver gross, not charged to rider) ─
export const APP_FEE_RATE         = 0.15;   // 15%
export const MAINTENANCE_FEE_RATE = 0.03;   // 3%
export const DAILY_LEASE_KOBO      = nairaToKobo(22_000);  // ₦22,000

// ── Rider surcharges (added on top of subtotal) ──────────────────────────────
export const BOOKING_FEE_RATE     = 0.05;   // 5% of subtotal
export const VAT_RATE             = 0.075;  // 7.5% — applied to app fee only, per FIRS
export const RIF_LEVY_KOBO        = nairaToKobo(20);   // ₦20 flat
export const UNION_LEVY_KOBO      = nairaToKobo(50);   // ₦50 flat

// ── Traffic trigger ──────────────────────────────────────────────────────────
export const TRAFFIC_THRESHOLD_MINUTES  = 5;                     // stationary window before billing
export const TRAFFIC_RATE_PER_MIN_KOBO  = nairaToKobo(25);       // ₦25 per minute

// ── Base fare matrix (kobo) ──────────────────────────────────────────────────
export const BASE_FARE: Record<string, number> = {
  BUS_LINEAR:   nairaToKobo(500),
  BUS_CURVY:    nairaToKobo(650),
  CAR_LINEAR:   nairaToKobo(1_200),
  CAR_CURVY:    nairaToKobo(1_500),
};

// ── Per-km rates (kobo per metre, applied to distance_m) ────────────────────
export const PER_METRE_RATE: Record<string, number> = {
  BUS: nairaToKobo(8)  / 1000,   // ₦8/km → kobo/m
  CAR: nairaToKobo(25) / 1000,   // ₦25/km → kobo/m
};

// ── Surge configuration ──────────────────────────────────────────────────────
export const SURGE_MAX_MULTIPLIER = 3.0;
export const SURGE_DEMAND_THRESHOLD = 80;   // % demand above which surge applies

// ── Fleet seat rules ─────────────────────────────────────────────────────────
// Sienna and SUV: -1 per column (premium spacing). Other vehicles: full capacity.
export const PREMIUM_MODELS: VehicleModel[] = ["SIENNA", "SUV"];

export function usableSeatsForVehicle(
  model: VehicleModel,
  totalColumns: number,
  seatsPerColumn: number
): number {
  const reduction = PREMIUM_MODELS.includes(model) ? 1 : 0;
  return totalColumns * Math.max(1, seatsPerColumn - reduction);
}

// ── Loyalty tier → priority rank (higher = better match priority) ────────────
export const TIER_PRIORITY: Record<LoyaltyTier, number> = {
  BRONZE:   1,
  SILVER:   2,
  GOLD:     3,
  DIAMOND:  4,
  PLATINUM: 5,
};

// ── Minimum wallet balance required before booking is allowed ────────────────
// Must cover estimated fare + all surcharges + ₦500 buffer.
export const WALLET_BUFFER_KOBO = nairaToKobo(500);

// ── Region defaults ───────────────────────────────────────────────────────────
export const DEFAULT_REGION = "NG-LA";