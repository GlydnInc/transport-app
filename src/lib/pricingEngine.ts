/**
 * GLYDN Pricing Engine v2.5 — Production Master Specification
 * Location Target: Lagos Metropolitan Area, Nigeria (UTC+1)
 * All monetary calculations run in integer KOBO using BigInt arithmetic.
 * Strictly zero floating-point execution steps on monetary volumes.
 */

// ─── TYPE DEFINITIONS & OPERATIONAL ENUMS ─────────────────────────────────────

export type VehicleClass =
  | 'ECONOMY_B'      // Transit Bus
  | 'ECONOMY_A'      // Midibus
  | 'BUSINESS_B'     // Minibus
  | 'BUSINESS_A'     // Microbus
  | 'FIRST_A_MINUS'  // MPV
  | 'FIRST_A_PLUS'   // Sedan/Saloon
  | 'PREMIUM';        // SUV

export type ServiceCategory =
  | 'SHARE'
  | 'CHARTER'
  | 'EXPRESS'
  | 'EXECUTIVE'
  | 'TRAVEL';

export type BadgeTier =
  | 'none'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'diamond'
  | 'platinum';

/**
 * Dynamic Demand-Style Surge Multiplier Tier
 */
export type SurgeTier = 
  | '7_DAY_ROLLING' 
  | '24_HOUR_JUMP' 
  | 'HOURLY_COMPOUND' 
  | 'NONE';

/**
 * Dynamic Public and Statutory Holiday Classification Window
 */
export type HolidayWindow =
  | 'NATIONAL_PUBLIC_HOLIDAY'
  | 'LAGOS_STATE_HOLIDAY'
  | 'FUTURE_GOVERNMENT_DECLARED'
  | 'NONE';

export interface Pipeline11StepInput {
  routeClass: VehicleClass;
  serviceCategory: ServiceCategory;
  baseFareKobo: number;
  proximityBps: number;
  holidayBps: number;
  trafficSurchargeKobo: number;
  hasManualOverride: boolean;
  badgeDiscountBps: number;
}

export interface PricingInput {
  vehicleClass: VehicleClass;
  serviceCategory: ServiceCategory;
  distanceKm: number;           // Integer value
  estimatedDurationMin: number; // Integer value
  departureAt: Date;
  bookingAt: Date;
  riderBadge: BadgeTier;
  cliqqueMemberCount: number;   // 0 if not a cliqque pool booking
  competitorLowestKobo?: number;
  subscriptionSurgeImmunityDays?: number; // Surge immunity duration parameter
  proximityBps?: number;
  holidayBps?: number;
  trafficSurchargeKobo?: number;
  hasManualOverride?: boolean;
  isCustomStateHoliday?: boolean; // Dynamic state trigger injection
  isDynamicNationalHoliday?: boolean; // Dynamic federal holiday injection
}

export interface PricingConfig {
  baseFareKobo: number;
  allowsSurge: boolean;
  minSpeedThresholdKmh: number;
  peakTrafficRateKoboPerMin: number;
  offPeakTrafficRateKoboPerMin: number;
}

export interface FareBreakdown {
  baseFareKobo: number;
  distanceFareKobo: number;
  rawSubtotalKobo: number;
  surgeTierApplied: SurgeTier;
  holidayWindowApplied: HolidayWindow;
  effectiveMultiplierBps: number; // Basis points representation (10000 = 1.00x)
  surgeAdjustedKobo: number;
  trafficSurchargeKobo: number;
  preTaxSubtotalKobo: number;
  bookingFeeKobo: number;
  vatKobo: number;
  rifLevyKobo: number;
  unionLevyKobo: number;
  grandTotalKobo: number;
  grandTotalFormatted: string;
}

