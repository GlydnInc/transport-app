/**
 * GLYDN Pricing Engine v2.7
 * Lagos Metropolitan Area, Nigeria (UTC+1)
 * All monetary calculations in integer KOBO via BigInt.
 * Zero floating-point on monetary volumes.
 */

// ─── VEHICLE CLASS ─────────────────────────────────────────────────────────────
// Transit Bus is an Economy B variant — no separate enum entry required.
export type VehicleClass =
  | 'ECONOMY_B'
  | 'ECONOMY_A'
  | 'BUSINESS_B'
  | 'BUSINESS_A'
  | 'FIRST_A_MINUS'
  | 'FIRST_A_PLUS'
  | 'PREMIUM';

// ─── SERVICE MODE (fare computation axis) ─────────────────────────────────────
// Distinct from BookingSubCategory (DB storage axis) in processBooking.ts.
export type ServiceMode =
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
  serviceMode:          ServiceMode;
  baseFareKobo:         number;
  proximityBps:         number;
  holidayBps:           number;
  trafficSurchargeKobo: number;
  hasManualOverride:    boolean;
  badgeDiscountBps:     number;
}

export interface PricingInput {
  vehicleClass:                   VehicleClass;
  serviceMode:                    ServiceMode;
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
  appFeeKobo:      number;
  maintenanceKobo: number;
  energyCostKobo:  number;
  netDriverKobo:   number;
}

// ─── FIXED-POINT INT MATH ─────────────────────────────────────────────────────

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

// ─── STATUTORY FIXED SURCHARGES ───────────────────────────────────────────────

const RIF_LEVY_KOBO   = 2000;
const UNION_LEVY_KOBO = 5000;

const BOOKING_FEE_NUMERATOR   = 5n;
const BOOKING_FEE_DENOMINATOR = 100n;
const VAT_NUMERATOR           = 75n;
const VAT_DENOMINATOR         = 1000n;

interface RateTriple {
  baseFare: number;
  perKm:    number;
  perMin:   number;
}

