// src/lib/pricingEngine.ts

export type RouteClass =
  | "ECONOMY_B"
  | "ECONOMY_A"
  | "BUSINESS_B"
  | "BUSINESS_A"
  | "FIRST_A_MINUS"
  | "FIRST_A_PLUS"
  | "PREMIUM";

export type ServiceCategory =
  | "SHARE"
  | "CHARTER"
  | "EXPRESS"
  | "EXECUTIVE"
  | "TRAVEL";

export interface PricingConfig {
  baseFareKobo: number;
  allowsSurge: boolean;
  minSpeedThresholdKmh: number;
  peakTrafficRateKoboPerMin: number;
  offPeakTrafficRateKoboPerMin: number;
}

// Complete 7 Vehicle Class x 5 Service Category Combinatorial Matrix Validation Matrix
const PRICING_MATRIX: Record<RouteClass, Record<ServiceCategory, PricingConfig | null>> = {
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

// Safe pure integer-basis points utilities (1 Bps = 0.01%)
export function mulBps(value: bigint, bps: bigint): bigint {
  return (value * bps) / 10000n;
}

export function pct(value: bigint, percentage: bigint): bigint {
  return (value * percentage) / 100n;
}

// Stateful Telemetry Tracking Subsystem
export class TrafficSurchargeTracker {
  private totalAccrued: bigint = 0n;
  private lowSpeedDurationMs: number = 0;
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
    const hours = timeDate.getUTCHours() + 1; // Explicit Lagos UTC+1 Offset Alignment
    const isPeak = (hours >= 6.5 && hours <= 10) || (hours >= 16 && hours <= 21);
    const ratePerMin = isPeak ? this.config.peakTrafficRateKoboPerMin : this.config.offPeakTrafficRateKoboPerMin;

    if (speedKmh < this.config.minSpeedThresholdKmh) {
      this.normalizationTimerMs = 0;
      this.currentLowSpeedSequenceMs += elapsedMs;

      if (this.insideLowSpeedWindow) {
        this.totalAccrued += (BigInt(elapsedMs) * BigInt(ratePerMin)) / 60000n;
      } else if (this.currentLowSpeedSequenceMs >= 300000) { // 5-Minute Continuous Aggregation Gate
        this.insideLowSpeedWindow = true;
        const remainderMs = this.currentLowSpeedSequenceMs - 300000;
        this.totalAccrued += (BigInt(remainderMs) * BigInt(ratePerMin)) / 60000n;
      }
    } else {
      if (this.insideLowSpeedWindow) {
        this.normalizationTimerMs += elapsedMs;
        if (this.normalizationTimerMs >= 30000) { // 30-Second Normalization Boundary Reset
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

export interface 11StepPipelineInput {
  routeClass: RouteClass;
  serviceCategory: ServiceCategory;
  baseFareKobo: number;
  proximityBps: number;
  holidayBps: number;
  trafficSurchargeKobo: number;
  hasManualOverride: boolean;
  badgeDiscountBps: number;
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

export function execute11StepPipeline(input: 11StepPipelineInput): PipelineResult {
  const config = PRICING_MATRIX[input.routeClass][input.serviceCategory];
  if (!config) {
    throw new Error(`INVALID_OPERATIONAL_COMBINATION: ${input.routeClass} is not valid for ${input.serviceCategory}`);
  }

  // Step 1: Base Matrix Configuration
  const s1_base = BigInt(input.baseFareKobo);

  // Step 2: Un-compounded Surge Determination
  const surgeBps = config.allowsSurge ? BigInt(Math.max(input.proximityBps, input.holidayBps)) : 10000n;

  // Step 3: Scaled Surge Resolution
  const s3_surgedBase = mulBps(s1_base, surgeBps);

  // Step 4: Telemetry Accrual Inclusion
  const s4_traffic = BigInt(input.trafficSurchargeKobo);

  // Step 5: Core Operations Subtotal
  const s5_subtotal = s3_surgedBase + s4_traffic;

  // Step 6: Manual Concierge Surcharge Assessment (+5% Fee Condition)
  const s6_manual = input.hasManualOverride ? pct(s5_subtotal, 5n) : 0n;

  // Step 7: Loyalty Account Relief Verification
  const baseForDiscount = s5_subtotal + s6_manual;
  const s7_discount = mulBps(baseForDiscount, BigInt(input.badgeDiscountBps));

  const postDiscountTotal = baseForDiscount - s7_discount;

  // Step 8: Platform Infrastructure Surcharge (5% Booking Fee)
  const s8_bookingFee = pct(postDiscountTotal, 5n);

  // Step 9: Regional Fiscal Value Added Tax Evaluation (7.5% Nigerian VAT)
  const s9_vat = (postDiscountTotal * 75n) / 1000n;

  // Step 10: Statutory Levy Matrix Integration (₦20 RIF / ₦50 Union Fee in Kobo Fractions)
  const s10_levies = 2000n + 5000n;

  // Step 11: Total Balanced Ledger Resolution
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
