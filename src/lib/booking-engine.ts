/**
 * booking-engine.ts
 * Booking Engine for Flight-Style Transport System
 *
 * Location: src/lib/booking-engine.ts
 *
 * Handles:
 *  - Baggage weight tiers & overage fees
 *  - Multiple stopovers with per-leg pricing
 *  - Booking state machine (DRAFT → CONFIRMED → ACTIVE → COMPLETED)
 *  - Fare calculation (base fare + stopover fees + baggage fees + surcharges)
 *  - Booking reference generation
 */

import type { RouteType } from "./logic";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type BookingStatus =
  | "DRAFT"
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

export type PassengerType = "ADULT" | "CHILD" | "INFANT";

export type BaggageTier =
  | "NONE"       // No checked baggage
  | "LIGHT"      // 0–7 kg
  | "STANDARD"   // 7.1–15 kg
  | "HEAVY"      // 15.1–25 kg
  | "OVERSIZED"; // 25.1–50 kg (special handling required)

export interface Passenger {
  id: string;
  type: PassengerType;
  firstName: string;
  lastName: string;
  /** ISO 8601 date string */
  dateOfBirth: string;
  kycVerified: boolean;
}

export interface BaggageItem {
  id: string;
  weightKg: number;
  tier: BaggageTier;
  description?: string;
  /** Calculated fee in pence (to avoid floating-point errors) */
  feePence: number;
}

export interface Stopover {
  id: string;
  locationName: string;
  address: string;
  /** ISO 8601 departure time from this stopover */
  scheduledDeparture: string;
  /** Duration in minutes the vehicle waits at this stop */
  waitMinutes: number;
  /** Extra fare charged for this stopover in pence */
  stopoverFeePence: number;
}

export interface BookingLeg {
  legNumber: number;
  originName: string;
  destinationName: string;
  routeType: RouteType;
  distanceKm: number;
  /** Base fare for this leg in pence */
  baseFarePence: number;
  stopovers: Stopover[];
  passengers: Passenger[];
  baggage: BaggageItem[];
}

export interface PriceSummary {
  baseFarePence: number;
  stopoverFeesPence: number;
  baggageFeesPence: number;
  /** Curvy route premium: 15% over Linear */
  routeSurchargePence: number;
  /** Peak hour surcharge: 20% if applicable */
  peakSurchargePence: number;
  subtotalPence: number;
  /** VAT at 20% */
  taxPence: number;
  totalPence: number;
  /** Human-readable formatted total e.g. "£14.80" */
  formattedTotal: string;
  /** Breakdown of each line item */
  lineItems: PriceLineItem[];
}

export interface PriceLineItem {
  label: string;
  amountPence: number;
  formattedAmount: string;
}

export interface Booking {
  bookingRef: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  legs: BookingLeg[];
  price: PriceSummary;
  /** ISO 8601 expiry — booking held for 15 minutes before payment */
  holdExpiresAt: string;
  notes?: string;
}

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────

/** Base fare per km in pence */
const BASE_FARE_PER_KM_PENCE = 45; // 45p/km

/** Minimum fare per booking in pence */
const MINIMUM_FARE_PENCE = 250; // £2.50

/** Curvy route premium (percentage as decimal) */
const CURVY_SURCHARGE_RATE = 0.15;

/** Peak hour surcharge rate */
const PEAK_SURCHARGE_RATE = 0.2;

/** VAT rate */
const VAT_RATE = 0.2;

/** Booking hold time in minutes */
const HOLD_MINUTES = 15;

/**
 * Baggage fee schedule in pence.
 * Based on weight tier — matches airline-style pricing.
 */
const BAGGAGE_FEES_PENCE: Record<BaggageTier, number> = {
  NONE: 0,
  LIGHT: 0,       // Free up to 7 kg
  STANDARD: 500,  // £5.00
  HEAVY: 1200,    // £12.00
  OVERSIZED: 2500, // £25.00
};

/**
 * Maximum allowed weight per tier in kg.
 */
const BAGGAGE_MAX_WEIGHT_KG: Record<BaggageTier, number> = {
  NONE: 0,
  LIGHT: 7,
  STANDARD: 15,
  HEAVY: 25,
  OVERSIZED: 50,
};

/** Per-kg overage fee in pence (charged beyond the tier max) */
const OVERAGE_FEE_PER_KG_PENCE = 150; // £1.50/kg

/** Default stopover fee in pence (if not specified per stop) */
const DEFAULT_STOPOVER_FEE_PENCE = 300; // £3.00

/** Child passenger discount (percentage off base fare) */
const CHILD_DISCOUNT_RATE = 0.5;

/** Infant passenger — no fare */
const INFANT_FARE_RATE = 0;

// ─────────────────────────────────────────────
// UTILITY: CURRENCY FORMAT
// ─────────────────────────────────────────────

export function formatPence(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(pence / 100);
}