export const RATE_MATRIX: Record<VehicleClass, Record<ServiceMode, RateTriple | null>> = {
  ECONOMY_B: {
    SHARE:     { baseFare: 120000, perKm: 8000,  perMin: 1500 },
    CHARTER:   null,
    EXPRESS:   { baseFare: 150000, perKm: 10000, perMin: 2000 },
    EXECUTIVE: null,
    TRAVEL:    { baseFare: 250000, perKm: 15000, perMin: 2500 },
    PRIORITY:  null,
  },
  ECONOMY_A: {
    SHARE:     { baseFare: 140000, perKm: 9000,  perMin: 1600 },
    CHARTER:   null,
    EXPRESS:   { baseFare: 180000, perKm: 11000, perMin: 2100 },
    EXECUTIVE: { baseFare: 200000, perKm: 12000, perMin: 2200 },
    TRAVEL:    { baseFare: 290000, perKm: 17000, perMin: 2700 },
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
    SHARE:     { baseFare: 350000,  perKm: 18000, perMin: 3000 },
    CHARTER:   { baseFare: 2500000, perKm: 75000, perMin: 10000 },
    EXPRESS:   { baseFare: 380000,  perKm: 20000, perMin: 3200 },
    EXECUTIVE: { baseFare: 750000,  perKm: 35000, perMin: 5500 },
    TRAVEL:    { baseFare: 850000,  perKm: 40000, perMin: 6500 },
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

export const PRICING_CONFIG_MATRIX: Record<VehicleClass, Record<ServiceMode, PricingConfig | null>> = {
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
    EXECUTIVE: { baseFareKobo: 200000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 290000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2500, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  BUSINESS_B: {
    SHARE:     { baseFareKobo: 220000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   { baseFareKobo: 1200000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   { baseFareKobo: 260000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: { baseFareKobo: 400000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 450000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  BUSINESS_A: {
    SHARE:     { baseFareKobo: 260000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   { baseFareKobo: 1500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   { baseFareKobo: 310000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXECUTIVE: { baseFareKobo: 480000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    TRAVEL:    { baseFareKobo: 520000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    PRIORITY:  null,
  },
  FIRST_A_MINUS: {
    SHARE:     { baseFareKobo: 350000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    CHARTER:   { baseFareKobo: 2500000, allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
    EXPRESS:   { baseFareKobo: 380000,  allowsSurge: false, minSpeedThresholdKmh: 30, peakTrafficRateKoboPerMin: 2750, offPeakTrafficRateKoboPerMin: 2500 },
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

// ─── UTILITIES ────────────────────────────────────────────────────────────────

export function formatKoboAsNaira(kobo: number | bigint): string {
  const koboNum   = Number(kobo);
  const naira     = Math.floor(koboNum / 100);
  const remainder = Math.floor(koboNum % 100);
  const pad       = remainder < 10 ? '0' : '';
  return `₦${naira.toLocaleString()}.${pad}${remainder}`;
}

export function isCompatible(vehicleClass: VehicleClass, serviceMode: ServiceMode): boolean {
  if (serviceMode === 'PRIORITY') return true;
  return !!RATE_MATRIX[vehicleClass][serviceMode];
}

// ─── SURGE ELIGIBILITY GUARD ──────────────────────────────────────────────────
// Surge applies ONLY to: Economy A/B × SHARE or EXPRESS
// Surge MONTHS: Jan(0), Feb(1), Jun(5), Jul(6), Nov(10), Dec(11)
// Surge DATES: weekends, public holidays, late pre-booking windows

const SURGE_ELIGIBLE_CLASSES  = new Set<VehicleClass>(['ECONOMY_A', 'ECONOMY_B']);
const SURGE_ELIGIBLE_MODES    = new Set<ServiceMode>(['SHARE', 'EXPRESS']);
const SURGE_ELIGIBLE_MONTHS   = new Set([0, 1, 5, 6, 10, 11]);

function isNigerianPublicHoliday(d: Date): boolean {
  const m = d.getMonth();
  const day = d.getDate();
  return (
    (m === 0  && day === 1)  ||
    (m === 3  && day === 18) ||
    (m === 4  && day === 1)  ||
    (m === 5  && day === 12) ||
    (m === 9  && day === 1)  ||
    (m === 11 && day === 25) ||
    (m === 11 && day === 26)
  );
}

export function isSurgeEligible(
  vehicleClass: VehicleClass,
  serviceMode:  ServiceMode,
  departureAt:  Date,
  bookingAt:    Date,
): boolean {
  if (!SURGE_ELIGIBLE_CLASSES.has(vehicleClass)) return false;
  if (!SURGE_ELIGIBLE_MODES.has(serviceMode))    return false;

  const month   = departureAt.getMonth();
  const dow     = departureAt.getDay(); // 0=Sun, 6=Sat
  const isWeekend  = dow === 0 || dow === 6;
  const isHoliday  = isNigerianPublicHoliday(departureAt);
  const isSurgeMonth = SURGE_ELIGIBLE_MONTHS.has(month);

  if (!isSurgeMonth && !isWeekend && !isHoliday) return false;

  // Late pre-booking windows (seat-availability dependent):
  // Window A: 7 days (168h) down to 25h before departure
  // Window B: 24h down to 1h before departure
  const hoursToDepart = (departureAt.getTime() - bookingAt.getTime()) / 3600000;
  const inWindowA = hoursToDepart >= 25  && hoursToDepart <= 168;
  const inWindowB = hoursToDepart >= 1   && hoursToDepart <= 24;

  return isWeekend || isHoliday || isSurgeMonth || inWindowA || inWindowB;
}

// ─── SURGE ENGINE ─────────────────────────────────────────────────────────────

export function calculateDynamicSurgeBps(
  departureAt: Date,
  bookingAt:   Date,
): { bps: number; tier: SurgeTier } {
  const hoursToDepart = (departureAt.getTime() - bookingAt.getTime()) / 3600000;

  if (hoursToDepart < 1.0) {
    return { bps: 10000, tier: 'NONE' };
  }

  if (hoursToDepart >= 1.0 && hoursToDepart <= 24.0) {
    const elapsedCompoundingHours = 24.0 - hoursToDepart;
    let baseMultiplier = 2.0;
    for (let i = 0; i < Math.floor(elapsedCompoundingHours); i++) {
      baseMultiplier *= 1.045;
    }
    return { bps: Math.floor(baseMultiplier * 10000), tier: 'HOURLY_COMPOUND' };
  }

  if (hoursToDepart > 24.0 && hoursToDepart <= 168.0) {
    const daysToDeparture     = hoursToDepart / 24.0;
    const wholeDaysUnderSeven = Math.floor(7.0 - daysToDeparture);
    return { bps: 10000 + wholeDaysUnderSeven * 1500, tier: '7_DAY_ROLLING' };
  }

  return { bps: 10000, tier: 'NONE' };
}

// ─── TRAFFIC SURCHARGE TRACKER ────────────────────────────────────────────────

export class TrafficSurchargeTracker {
  private totalAccrued:              bigint       = 0n;
  private currentLowSpeedSequenceMs: number       = 0;
  private insideLowSpeedWindow:      boolean      = false;
  private lastTimestampMs:           number|null  = null;
  private normalizationTimerMs:      number       = 0;

  constructor(private config: PricingConfig) {}

  public update(speedKmh: number, timestampMs: number, _scheduledAt: Date): void {
    if (this.lastTimestampMs === null) { this.lastTimestampMs = timestampMs; return; }

    const elapsedMs = timestampMs - this.lastTimestampMs;
    this.lastTimestampMs = timestampMs;
    if (elapsedMs <= 0) return;

    const hours = new Date(timestampMs).getUTCHours() + 1; // UTC+1 Lagos
    const isPeak = (hours >= 6.5 && hours <= 10) || (hours >= 16 && hours <= 21);
    const ratePerMin = isPeak
      ? this.config.peakTrafficRateKoboPerMin
      : this.config.offPeakTrafficRateKoboPerMin;

    if (speedKmh < this.config.minSpeedThresholdKmh) {
      this.normalizationTimerMs = 0;
      this.currentLowSpeedSequenceMs += elapsedMs;
      if (this.insideLowSpeedWindow) {
        this.totalAccrued += (BigInt(elapsedMs) * BigInt(ratePerMin)) / 60000n;
      } else if (this.currentLowSpeedSequenceMs >= 300000) {
        // 5-min trigger crossed
        this.insideLowSpeedWindow = true;
        const remainderMs = this.currentLowSpeedSequenceMs - 300000;
        this.totalAccrued += (BigInt(remainderMs) * BigInt(ratePerMin)) / 60000n;
      }
    } else {
      if (this.insideLowSpeedWindow) {
        this.normalizationTimerMs += elapsedMs;
        if (this.normalizationTimerMs >= 30000) {
          // 30s heartbeat cleared — exit stationary window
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

  public totalAccruedKobo(): bigint { return this.totalAccrued; }
}

// ─── FARE PIPELINE ────────────────────────────────────────────────────────────

export function computeFare(input: PricingInput): FareBreakdown {
  if (input.serviceMode === 'PRIORITY') {
    if (!input.negotiatedFareKobo || input.negotiatedFareKobo <= 0) {
      throw new Error('PRIORITY_FARE_MISSING: negotiatedFareKobo required for PRIORITY.');
    }
    const g = input.negotiatedFareKobo;
    return {
      baseFareKobo: g, distanceFareKobo: 0, rawSubtotalKobo: g,
      surgeTierApplied: 'NONE', holidayWindowApplied: 'NONE',
      effectiveMultiplierBps: 10000, surgeAdjustedKobo: g,
      trafficSurchargeKobo: 0, preTaxSubtotalKobo: g,
      bookingFeeKobo: 0, vatKobo: 0, rifLevyKobo: 0, unionLevyKobo: 0,
      grandTotalKobo: g, grandTotalFormatted: formatKoboAsNaira(g),
      isNegotiatedFare: true,
    };
  }

  const rate = RATE_MATRIX[input.vehicleClass][input.serviceMode];
  if (!rate) {
    throw new Error(
      `INVALID_COMBINATION: ${input.vehicleClass} × ${input.serviceMode}`
    );
  }

  const resolvedDurationMin: number =
    typeof input.estimatedDurationMin === 'number' ? input.estimatedDurationMin :
    typeof input.durationSec          === 'number' ? Math.floor(input.durationSec / 60) : 0;

  const baseFareKobo     = rate.baseFare;
  const distanceFareKobo = rate.perKm * input.distanceKm;
  const timeFareKobo     = rate.perMin * resolvedDurationMin;
  const rawSubtotalKobo  = baseFareKobo + distanceFareKobo + timeFareKobo;

  // Early bird
  const hoursToDeparture = (input.departureAt.getTime() - input.bookingAt.getTime()) / 3600000;
  const earlyBirdBps = hoursToDeparture >= 672 ? 1000 : hoursToDeparture >= 336 ? 500 : 0;

  // Surge — only when eligible
  let effectiveMultiplierBps = 10000;
  let surgeTierApplied: SurgeTier = 'NONE';

  const surgeAllowed = isSurgeEligible(
    input.vehicleClass, input.serviceMode, input.departureAt, input.bookingAt
  );

  if (surgeAllowed && !(input.subscriptionSurgeImmunityDays && input.subscriptionSurgeImmunityDays > 0)) {
    const s = calculateDynamicSurgeBps(input.departureAt, input.bookingAt);
    effectiveMultiplierBps = s.bps;
    surgeTierApplied       = s.tier;
  }

  let surgeAdjustedKobo = Number(mulBps(rawSubtotalKobo, effectiveMultiplierBps));

  if (earlyBirdBps > 0) {
    surgeAdjustedKobo -= Number(mulBps(surgeAdjustedKobo, earlyBirdBps));
  }

  // Holiday uplift
  let holidayWindowApplied: HolidayWindow = 'NONE';
  if (input.isDynamicNationalHoliday) {
    surgeAdjustedKobo    = Number(mulBps(surgeAdjustedKobo, 12500));
    holidayWindowApplied = 'NATIONAL_PUBLIC_HOLIDAY';
  } else if (input.isCustomStateHoliday) {
    surgeAdjustedKobo    = Number(mulBps(surgeAdjustedKobo, 11000));
    holidayWindowApplied = 'LAGOS_STATE_HOLIDAY';
  } else if (isNigerianPublicHoliday(input.departureAt)) {
    surgeAdjustedKobo    = Number(mulBps(surgeAdjustedKobo, 12500));
    holidayWindowApplied = 'NATIONAL_PUBLIC_HOLIDAY';
  }

  const trafficSurchargeKobo = input.trafficSurchargeKobo ?? 0;
  const preTaxSubtotalKobo   = surgeAdjustedKobo + trafficSurchargeKobo;

  const bookingFeeKobo = Number(pct(preTaxSubtotalKobo, BOOKING_FEE_NUMERATOR, BOOKING_FEE_DENOMINATOR));
  const vatKobo        = Number(pct(bookingFeeKobo, VAT_NUMERATOR, VAT_DENOMINATOR));
  const rifLevyKobo    = RIF_LEVY_KOBO;
  const unionLevyKobo  = UNION_LEVY_KOBO;
  const grandTotalKobo = preTaxSubtotalKobo + bookingFeeKobo + vatKobo + rifLevyKobo + unionLevyKobo;

  return {
    baseFareKobo, distanceFareKobo, rawSubtotalKobo,
    surgeTierApplied, holidayWindowApplied, effectiveMultiplierBps,
    surgeAdjustedKobo, trafficSurchargeKobo, preTaxSubtotalKobo,
    bookingFeeKobo, vatKobo, rifLevyKobo, unionLevyKobo,
    grandTotalKobo, grandTotalFormatted: formatKoboAsNaira(grandTotalKobo),
    isNegotiatedFare: false,
  };
}

// ─── DEFICIT MITIGATION ───────────────────────────────────────────────────────

export const MINIMUM_WALLET_RESERVE_KOBO = 100000;

export interface SurchargeDeficitResult {
  deficitKobo:      number;
  recoveryPlanCode: 'DEFERRED_INSTALLMENT' | 'PARTIAL_CREDIT_LOCK' | 'GRACE_SETTLED' | 'NO_DEFICIT';
  installmentKobo:  number;
  gracePeriodDays:  number;
  blockNextBooking: boolean;
  message:          string;
}

export function evaluateSurchargeDeficit(
  walletBalanceKobo: number,
  surchargeKobo:     number,
): SurchargeDeficitResult {
  const projectedBalance = walletBalanceKobo - surchargeKobo;

  if (projectedBalance >= 0) {
    return { deficitKobo: 0, recoveryPlanCode: 'NO_DEFICIT', installmentKobo: 0, gracePeriodDays: 0, blockNextBooking: false, message: 'Surcharge settled in full.' };
  }

  const deficitKobo = Math.abs(projectedBalance);

  if (deficitKobo <= 200000) {
    return {
      deficitKobo, recoveryPlanCode: 'GRACE_SETTLED', installmentKobo: deficitKobo,
      gracePeriodDays: 7, blockNextBooking: false,
      message: `A small surcharge balance of ${formatKoboAsNaira(deficitKobo)} will be recovered on your next wallet top-up.`,
    };
  }

  if (deficitKobo <= 1000000) {
    const installmentKobo = Math.ceil((deficitKobo * 40) / 100);
    return {
      deficitKobo, recoveryPlanCode: 'DEFERRED_INSTALLMENT', installmentKobo,
      gracePeriodDays: 14, blockNextBooking: false,
      message: `A surcharge balance of ${formatKoboAsNaira(deficitKobo)} will be recovered in instalments of ${formatKoboAsNaira(installmentKobo)} over your next Cruises.`,
    };
  }

  const blockThreshold = MINIMUM_WALLET_RESERVE_KOBO * 3;
  return {
    deficitKobo, recoveryPlanCode: 'PARTIAL_CREDIT_LOCK', installmentKobo: deficitKobo,
    gracePeriodDays: 3, blockNextBooking: deficitKobo > blockThreshold,
    message: `Your wallet has a surcharge balance of ${formatKoboAsNaira(deficitKobo)}. Please top up to continue booking.`,
  };
}