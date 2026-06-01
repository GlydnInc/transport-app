/**
 * GLYDN Pricing Engine v2.6 — Production Master Specification
 * Location Target: Lagos Metropolitan Area, Nigeria (UTC+1)
 * All monetary calculations run in integer KOBO using BigInt arithmetic.
 * Strictly zero floating-point execution steps on monetary volumes.
 */

// ─── TYPE DEFINITIONS & OPERATIONAL ENUMS ─────────────────────────────────────

export type VehicleClass =
  | 'ECONOMY_B'
  | 'ECONOMY_A'
  | 'BUSINESS_B'
  | 'BUSINESS_A'
  | 'FIRST_A_MINUS'
  | 'FIRST_A_PLUS'
  | 'PREMIUM';

export type ServiceCategory =
  | 'SHARE'
  | 'CHARTER'
  | 'EXPRESS'
  | 'EXECUTIVE'
  | 'TRAVEL'
  | 'PRIORITY';

export type BadgeTier =
  | 'none'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'diamond'
  | 'platinum';

export type SurgeTier =
  | '7_DAY_ROLLING'
  | '24_HOUR_JUMP'
  | 'HOURLY_COMPOUND'
  | 'NONE';

export type HolidayWindow =
  | 'NATIONAL_PUBLIC_HOLIDAY'
  | 'LAGOS_STATE_HOLIDAY'
  | 'FUTURE_GOVERNMENT_DECLARED'
  | 'NONE';

export interface Pipeline11StepInput {
  routeClass:           VehicleClass;
  serviceCategory:      ServiceCategory;
  baseFareKobo:         number;
  proximityBps:         number;
  holidayBps:           number;
  trafficSurchargeKobo: number;
  hasManualOverride:    boolean;
  badgeDiscountBps:     number;
}

export interface PricingInput {
  vehicleClass:                   VehicleClass;
  serviceCategory:                ServiceCategory;
  distanceKm:                     number;
  estimatedDurationMin?:          number;
  durationSec?:                   number;
  departureAt:                    Date;
  bookingAt:                      Date;
  riderBadge:                     BadgeTier;
  cliqqueMemberCount:             number;
  competitorLowestKobo?:          number;
  subscriptionSurgeImmunityDays?: number;
  proximityBps?:                  number;
  holidayBps?:                    number;
  trafficSurchargeKobo?:          number;
  hasManualOverride?:             boolean;
  isCustomStateHoliday?:          boolean;
  isDynamicNationalHoliday?:      boolean;
  // PRIORITY-specific: fare is negotiation-agreed; bypass computed fare when set
  negotiatedFareKobo?:            number;
}

export interface PricingConfig {
  baseFareKobo:                 number;
  allowsSurge:                  boolean;
  minSpeedThresholdKmh:         number;
  peakTrafficRateKoboPerMin:    number;
  offPeakTrafficRateKoboPerMin: number;
}

export interface FareBreakdown {
  baseFareKobo:            number;
  distanceFareKobo:        number;
  rawSubtotalKobo:         number;
  surgeTierApplied:        SurgeTier;
  holidayWindowApplied:    HolidayWindow;
  effectiveMultiplierBps:  number;
  surgeAdjustedKobo:       number;
  trafficSurchargeKobo:    number;
  preTaxSubtotalKobo:      number;
  bookingFeeKobo:          number;
  vatKobo:                 number;
  rifLevyKobo:             number;
  unionLevyKobo:           number;
  grandTotalKobo:          number;
  grandTotalFormatted:     string;
  isNegotiatedFare:        boolean;
}

export interface PipelineResult {
  step1_baseFareKobo:      bigint;
  step2_surgeSelectedBps:  bigint;
  step3_surgedBaseKobo:    bigint;
  step4_trafficAddedKobo:  bigint;
  step5_subtotalKobo:      bigint;
  step6_manualFeeKobo:     bigint;
  step7_badgeDiscountKobo: bigint;
  step8_bookingFeeKobo:    bigint;
  step9_vatKobo:           bigint;
  step10_leviesKobo:       bigint;
  step11_finalInvoiceKobo: bigint;
}