// ─────────────────────────────────────────────
// UTILITY: BOOKING REFERENCE
// ─────────────────────────────────────────────

export function generateBookingRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No I, O, 0, 1
  let ref = "TS";
  for (let i = 0; i < 6; i++) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return ref;
}

// ─────────────────────────────────────────────
// BAGGAGE: DETERMINE TIER FROM WEIGHT
// ─────────────────────────────────────────────

export function determineBaggageTier(weightKg: number): BaggageTier {
  if (weightKg <= 0) return "NONE";
  if (weightKg <= BAGGAGE_MAX_WEIGHT_KG.LIGHT) return "LIGHT";
  if (weightKg <= BAGGAGE_MAX_WEIGHT_KG.STANDARD) return "STANDARD";
  if (weightKg <= BAGGAGE_MAX_WEIGHT_KG.HEAVY) return "HEAVY";
  if (weightKg <= BAGGAGE_MAX_WEIGHT_KG.OVERSIZED) return "OVERSIZED";
  throw new Error(
    `Baggage weight ${weightKg}kg exceeds the maximum allowed limit of ${BAGGAGE_MAX_WEIGHT_KG.OVERSIZED}kg.`
  );
}

// ─────────────────────────────────────────────
// BAGGAGE: CALCULATE FEE
// ─────────────────────────────────────────────

export function calculateBaggageFee(item: Omit<BaggageItem, "feePence" | "tier">): BaggageItem {
  const tier = determineBaggageTier(item.weightKg);
  const tierMax = BAGGAGE_MAX_WEIGHT_KG[tier];
  const baseFee = BAGGAGE_FEES_PENCE[tier];

  // Overage: charged per kg beyond the tier max
  const overageKg = Math.max(0, item.weightKg - tierMax);
  const overageFee = Math.round(overageKg * OVERAGE_FEE_PER_KG_PENCE);

  return {
    ...item,
    tier,
    feePence: baseFee + overageFee,
  };
}

// ─────────────────────────────────────────────
// FARE: CALCULATE LEG BASE FARE
// ─────────────────────────────────────────────

function legBaseFarePence(leg: BookingLeg): number {
  const rawFare = Math.max(
    MINIMUM_FARE_PENCE,
    Math.round(leg.distanceKm * BASE_FARE_PER_KM_PENCE)
  );

  // Apply passenger discounts
  const passengerMultiplier = leg.passengers.reduce((sum, p) => {
    if (p.type === "ADULT") return sum + 1;
    if (p.type === "CHILD") return sum + CHILD_DISCOUNT_RATE;
    return sum + INFANT_FARE_RATE; // INFANT
  }, 0);

  return Math.round(rawFare * Math.max(1, passengerMultiplier));
}

// ─────────────────────────────────────────────
// FARE: IS PEAK HOUR?
// ─────────────────────────────────────────────

