/**
 * GLYDN CORE MATHEMATICAL PRICING ENGINE
 * File: src/lib/pricingEngine.ts
 */

export interface PricingInput {
  baseFareKobo:      number;
  distanceKm:        number;
  durationSec:       number;
  proximityBps:      number;
  holidayBps:        number;
  hasManualOverride: boolean;
}

export interface AdminOverrides {
  allowsSurge:       boolean;
  proximityBps:      number;
  holidayBps:        number;
  hasManualOverride: boolean;
}

export const DEFAULT_OVERRIDES: AdminOverrides = {
  allowsSurge:       true,
  proximityBps:      0,
  holidayBps:        0,
  hasManualOverride: false
};

export interface PricingOutput {
  baseKobo:        number;
  distanceKobo:    number;
  durationKobo:    number;
  subtotalKobo:    number;
  surgeKobo:       number;
  manualKobo:      number;
  bookingFeeKobo:  number;
  vatKobo:         number;
  finalGrossKobo:  number;
}

function bpsBigInt(kobo: number, bps: number): bigint {
  return (BigInt(kobo) * BigInt(bps)) / 10000n;
}

function pctBigInt(value: bigint, percentage: bigint): bigint {
  return (value * percentage) / 100n;
}

const BOOKING_FEE_NUMERATOR = 5n;
const BOOKING_FEE_DENOMINATOR = 100n; 
const VAT_NUMERATOR = 75n;
const VAT_DENOMINATOR = 1000n; 

export class RealtimePricingEngine {
  private totalAccrued: bigint = 0n;
  private lastEvaluatedTimestamp: number | null = null;

  public startPricingSession(initialTimestamp: number) {
    this.lastEvaluatedTimestamp = initialTimestamp;
    this.totalAccrued = 0n;
  }

  public trackActiveInterval(currentTimestamp: number, ratePerMin: number) {
    if (this.lastEvaluatedTimestamp === null) {
      this.lastEvaluatedTimestamp = currentTimestamp;
      return;
    }
    const elapsedMs = currentTimestamp - this.lastEvaluatedTimestamp;
    if (elapsedMs <= 0) return;

    this.totalAccrued += (BigInt(elapsedMs) * BigInt(ratePerMin)) / 60000n;
    this.lastEvaluatedTimestamp = currentTimestamp;
  }

  public getLiveAccrualKobo(): number {
    return Number(this.totalAccrued);
  }
}

export function computePreflightReservationGross(input: PricingInput, config: AdminOverrides): PricingOutput {
  const b_kobo = BigInt(input.baseFareKobo);
  const dist_kobo = BigInt(Math.floor(input.distanceKm * 25000)); 
  const dur_kobo = BigInt(Math.floor(input.durationSec * 50));   

  const s1_subtotal = b_kobo + dist_kobo + dur_kobo;
  const surgeBps = config.allowsSurge ? BigInt(Math.max(input.proximityBps, input.holidayBps)) : 0n;
  const s5_surge = (s1_subtotal * surgeBps) / 10000n;
  const s5_subtotal = s1_subtotal + s5_surge;

  const s6_manual = input.hasManualOverride ? pctBigInt(s5_subtotal, 5n) : 0n;
  const postDiscountTotal = s5_subtotal + s6_manual;

  const s8_bookingFee = (postDiscountTotal * BOOKING_FEE_NUMERATOR) / BOOKING_FEE_DENOMINATOR;
  const s9_vat = (postDiscountTotal * VAT_NUMERATOR) / VAT_DENOMINATOR;
  const finalGross = postDiscountTotal + s8_bookingFee + s9_vat;

  return {
    baseKobo:        Number(b_kobo),
    distanceKobo:    Number(dist_kobo),
    durationKobo:    Number(dur_kobo),
    subtotalKobo:    Number(s1_subtotal),
    surgeKobo:       Number(s5_surge),
    manualKobo:      Number(s6_manual),
    bookingFeeKobo:  Number(s8_bookingFee),
    vatKobo:         Number(s9_vat),
    finalGrossKobo:  Number(finalGross)
  };
}