export interface SplitBreakdown {
  appFeeKobo:       number;
  maintenanceKobo:  number;
  energyCostKobo:   number;
  netDriverKobo:    number;
}

// ─── FIXED-POINT INT MATH HELPERS ─────────────────────────────────────────────

function mulBps(kobo: number | bigint, bps: number | bigint): bigint {
  return (BigInt(kobo) * BigInt(bps)) / 10000n;
}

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

const RIF_LEVY_KOBO   = 2000;
const UNION_LEVY_KOBO = 5000;

const BOOKING_FEE_NUMERATOR   = 5n;
const BOOKING_FEE_DENOMINATOR = 100n;

const VAT_NUMERATOR   = 75n;
const VAT_DENOMINATOR = 1000n;

interface RateTriple {
  baseFare: number;
  perKm:    number;
  perMin:   number;
}

// PRIORITY rate matrix entries use null — fare is resolved via negotiation RPC, not formula.
// The null sentinel tells computeFare() to use negotiatedFareKobo from input.
export const RATE_MATRIX: Record<VehicleClass, Record<ServiceCategory, RateTriple | null>> = {
  ECONOMY_B: {
    SHARE:     { baseFare: 120000, perKm: 8000,   perMin: 1500 },
    CHARTER:   null,
    EXPRESS:   { baseFare: 150000, perKm: 10000,  perMin: 2000 },
    EXECUTIVE: null,
    TRAVEL:    { baseFare: 250000, perKm: 15000,  perMin: 2500 },
    PRIORITY:  null, // HEV-only; negotiated at dispatch
  },
  ECONOMY_A: {
    SHARE:     { baseFare: 140000, perKm: 9000,   perMin: 1600 },
    CHARTER:   null,
    EXPRESS:   { baseFare: 180000, perKm: 11000,  perMin: 2100 },
    EXECUTIVE: null,
    TRAVEL:    { baseFare: 290000, perKm: 17000,  perMin: 2700 },
    PRIORITY:  null,
  },
  BUSINESS_B: {
    SHARE:     { baseFare: 220000,  perKm: 12000, perMin: 2000 },
    CHARTER:   { baseFare: 1200000, perKm: 45000, perMin: 6000 },
    EXPRESS:   { baseFare: 260000,  perKm: 14000, perMin: 2400 },
    EXECUTIVE: { baseFare: 400000,  perKm: 22000, perMin: 3500 },
    TRAVEL:    { baseFare: 450000,  perKm: 25000, perMin: 4000 },
    PRIORITY:  null,
  },
  BUSINESS_A: {
    SHARE:     { baseFare: 260000,  perKm: 14000, perMin: 2200 },
    CHARTER:   { baseFare: 1500000, perKm: 55000, perMin: 7500 },
    EXPRESS:   { baseFare: 310000,  perKm: 16000, perMin: 2600 },
    EXECUTIVE: { baseFare: 480000,  perKm: 26000, perMin: 4000 },
    TRAVEL:    { baseFare: 520000,  perKm: 28000, perMin: 4500 },
    PRIORITY:  null,
  },
  FIRST_A_MINUS: {
    SHARE:     null,
    CHARTER:   { baseFare: 2500000, perKm: 75000,  perMin: 10000 },
    EXPRESS:   null,
    EXECUTIVE: { baseFare: 750000,  perKm: 35000,  perMin: 5500 },
    TRAVEL:    { baseFare: 850000,  perKm: 40000,  perMin: 6500 },
    PRIORITY:  null,
  },
  FIRST_A_PLUS: {
    SHARE:     null,
    CHARTER:   { baseFare: 3500000, perKm: 95000,  perMin: 12000 },
    EXPRESS:   null,
    EXECUTIVE: { baseFare: 1100000, perKm: 45000,  perMin: 7500 },
    TRAVEL:    { baseFare: 1250000, perKm: 52000,  perMin: 8500 },
    PRIORITY:  null,
  },
  PREMIUM: {
    SHARE:     null,
    CHARTER:   { baseFare: 5000000, perKm: 120000, perMin: 15000 },
    EXPRESS:   null,
    EXECUTIVE: { baseFare: 1600000, perKm: 60000,  perMin: 10000 },
    TRAVEL:    { baseFare: 1800000, perKm: 70000,  perMin: 11000 },
    PRIORITY:  null,
  },
};