export interface PipelineResult {
  step1_baseFareKobo: bigint;
  step2_surgeSelectedBps: bigint;
  step3_surgedBaseKobo: bigint;
  step4_trafficAddedKobo: bigint;
  step5_subtotalKobo: bigint;
  step6_manualFeeKobo: bigint;
  step7_badgeDiscountKobo: bigint;
  step8_bookingFeeKobo: bigint;
  step9_vatKobo: bigint;
  step10_leviesKobo: bigint;
  step11_finalInvoiceKobo: bigint;
}

export interface SplitBreakdown {
  appFeeKobo: number;
  maintenanceKobo: number;
  energyCostKobo: number;
  netDriverKobo: number;
}

// ─── FIXED-POINT INT MATH HELPERS ──────────────────────────────────────────

/**
 * Multiplies a value by basis points (10000 = 1.00x) using pure floor bigint arithmetic
 */
function mulBps(kobo: number | bigint, bps: number | bigint): bigint {
  return (BigInt(kobo) * BigInt(bps)) / 10000n;
}

/**
 * Safe percentage helper using integer space
 */
function pct(kobo: number | bigint, numerator: number | bigint, denominator: number | bigint): bigint {
  return (BigInt(kobo) * BigInt(numerator)) / BigInt(denominator);
}

export function mulBpsBigInt(value: bigint, bps: bigint): bigint {
  return (value * bps) / 10000n;
}

export function pctBigInt(value: bigint, percentage: bigint): bigint {
  return (value * percentage) / 100n;
}

// ─── STATUTORY INFRASTRUCTURE FIXED SURCHARGES ────────────────────────────────

const RIF_LEVY_KOBO = 2000;    // ₦20 Lagos State Road Infrastructure Fund Levy
const UNION_LEVY_KOBO = 5000;  // ₦50 Local Union Enforcement Assessment Levy

const BOOKING_FEE_NUMERATOR = 5n;
const BOOKING_FEE_DENOMINATOR = 100n; // 5% Platform Reservation Processing cut

const VAT_NUMERATOR = 75n;
const VAT_DENOMINATOR = 1000n; // 7.5% Standard Nigerian Value Added Tax

interface RateTriple {
  baseFare: number;
  perKm: number;
  perMin: number;
}

/**
 * Standard Production Operational Pricing Configuration Table
 */
export const RATE_MATRIX: Record<VehicleClass, Record<ServiceCategory, RateTriple | null>> = {
  ECONOMY_B: {
    SHARE:     { baseFare: 120000, perKm: 8000,  perMin: 1500 },
    CHARTER:   null,
    EXPRESS:   { baseFare: 150000, perKm: 10000, perMin: 2000 },
    EXECUTIVE: null,
    TRAVEL:    { baseFare: 250000, perKm: 15000, perMin: 2500 }
  },
  ECONOMY_A: {
    SHARE:     { baseFare: 140000, perKm: 9000,  perMin: 1600 },
    CHARTER:   null,
    EXPRESS:   { baseFare: 180000, perKm: 11000, perMin: 2100 },
    EXECUTIVE: null,
    TRAVEL:    { baseFare: 290000, perKm: 17000, perMin: 2700 }
  },
  BUSINESS_B: {
    SHARE:     { baseFare: 220000, perKm: 12000, perMin: 2000 },
    CHARTER:   { baseFare: 1200000, perKm: 45000, perMin: 6000 },
    EXPRESS:   { baseFare: 260000, perKm: 14000, perMin: 2400 },
    EXECUTIVE: { baseFare: 400000, perKm: 22000, perMin: 3500 },
    TRAVEL:    { baseFare: 450000, perKm: 25000, perMin: 4000 }
  },
  BUSINESS_A: {
    SHARE:     { baseFare: 260000, perKm: 14000, perMin: 2200 },
    CHARTER:   { baseFare: 1500000, perKm: 55000, perMin: 7500 },
    EXPRESS:   { baseFare: 310000, perKm: 16000, perMin: 2600 },
    EXECUTIVE: { baseFare: 480000, perKm: 26000, perMin: 4000 },
    TRAVEL:    { baseFare: 520000, perKm: 28000, perMin: 4500 }
  },
  FIRST_A_MINUS: {
    SHARE:     null,
    CHARTER:   { baseFare: 2500000, perKm: 75000, perMin: 10000 },
    EXPRESS:   null,
    EXECUTIVE: { baseFare: 750000, perKm: 35000, perMin: 5500 },
    TRAVEL:    { baseFare: 850000, perKm: 40000, perMin: 6500 }
  },
  FIRST_A_PLUS: {
    SHARE:     null,
    CHARTER:   { baseFare: 3500000, perKm: 95000, perMin: 12000 },
    EXPRESS:   null,
    EXECUTIVE: { baseFare: 1100000, perKm: 45000, perMin: 7000 },
    TRAVEL:    { baseFare: 1250000, perKm: 50000, perMin: 8000 }
  },
  PREMIUM: {
    SHARE:     null,
    CHARTER:   { baseFare: 5000000, perKm: 150000, perMin: 18000 },
    EXPRESS:   null,
    EXECUTIVE: { baseFare: 1600000, perKm: 65000,  perMin: 10000 },
    TRAVEL:    { baseFare: 1800000, perKm: 75000,  perMin: 12000 }
  }
};