function isPeakHour(isoDateString?: string): boolean {
  const date = isoDateString ? new Date(isoDateString) : new Date();
  const hour = date.getHours();
  return (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
}

// ─────────────────────────────────────────────
// MAIN: CALCULATE PRICE
// ─────────────────────────────────────────────

export function calculatePrice(
  legs: BookingLeg[],
  departureISO?: string
): PriceSummary {
  const lineItems: PriceLineItem[] = [];

  // ── Base fares per leg ───────────────────────
  let baseFarePence = 0;
  for (const leg of legs) {
    const fare = legBaseFarePence(leg);
    baseFarePence += fare;
    lineItems.push({
      label: `Base fare: ${leg.originName} → ${leg.destinationName}`,
      amountPence: fare,
      formattedAmount: formatPence(fare),
    });
  }

  // ── Stopover fees ────────────────────────────
  let stopoverFeesPence = 0;
  for (const leg of legs) {
    for (const stop of leg.stopovers) {
      const fee =
        stop.stopoverFeePence > 0
          ? stop.stopoverFeePence
          : DEFAULT_STOPOVER_FEE_PENCE;
      stopoverFeesPence += fee;
      lineItems.push({
        label: `Stopover: ${stop.locationName}`,
        amountPence: fee,
        formattedAmount: formatPence(fee),
      });
    }
  }

  // ── Baggage fees ─────────────────────────────
  let baggageFeesPence = 0;
  for (const leg of legs) {
    for (const bag of leg.baggage) {
      if (bag.feePence > 0) {
        baggageFeesPence += bag.feePence;
        lineItems.push({
          label: `Baggage (${bag.weightKg}kg – ${bag.tier})`,
          amountPence: bag.feePence,
          formattedAmount: formatPence(bag.feePence),
        });
      }
    }
  }

  // ── Route surcharge (Curvy) ──────────────────
  const curvyLegs = legs.filter((l) => l.routeType === "CURVY");
  let routeSurchargePence = 0;
  if (curvyLegs.length > 0) {
    const curvyBaseFare = curvyLegs.reduce(
      (s, l) => s + legBaseFarePence(l),
      0
    );
    routeSurchargePence = Math.round(curvyBaseFare * CURVY_SURCHARGE_RATE);
    lineItems.push({
      label: "Curvy route premium (street-to-street)",
      amountPence: routeSurchargePence,
      formattedAmount: formatPence(routeSurchargePence),
    });
  }

  // ── Peak surcharge ───────────────────────────
  let peakSurchargePence = 0;
  if (isPeakHour(departureISO)) {
    peakSurchargePence = Math.round(baseFarePence * PEAK_SURCHARGE_RATE);
    lineItems.push({
      label: "Peak hour surcharge",
      amountPence: peakSurchargePence,
      formattedAmount: formatPence(peakSurchargePence),
    });
  }

  // ── Subtotal + Tax ───────────────────────────
  const subtotalPence =
    baseFarePence +
    stopoverFeesPence +
    baggageFeesPence +
    routeSurchargePence +
    peakSurchargePence;

  const taxPence = Math.round(subtotalPence * VAT_RATE);
  const totalPence = subtotalPence + taxPence;

  lineItems.push({
    label: "VAT (20%)",
    amountPence: taxPence,
    formattedAmount: formatPence(taxPence),
  });

  return {
    baseFarePence,
    stopoverFeesPence,
    baggageFeesPence,
    routeSurchargePence,
    peakSurchargePence,
    subtotalPence,
    taxPence,
    totalPence,
    formattedTotal: formatPence(totalPence),
    lineItems,
  };
}

// ─────────────────────────────────────────────
// MAIN: CREATE BOOKING
// ─────────────────────────────────────────────

export function createBooking(
  legs: BookingLeg[],
  departureISO?: string,
  notes?: string
): Booking {
  if (legs.length === 0) {
    throw new Error("A booking must have at least one leg.");
  }

  const now = new Date();
  const holdExpiresAt = new Date(now.getTime() + HOLD_MINUTES * 60_000);

  const price = calculatePrice(legs, departureISO);

  return {
    bookingRef: generateBookingRef(),
    status: "DRAFT",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    legs,
    price,
    holdExpiresAt: holdExpiresAt.toISOString(),
    notes,
  };
}

// ─────────────────────────────────────────────
// STATE MACHINE: ADVANCE BOOKING STATUS
// ─────────────────────────────────────────────

const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  DRAFT: ["PENDING_PAYMENT", "CANCELLED"],
  PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["ACTIVE", "CANCELLED"],
  ACTIVE: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function advanceBookingStatus(
  booking: Booking,
  newStatus: BookingStatus
): Booking {
  const allowed = VALID_TRANSITIONS[booking.status];
  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Invalid status transition: ${booking.status} → ${newStatus}. ` +
        `Allowed: ${allowed.join(", ") || "none"}`
    );
  }
  return {
    ...booking,
    status: newStatus,
    updatedAt: new Date().toISOString(),
  };
}

// ─────────────────────────────────────────────
// UTILITY: VALIDATE BOOKING
// ─────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateBooking(booking: Booking): ValidationResult {
  const errors: string[] = [];

  if (booking.legs.length === 0) {
    errors.push("Booking has no legs.");
  }

  for (const leg of booking.legs) {
    if (leg.passengers.length === 0) {
      errors.push(`Leg ${leg.legNumber} has no passengers.`);
    }

    // Ensure KYC verified for all adult passengers
    const unverifiedAdults = leg.passengers.filter(
      (p) => p.type === "ADULT" && !p.kycVerified
    );
    if (unverifiedAdults.length > 0) {
      errors.push(
        `Leg ${leg.legNumber}: ${unverifiedAdults.length} adult passenger(s) have not completed KYC verification.`
      );
    }

    // Check oversized bags are flagged correctly
    for (const bag of leg.baggage) {
      if (bag.weightKg > BAGGAGE_MAX_WEIGHT_KG.OVERSIZED) {
        errors.push(
          `Baggage item "${bag.id}" weighs ${bag.weightKg}kg which exceeds the 50kg maximum.`
        );
      }
    }
  }

  // Check hold hasn't expired for DRAFT bookings
  if (
    booking.status === "DRAFT" &&
    new Date() > new Date(booking.holdExpiresAt)
  ) {
    errors.push("Booking hold has expired. Please restart the booking.");
  }

  return { valid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// EXPORTS: CONSTANTS (for UI display)
// ─────────────────────────────────────────────

export const BAGGAGE_POLICY = {
  tiers: Object.entries(BAGGAGE_FEES_PENCE).map(([tier, pence]) => ({
    tier: tier as BaggageTier,
    maxKg: BAGGAGE_MAX_WEIGHT_KG[tier as BaggageTier],
    fee: formatPence(pence),
    feePence: pence,
  })),
  overageFeePerKg: formatPence(OVERAGE_FEE_PER_KG_PENCE),
  maximumWeightKg: BAGGAGE_MAX_WEIGHT_KG.OVERSIZED,
};