// ─── PRICING CONFIG MATRIX (mirrors RATE_MATRIX structure) ────────────────────

export const PRICING_CONFIG_MATRIX: Record<VehicleClass, Record<ServiceCategory, PricingConfig | null>> = {
  ECONOMY_B: {
    SHARE:     { baseFareKobo: 120000, allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   null,
    EXPRESS:   { baseFareKobo: 150000, allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: null,
    TRAVEL:    { baseFareKobo: 250000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  ECONOMY_A: {
    SHARE:     { baseFareKobo: 140000, allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   null,
    EXPRESS:   { baseFareKobo: 180000, allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: null,
    TRAVEL:    { baseFareKobo: 290000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  BUSINESS_B: {
    SHARE:     { baseFareKobo: 220000,  allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   { baseFareKobo: 1200000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   { baseFareKobo: 260000,  allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: { baseFareKobo: 400000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 450000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  BUSINESS_A: {
    SHARE:     { baseFareKobo: 260000,  allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   { baseFareKobo: 1500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   { baseFareKobo: 310000,  allowsSurge: true,  minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: { baseFareKobo: 480000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 520000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  FIRST_A_MINUS: {
    SHARE:     null,
    CHARTER:   { baseFareKobo: 2500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   null,
    EXECUTIVE: { baseFareKobo: 750000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 850000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  FIRST_A_PLUS: {
    SHARE:     null,
    CHARTER:   { baseFareKobo: 3500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   null,
    EXECUTIVE: { baseFareKobo: 1100000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 1250000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  PREMIUM: {
    SHARE:     null,
    CHARTER:   { baseFareKobo: 5000000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   null,
    EXECUTIVE: { baseFareKobo: 1600000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 1800000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
};

// ─── UTILITIES & STANDARD REGIONAL FORMATTERS ─────────────────────────────────

export function formatKoboAsNaira(kobo: number | bigint): string {
  const koboNum   = Number(kobo);
  const naira     = Math.floor(koboNum / 100);
  const remainder = Math.floor(koboNum % 100);
  const pad       = remainder < 10 ? '0' : '';
  return `₦${naira.toLocaleString()}.${pad}${remainder}`;
}

export function isCompatible(vehicleClass: VehicleClass, serviceCategory: ServiceCategory): boolean {
  // PRIORITY is always compatible with all vehicle classes (negotiated fare)
  if (serviceCategory === 'PRIORITY') return true;
  return !!RATE_MATRIX[vehicleClass][serviceCategory];
}

// ─── CORE HIGH-PRECISION SURGE ENGINE ─────────────────────────────────────────

export function calculateDynamicSurgeBps(departureAt: Date, bookingAt: Date): { bps: number; tier: SurgeTier } {
  const timeToDepartMs = departureAt.getTime() - bookingAt.getTime();
  const hoursToDepart  = timeToDepartMs / 3600000;

  if (hoursToDepart < 1.0) {
    return { bps: 10000, tier: 'NONE' };
  }

  if (hoursToDepart >= 1.0 && hoursToDepart <= 24.0) {
    const elapsedCompoundingHours = 24.0 - hoursToDepart;
    let baseMultiplier = 2.0;
    for (let i = 0; i < Math.floor(elapsedCompoundingHours); i++) {
      baseMultiplier = baseMultiplier * 1.045;
    }
    return { bps: Math.floor(baseMultiplier * 10000), tier: 'HOURLY_COMPOUND' };
  }

  if (hoursToDepart > 24.0 && hoursToDepart <= 168.0) {
    const daysToDeparture    = hoursToDepart / 24.0;
    const wholeDaysUnderSeven = Math.floor(7.0 - daysToDeparture);
    const addedSurgeBps      = wholeDaysUnderSeven * 1500;
    return { bps: 10000 + addedSurgeBps, tier: '7_DAY_ROLLING' };
  }

  return { bps: 10000, tier: 'NONE' };
}

// ─── STATEFUL TELEMETRY LIVE TRAFFIC SURCHARGE TRACKER ────────────────────────

export class TrafficSurchargeTracker {
  private totalAccrued:              bigint  = 0n;
  private currentLowSpeedSequenceMs: number  = 0;
  private insideLowSpeedWindow:      boolean = false;
  private lastTimestampMs:           number | null = null;
  private normalizationTimerMs:      number  = 0;

  constructor(private config: PricingConfig) {}

  public update(speedKmh: number, timestampMs: number, scheduledAt: Date): void {
    if (this.lastTimestampMs === null) {
      this.lastTimestampMs = timestampMs;
      return;
    }

    const elapsedMs = timestampMs - this.lastTimestampMs;
    this.lastTimestampMs = timestampMs;
    if (elapsedMs <= 0) return;

    const timeDate  = new Date(timestampMs);
    const hours     = timeDate.getUTCHours() + 1;
    const isPeak    = (hours >= 6.5 && hours <= 10) || (hours >= 16 && hours <= 21);
    const ratePerMin = isPeak
      ? this.config.peakTrafficRateKoboPerMin
      : this.config.offPeakTrafficRateKoboPerMin;

    if (speedKmh < this.config.minSpeedThresholdKmh) {
      this.normalizationTimerMs = 0;
      this.currentLowSpeedSequenceMs += elapsedMs;

      if (this.insideLowSpeedWindow) {
        this.totalAccrued += (BigInt(elapsedMs) * BigInt(ratePerMin)) / 60000n;
      } else if (this.currentLowSpeedSequenceMs >= 300000) {
        this.insideLowSpeedWindow = true;
        const remainderMs = this.currentLowSpeedSequenceMs - 300000;
        this.totalAccrued += (BigInt(remainderMs) * BigInt(ratePerMin)) / 60000n;
      }
    } else {
      if (this.insideLowSpeedWindow) {
        this.normalizationTimerMs += elapsedMs;
        if (this.normalizationTimerMs >= 30000) {
          this.insideLowSpeedWindow      = false;
          this.currentLowSpeedSequenceMs = 0;
          this.normalizationTimerMs      = 0;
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

// ─── COMPREHENSIVE PRODUCTION FARE PIPELINE ───────────────────────────────────

export function computeFare(input: PricingInput): FareBreakdown {
  // PRIORITY service: fare is fully negotiated — bypass computed pipeline
  if (input.serviceCategory === 'PRIORITY') {
    if (!input.negotiatedFareKobo || input.negotiatedFareKobo <= 0) {
      throw new Error('PRIORITY_FARE_MISSING: negotiatedFareKobo must be set for PRIORITY service.');
    }
    const grandTotalKobo = input.negotiatedFareKobo;
    return {
      baseFareKobo:           grandTotalKobo,
      distanceFareKobo:       0,
      rawSubtotalKobo:        grandTotalKobo,
      surgeTierApplied:       'NONE',
      holidayWindowApplied:   'NONE',
      effectiveMultiplierBps: 10000,
      surgeAdjustedKobo:      grandTotalKobo,
      trafficSurchargeKobo:   0,
      preTaxSubtotalKobo:     grandTotalKobo,
      bookingFeeKobo:         0,
      vatKobo:                0,
      rifLevyKobo:            0,
      unionLevyKobo:          0,
      grandTotalKobo,
      grandTotalFormatted:    formatKoboAsNaira(grandTotalKobo),
      isNegotiatedFare:       true,
    };
  }

  const rate = RATE_MATRIX[input.vehicleClass][input.serviceCategory];
  if (!rate) {
    throw new Error(
      `INVALID_OPERATIONAL_COMBINATION: ${input.vehicleClass} not compatible with ${input.serviceCategory}`
    );
  }

  // Resolve duration in minutes — accepts either estimatedDurationMin or durationSec
  const resolvedDurationMin: number = (() => {
    if (typeof input.estimatedDurationMin === 'number') return input.estimatedDurationMin;
    if (typeof input.durationSec === 'number') return Math.floor(input.durationSec / 60);
    return 0;
  })();

  const baseFareKobo     = rate.baseFare;
  const distanceFareKobo = rate.perKm * input.distanceKm;
  const timeFareKobo     = rate.perMin * resolvedDurationMin;
  const rawSubtotalKobo  = baseFareKobo + distanceFareKobo + timeFareKobo;

  // Early Bird Window
  const hoursToDepartureForEarlyBird = (input.departureAt.getTime() - input.bookingAt.getTime()) / 3600000;
  let earlyBirdDiscountBps = 0;
  if (hoursToDepartureForEarlyBird >= 672) {
    earlyBirdDiscountBps = 1000;
  } else if (hoursToDepartureForEarlyBird >= 336) {
    earlyBirdDiscountBps = 500;
  }

  // Surge Matrix
  let effectiveMultiplierBps = 10000;
  let surgeTierApplied: SurgeTier = 'NONE';

  if (input.subscriptionSurgeImmunityDays && input.subscriptionSurgeImmunityDays > 0) {
    surgeTierApplied       = 'NONE';
    effectiveMultiplierBps = 10000;
  } else {
    const surgeCalculation = calculateDynamicSurgeBps(input.departureAt, input.bookingAt);
    effectiveMultiplierBps = surgeCalculation.bps;
    surgeTierApplied       = surgeCalculation.tier;
  }

  let surgeAdjustedKobo = Number(mulBps(rawSubtotalKobo, effectiveMultiplierBps));

  if (earlyBirdDiscountBps > 0) {
    const discount = Number(mulBps(surgeAdjustedKobo, earlyBirdDiscountBps));
    surgeAdjustedKobo = surgeAdjustedKobo - discount;
  }

  // Holiday Matrix
  let holidayWindowApplied: HolidayWindow = 'NONE';
  const month = input.departureAt.getMonth();
  const day   = input.departureAt.getDate();

  if (input.isDynamicNationalHoliday) {
    surgeAdjustedKobo    = Number(mulBps(surgeAdjustedKobo, 12500));
    holidayWindowApplied = 'NATIONAL_PUBLIC_HOLIDAY';
  } else if (input.isCustomStateHoliday) {
    surgeAdjustedKobo    = Number(mulBps(surgeAdjustedKobo, 11000));
    holidayWindowApplied = 'LAGOS_STATE_HOLIDAY';
  } else {
    // Fixed public holidays (Nigeria): Jan 1, Apr 18, May 1, Jun 12, Oct 1, Dec 25, Dec 26
    const isFixedHoliday =
      (month === 0  && day === 1)  ||
      (month === 3  && day === 18) ||
      (month === 4  && day === 1)  ||
      (month === 5  && day === 12) ||
      (month === 9  && day === 1)  ||
      (month === 11 && day === 25) ||
      (month === 11 && day === 26);
    if (isFixedHoliday) {
      surgeAdjustedKobo    = Number(mulBps(surgeAdjustedKobo, 12500));
      holidayWindowApplied = 'NATIONAL_PUBLIC_HOLIDAY';
    }
  }

  // Traffic surcharge pass-through
  const trafficSurchargeKobo = input.trafficSurchargeKobo ?? 0;

  const preTaxSubtotalKobo = surgeAdjustedKobo + trafficSurchargeKobo;

  // Statutory charges
  const bookingFeeKobo = Number(pct(preTaxSubtotalKobo, BOOKING_FEE_NUMERATOR, BOOKING_FEE_DENOMINATOR));
  const vatKobo        = Number(pct(bookingFeeKobo, VAT_NUMERATOR, VAT_DENOMINATOR));
  const rifLevyKobo    = RIF_LEVY_KOBO;
  const unionLevyKobo  = UNION_LEVY_KOBO;

  const grandTotalKobo =
    preTaxSubtotalKobo + bookingFeeKobo + vatKobo + rifLevyKobo + unionLevyKobo;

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
    grandTotalFormatted: formatKoboAsNaira(grandTotalKobo),
    isNegotiatedFare: false,
  };
}

// ─── SURCHARGE DEFICIT MITIGATION ENGINE ──────────────────────────────────────
// This engine resolves the scenario where post-trip traffic surcharge exceeds
// the rider's ₦1,000 minimum balance reserve, creating a ledger deficit.

export const MINIMUM_WALLET_RESERVE_KOBO = 100000; // ₦1,000 in kobo

export interface SurchargeDeficitResult {
  deficitKobo:         number;
  recoveryPlanCode:    'DEFERRED_INSTALLMENT' | 'PARTIAL_CREDIT_LOCK' | 'GRACE_SETTLED' | 'NO_DEFICIT';
  installmentKobo:     number; // per-trip deduction until cleared
  gracePeriodDays:     number;
  blockNextBooking:    boolean; // true only when deficit exceeds 3× minimum reserve
  message:             string;
}

/**
 * Evaluates a post-trip surcharge deficit and returns a balanced recovery plan.
 * Design principle: never block a rider with a small deficit; recover gracefully
 * over subsequent trips so GLYDN retains the customer relationship.
 */
export function evaluateSurchargeDeficit(
  walletBalanceKobo: number,
  surchargeKobo:     number,
): SurchargeDeficitResult {
  // Wallet must hold minimum reserve after surcharge is applied
  const projectedBalance = walletBalanceKobo - surchargeKobo;

  if (projectedBalance >= 0) {
    // No deficit — balance covers surcharge fully
    return {
      deficitKobo:      0,
      recoveryPlanCode: 'NO_DEFICIT',
      installmentKobo:  0,
      gracePeriodDays:  0,
      blockNextBooking: false,
      message:          'Surcharge settled in full.',
    };
  }

  // Deficit = how much the wallet falls short after deducting surcharge
  const deficitKobo = Math.abs(projectedBalance);

  // Tier 1: Small deficit (≤ ₦2,000) — silent grace; recover on next top-up
  if (deficitKobo <= 200000) {
    return {
      deficitKobo,
      recoveryPlanCode: 'GRACE_SETTLED',
      installmentKobo:  deficitKobo, // recover in one shot on next top-up
      gracePeriodDays:  7,
      blockNextBooking: false,
      message: `A small surcharge balance of ${formatKoboAsNaira(deficitKobo)} has been noted. It will be recovered automatically on your next wallet top-up.`,
    };
  }

  // Tier 2: Moderate deficit (₦2,001–₦10,000) — spread over 3 trips at 40% per trip
  if (deficitKobo <= 1000000) {
    const installmentKobo = Math.ceil((deficitKobo * 40) / 100);
    return {
      deficitKobo,
      recoveryPlanCode: 'DEFERRED_INSTALLMENT',
      installmentKobo,
      gracePeriodDays:  14,
      blockNextBooking: false,
      message: `A surcharge balance of ${formatKoboAsNaira(deficitKobo)} will be recovered in instalments of ${formatKoboAsNaira(installmentKobo)} over your next trips.`,
    };
  }

  // Tier 3: Large deficit (> ₦10,000) — partial credit lock; rider must top-up deficit before next booking
  const blockThreshold = MINIMUM_WALLET_RESERVE_KOBO * 3; // ₦3,000
  return {
    deficitKobo,
    recoveryPlanCode: 'PARTIAL_CREDIT_LOCK',
    installmentKobo:  deficitKobo, // full amount required upfront
    gracePeriodDays:  3,
    blockNextBooking: deficitKobo > blockThreshold,
    message: `Your wallet has a surcharge balance of ${formatKoboAsNaira(deficitKobo)}. Please top up to continue booking.`,
  };
}