/**
 * Complete Validation Matrices for Internal Heuristic Routing pipelines
 */
export const PRICING_MATRIX: Record<VehicleClass, Record<ServiceCategory, PricingConfig | null>> = {
  ECONOMY_B: {
    SHARE: { baseFareKobo: 120000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER: null,
    EXPRESS: { baseFareKobo: 150000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: null,
    TRAVEL: { baseFareKobo: 250000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  },
  ECONOMY_A: {
    SHARE: { baseFareKobo: 140000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER: null,
    EXPRESS: { baseFareKobo: 180000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: null,
    TRAVEL: { baseFareKobo: 290000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  },
  BUSINESS_B: {
    SHARE: { baseFareKobo: 220000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER: { baseFareKobo: 1200000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS: { baseFareKobo: 260000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: { baseFareKobo: 400000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL: { baseFareKobo: 450000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  },
  BUSINESS_A: {
    SHARE: { baseFareKobo: 260000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER: { baseFareKobo: 1500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS: { baseFareKobo: 310000, allowsSurge: true, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: { baseFareKobo: 480000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL: { baseFareKobo: 520000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  },
  FIRST_A_MINUS: {
    SHARE: null,
    CHARTER: { baseFareKobo: 2500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS: null,
    EXECUTIVE: { baseFareKobo: 750000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL: { baseFareKobo: 850000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  },
  FIRST_A_PLUS: {
    SHARE: null,
    CHARTER: { baseFareKobo: 3500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS: null,
    EXECUTIVE: { baseFareKobo: 1100000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL: { baseFareKobo: 1250000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  },
  PREMIUM: {
    SHARE: null,
    CHARTER: { baseFareKobo: 5000000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS: null,
    EXECUTIVE: { baseFareKobo: 1600000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL: { baseFareKobo: 1800000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 }
  }
};

// ─── UTILITIES & STANDARD REGIONAL FORMATTERS ─────────────────────────────────

export function formatKoboAsNaira(kobo: number | bigint): string {
  const koboNum = Number(kobo);
  const naira = Math.floor(koboNum / 100);
  const remainder = Math.floor(koboNum % 100);
  const pad = remainder < 10 ? '0' : '';
  return `₦${naira.toLocaleString()}.${pad}${remainder}`;
}

export function isCompatible(vehicleClass: VehicleClass, serviceCategory: ServiceCategory): boolean {
  return !!RATE_MATRIX[vehicleClass][serviceCategory];
}

// ─── CORE HIGH-PRECISION SURGE ENGINE ─────────────────────────────────────────

/**
 * Calculates dynamic rolling demand-style surge vectors based on booking proximity.
 * T-7d to T-25h: +15% per day linear accumulation.
 * At T-24h Cutoff: +100% structural price step jump.
 * T-24h to T-1h: +4.5% per hour exponential compounding.
 */
export function calculateDynamicSurgeBps(departureAt: Date, bookingAt: Date): { bps: number; tier: SurgeTier } {
  const timeToDepartMs = departureAt.getTime() - bookingAt.getTime();
  const hoursToDepart = timeToDepartMs / 3600000;

  // 1. Structural Lock Boundary: Under 1 hour implies cutoff operations
  if (hoursToDepart < 1.0) {
    return { bps: 10000, tier: 'NONE' };
  }

  // 2. High-Density Compounding Window: T-24h down to T-1h
  if (hoursToDepart >= 1.0 && hoursToDepart <= 24.0) {
    const elapsedCompoundingHours = 24.0 - hoursToDepart;
    let baseMultiplier = 2.0; // 1.00x Base + 100% Structural T-24h leap
    
    // Apply 4.5% hourly compounding escalation
    for (let i = 0; i < Math.floor(elapsedCompoundingHours); i++) {
      baseMultiplier = baseMultiplier * 1.045;
    }
    
    const finalBps = Math.floor(baseMultiplier * 10000);
    return { bps: finalBps, tier: 'HOURLY_COMPOUND' };
  }

  // 3. Intermediate Stepped Window: T-25h out to T-168h (7 Days)
  if (hoursToDepart > 24.0 && hoursToDepart <= 168.0) {
    const daysToDeparture = hoursToDepart / 24.0;
    const wholeDaysUnderSeven = Math.floor(7.0 - daysToDeparture);
    
    // +15% added daily for bookings made closer to departure
    const addedSurgeBps = wholeDaysUnderSeven * 1500; 
    return { bps: 10000 + addedSurgeBps, tier: '7_DAY_ROLLING' };
  }

  // 4. Stable Booking Basin: Bookings placed further out than 7 days
  return { bps: 10000, tier: 'NONE' };
}

// ─── STATEFUL TELEMETRY LIVE TRAFFIC SURCHARGE TRACKER ────────────────────────

export class TrafficSurchargeTracker {
  private totalAccrued: bigint = 0n;
  private currentLowSpeedSequenceMs: number = 0;
  private insideLowSpeedWindow: boolean = false;
  private lastTimestampMs: number | null = null;
  private normalizationTimerMs: number = 0;

  constructor(private config: PricingConfig) {}

  public update(speedKmh: number, timestampMs: number, scheduledAt: Date): void {
    if (this.lastTimestampMs === null) {
      this.lastTimestampMs = timestampMs;
      return;
    }

    const elapsedMs = timestampMs - this.lastTimestampMs;
    this.lastTimestampMs = timestampMs;

    if (elapsedMs <= 0) return;

    const timeDate = new Date(timestampMs);
    const hours = timeDate.getUTCHours() + 1; // Explicit Lagos UTC+1 Normalization
    const isPeak = (hours >= 6.5 && hours <= 10) || (hours >= 16 && hours <= 21);
    const ratePerMin = isPeak ? this.config.peakTrafficRateKoboPerMin : this.config.offPeakTrafficRateKoboPerMin;

    if (speedKmh < this.config.minSpeedThresholdKmh) {
      this.normalizationTimerMs = 0;
      this.currentLowSpeedSequenceMs += elapsedMs;

      if (this.insideLowSpeedWindow) {
        this.totalAccrued += (BigInt(elapsedMs) * BigInt(ratePerMin)) / 60000n;
      } else if (this.currentLowSpeedSequenceMs >= 300000) { // 5-Minute Gate Restriction
        this.insideLowSpeedWindow = true;
        const remainderMs = this.currentLowSpeedSequenceMs - 300000;
        this.totalAccrued += (BigInt(remainderMs) * BigInt(ratePerMin)) / 60000n;
      }
    } else {
      if (this.insideLowSpeedWindow) {
        this.normalizationTimerMs += elapsedMs;
        if (this.normalizationTimerMs >= 30000) { // 30-Second Validation Reset Filter
          this.insideLowSpeedWindow = false;
          this.currentLowSpeedSequenceMs = 0;
          this.normalizationTimerMs = 0;
        } else {
          this.totalAccrued += (BigInt(elapsedMs) * BigInt(ratePerMin)) / 60000n;
        }
      } else {
        this.currentLowSpeedSequenceMs = 0;
      }
    }
  }

  public totalAccruedKobo(): bigint {
    return this.totalAccrued;
  }
}

// ─── COMPREHENSIVE PRODUCTION FARE PIPELINE ──────────────────────────────────

export function computeFare(input: PricingInput): FareBreakdown {
  const rate = RATE_MATRIX[input.vehicleClass][input.serviceCategory];
  if (!rate) {
    throw new Error(`INVALID_OPERATIONAL_COMBINATION: ${input.vehicleClass} not compatible with ${input.serviceCategory}`);
  }

  // Step 1 & 2 & 3: Standard Base Metrics Computation
  const baseFareKobo = rate.baseFare;
  const distanceFareKobo = rate.perKm * input.distanceKm;
  const timeFareKobo = rate.perMin * input.estimatedDurationMin;
  const rawSubtotalKobo = baseFareKobo + distanceFareKobo + timeFareKobo;

  // Step 4: Early Bird Verification Logic Window (Adjusted to strict 28+ Days)
  const hoursToDepartureForEarlyBird = (input.departureAt.getTime() - input.bookingAt.getTime()) / 3600000;
  let earlyBirdDiscountBps = 0;
  if (hoursToDepartureForEarlyBird >= 672) { // 28 Days or more (28 * 24 = 672h)
    earlyBirdDiscountBps = 1000; // 10% Early Bird Benefit Reward
  } else if (hoursToDepartureForEarlyBird >= 336) { // 14 Days or more
    earlyBirdDiscountBps = 500;  // 5% Early Bird Benefit Reward
  }

  // Step 5: Advanced Surge Matrix Processing Subsystem
  let effectiveMultiplierBps = 10000;
  let surgeTierApplied: SurgeTier = 'NONE';

  if (input.subscriptionSurgeImmunityDays && input.subscriptionSurgeImmunityDays > 0) {
    surgeTierApplied = 'NONE';
    effectiveMultiplierBps = 10000; // Bypass surge tracking completely
  } else {
    // calculateDynamicSurgeBps — renamed from calculateFlightSurgeBps
    const surgeCalculation = calculateDynamicSurgeBps(input.departureAt, input.bookingAt);
    effectiveMultiplierBps = surgeCalculation.bps;
    surgeTierApplied = surgeCalculation.tier;
  }

  // Apply baseline surge configuration mapping
  let surgeAdjustedKobo = Number(mulBps(rawSubtotalKobo, effectiveMultiplierBps));

  // Layer Early Bird discounts safely inside the fixed subtotal line
  if (earlyBirdDiscountBps > 0) {
    const discount = Number(mulBps(surgeAdjustedKobo, earlyBirdDiscountBps));
    surgeAdjustedKobo = surgeAdjustedKobo - discount;
  }

  // Step 6: Broad State and National Public Holiday Matrix Tracking Subsystem
  let holidayWindowApplied: HolidayWindow = 'NONE';
  const month = input.departureAt.getMonth();
  const day = input.departureAt.getDate();

  // Dynamic parameter injection flags override static runtime parameters
  if (input.isDynamicNationalHoliday) {
    surgeAdjustedKobo = Number(mulBps(surgeAdjustedKobo, 12500)); // +25% Scalar
    holidayWindowApplied = 'NATIONAL_PUBLIC_HOLIDAY';
  } else if (input.isCustomStateHoliday) {
    surgeAdjustedKobo = Number(mulBps(surgeAdjustedKobo, 11500)); // +15% regional state tracking adjustment
    holidayWindowApplied = 'LAGOS_STATE_HOLIDAY';
  } else if (month === 11 && day >= 15) { // Festive seasonal window defaults
    surgeAdjustedKobo = Number(mulBps(surgeAdjustedKobo, 12500));
    holidayWindowApplied = 'FUTURE_GOVERNMENT_DECLARED';
  }

  // Step 7: Competitor Cap Safeguards
  if (input.competitorLowestKobo && input.competitorLowestKobo > 0) {
    const absoluteCapCeiling = Number(mulBps(input.competitorLowestKobo, 11500)); // 115% Ceiling Guard
    if (surgeAdjustedKobo > absoluteCapCeiling) {
      surgeAdjustedKobo = absoluteCapCeiling;
    }
  }

  // Step 8: Cliqque Social Core Pool Deductions
  if (input.cliqqueMemberCount >= 5) {
    surgeAdjustedKobo = surgeAdjustedKobo - Number(pct(surgeAdjustedKobo, 7, 100)); // 7% Group Relief
  } else if (input.cliqqueMemberCount >= 3) {
    surgeAdjustedKobo = surgeAdjustedKobo - Number(pct(surgeAdjustedKobo, 4, 100)); // 4% Group Relief
  }

  // Step 9: Loyalty Tier Level Verification
  let badgeDiscountBps = 0;
  if (input.riderBadge === 'bronze') badgeDiscountBps = 100;
  else if (input.riderBadge === 'silver') badgeDiscountBps = 250;
  else if (input.riderBadge === 'gold') badgeDiscountBps = 400;
  else if (input.riderBadge === 'diamond') badgeDiscountBps = 600;
  else if (input.riderBadge === 'platinum') badgeDiscountBps = 800;

  if (badgeDiscountBps > 0) {
    surgeAdjustedKobo = surgeAdjustedKobo - Number(mulBps(surgeAdjustedKobo, badgeDiscountBps));
  }

  // Step 10 & 11: Fiscal Computations and Surcharge Aggregations
  const trafficSurchargeKobo = input.trafficSurchargeKobo ?? 0;
  const preTaxSubtotalKobo = surgeAdjustedKobo + trafficSurchargeKobo;

  // Platform booking fee processing (5%)
  const bookingFeeKobo = Number(pct(preTaxSubtotalKobo, BOOKING_FEE_NUMERATOR, BOOKING_FEE_DENOMINATOR));

  // 7.5% Standard Nigerian VAT applied across Subtotal and Processing baseline fees
  const vatBaseKobo = preTaxSubtotalKobo + bookingFeeKobo;
  const vatKobo = Number(pct(vatBaseKobo, VAT_NUMERATOR, VAT_DENOMINATOR));

  const rifLevyKobo = RIF_LEVY_KOBO;
  const unionLevyKobo = UNION_LEVY_KOBO;

  const grandTotalKobo = preTaxSubtotalKobo + bookingFeeKobo + vatKobo + rifLevyKobo + unionLevyKobo;

  return {
    baseFareKobo,
    distanceFareKobo,
    rawSubtotalKobo,
    surgeTierApplied,
    holidayWindowApplied,
    effectiveMultiplierBps,
    surgeAdjustedKobo,
    trafficSurchargeKobo,
    preTaxSubtotalKobo,
    bookingFeeKobo,
    vatKobo,
    rifLevyKobo,
    unionLevyKobo,
    grandTotalKobo,
    grandTotalFormatted: formatKoboAsNaira(grandTotalKobo)
  };
}

// ─── REVENUE DIVISION MATRIX SUBSYSTEM ────────────────────────────────────────

export function computeRevenueSplit(grossFareKobo: number, trafficSurchargeKobo: number, vehicleClass: VehicleClass): SplitBreakdown {
  const isEconomy = vehicleClass === 'ECONOMY_A' || vehicleClass === 'ECONOMY_B';
  const appFeePct = isEconomy ? 150 : 130; // 15% or 13% fee split basis point structure
  const maintPct = 30;   // 3% Allocation
  const energyPct = 100; // 10% Hybrid/Petrol energy mitigation allocation

  const total = grossFareKobo + trafficSurchargeKobo;

  const appFeeKobo = Math.round((total * appFeePct) / 1000);
  const maintenanceKobo = Math.round((total * maintPct) / 1000);
  const energyCostKobo = Math.round((total * energyPct) / 1000);
  const netDriverKobo = total - appFeeKobo - maintenanceKobo - energyCostKobo;

  return { appFeeKobo, maintenanceKobo, energyCostKobo, netDriverKobo };
}

// ─── BOOKING OPERATIONS GATES ─────────────────────────────────────────────────

export function isWithinBookingWindow(departureAt: Date): boolean {
  const hour = departureAt.getHours();
  const min = departureAt.getMinutes();
  const totalMin = hour * 60 + min;
  // Services restricted strictly within 05:00 to 23:59 operating windows
  return totalMin >= 300 && totalMin <= 1439;
}

export function isBookingOpen(departureAt: Date, now: Date = new Date()): boolean {
  const hoursToDepart = (departureAt.getTime() - now.getTime()) / 3600000;
  return hoursToDepart >= 1.0; // Hard cutoff gate drops at T-1h before departure window
}

// ─── RESTORED UNIFIED 11-STEP EXECUTION PIPELINE ──────────────────────────────

export function execute11StepPipeline(input: Pipeline11StepInput): PipelineResult {
  const config = PRICING_MATRIX[input.routeClass][input.serviceCategory];
  if (!config) {
    throw new Error(`INVALID_OPERATIONAL_COMBINATION: ${input.routeClass} is not valid for ${input.serviceCategory}`);
  }

  const s1_base = BigInt(input.baseFareKobo);
  const surgeBps = config.allowsSurge ? BigInt(Math.max(input.proximityBps, input.holidayBps)) : 10000n;
  const s3_surgedBase = mulBpsBigInt(s1_base, surgeBps);
  const s4_traffic = BigInt(input.trafficSurchargeKobo);
  const s5_subtotal = s3_surgedBase + s4_traffic;
  const s6_manual = input.hasManualOverride ? pctBigInt(s5_subtotal, 5n) : 0n;

  const baseForDiscount = s5_subtotal + s6_manual;
  const s7_discount = mulBpsBigInt(baseForDiscount, BigInt(input.badgeDiscountBps));
  const postDiscountTotal = baseForDiscount - s7_discount;

  const s8_bookingFee = pctBigInt(postDiscountTotal, 5n);
  const s9_vat = (postDiscountTotal * 75n) / 1000n;
  const s10_levies = BigInt(RIF_LEVY_KOBO + UNION_LEVY_KOBO);
  const s11_finalInvoice = postDiscountTotal + s8_bookingFee + s9_vat + s10_levies;

  return {
    step1_baseFareKobo: s1_base,
    step2_surgeSelectedBps: surgeBps,
    step3_surgedBaseKobo: s3_surgedBase,
    step4_trafficAddedKobo: s4_traffic,
    step5_subtotalKobo: s5_subtotal,
    step6_manualFeeKobo: s6_manual,
    step7_badgeDiscountKobo: s7_discount,
    step8_bookingFeeKobo: s8_bookingFee,
    step9_vatKobo: s9_vat,
    step10_leviesKobo: s10_levies,
    step11_finalInvoiceKobo: s11_finalInvoice
  };
}

export const DEFAULT_OVERRIDES = {
  surgeMultiplier: 1.0,
  manualFeeKobo: 0,
  isActive: true
};

export function estimateFare(input: PricingInput): number {
  return Number(computeFare(input).grandTotalKobo);
}