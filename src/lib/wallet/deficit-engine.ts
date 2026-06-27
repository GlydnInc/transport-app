// src/lib/wallet/deficit-engine.ts
// GLYDN — Deficit Engine (Option A — standalone)
// Called by src/lib/bookings/processBooking.ts before wallet debit.
//
// TIERS (canonical — not DB-overridable):
//   Tier 1 ≤ ₦2,000  (200_000 kobo): silent grace, booking allowed, no recovery
//   Tier 2 ≤ ₦10,000 (1_000_000 kobo): 40% recovery deducted from this booking debit
//   Tier 3 > ₦10,000: hard block — top-up required before booking
//
// UNIT: all values in kobo (bigint). Caller converts naira → kobo before calling.

const TIER1_CEILING_KOBO = 200_000n;   // ₦2,000
const TIER2_CEILING_KOBO = 1_000_000n; // ₦10,000
const TIER2_RECOVERY_RATE = 0.4;       // 40% of outstanding deficit

const SURCHARGE_BUFFER_KOBO = 100_000n; // ₦1,000 added to every wallet debit

// ── Types ─────────────────────────────────────────────────────────────────────

export type DeficitAssessment =
  | { blocked: false; tier: 1 | 2 | null; recovery_kobo: bigint }
  | { blocked: true;  tier: 3;            top_up_required_kobo: bigint };

export interface DeficitInput {
  deficit_kobo: bigint;
}

// ── Core assessment ───────────────────────────────────────────────────────────

export function assessDeficit(input: DeficitInput): DeficitAssessment {
  const d = input.deficit_kobo;

  if (d <= 0n) {
    return { blocked: false, tier: null, recovery_kobo: 0n };
  }

  if (d <= TIER1_CEILING_KOBO) {
    return { blocked: false, tier: 1, recovery_kobo: 0n };
  }

  if (d <= TIER2_CEILING_KOBO) {
    const recovery = BigInt(Math.ceil(Number(d) * TIER2_RECOVERY_RATE));
    return { blocked: false, tier: 2, recovery_kobo: recovery };
  }

  // Tier 3 — hard block
  const top_up_required_kobo = d - TIER2_CEILING_KOBO;
  return { blocked: true, tier: 3, top_up_required_kobo };
}

// ── Total wallet debit including buffer + Tier 2 recovery ─────────────────────

export function totalDebitKobo(
  fare_kobo:  bigint,
  assessment: DeficitAssessment
): bigint {
  const recovery = !assessment.blocked && assessment.tier === 2
    ? assessment.recovery_kobo
    : 0n;
  return fare_kobo + SURCHARGE_BUFFER_KOBO + recovery;
}

// ── Updated deficit after Tier 2 recovery applied ─────────────────────────────

export function updatedDeficitAfterRecovery(
  current_deficit_kobo: bigint,
  recovery_kobo:        bigint
): bigint {
  const result = current_deficit_kobo - recovery_kobo;
  return result < 0n ? 0n : result;
}

// ── Tier 3 block message (user-facing) ────────────────────────────────────────

export function tier3BlockMessage(top_up_required_kobo: bigint): string {
  const naira = (Number(top_up_required_kobo) / 100).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `Your account has an outstanding balance that must be cleared before booking. Please top up ₦${naira} to continue.`;
}