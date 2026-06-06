// src/lib/cliqque/eligibility.ts
// Cliqque eligibility engine — all business rules enforced here
// Admin CRM has absolute override authority; this engine is the default path

import type { SupabaseClient } from '@supabase/supabase-js';

// ── Tier hierarchy ─────────────────────────────────────────────────────────────
// GOLD < DIAMOND < PLATINUM
// Higher tier can join lower tier's Cliqque; lower cannot join higher.
// Diamond CANNOT join Platinum.

export type CliqqueTier = 'GOLD' | 'DIAMOND' | 'PLATINUM';

const TIER_RANK: Record<CliqqueTier, number> = {
  GOLD:     1,
  DIAMOND:  2,
  PLATINUM: 3,
};

// A member can join a Cliqque whose min_tier is equal to or below their own tier.
// Diamond cannot join Platinum (rank 2 cannot join rank 3).
export function canJoinTier(
  memberTier: CliqqueTier,
  groupMinTier: CliqqueTier,
): boolean {
  const memberRank = TIER_RANK[memberTier];
  const groupRank  = TIER_RANK[groupMinTier];
  // Diamond (2) cannot join Platinum (3)
  if (memberRank === 2 && groupRank === 3) return false;
  // Member rank must be >= group's min tier rank
  return memberRank >= groupRank;
}

// ── Vehicle class gating ───────────────────────────────────────────────────────
// Single Cliqque: CHARTER_SEDAN, CHARTER_SUV, CHARTER_MPV, CHARTER_MICROBUS, CHARTER_MINIBUS
// 2–4 Cliqques combined: CHARTER_MIDIBUS, CHARTER_TRANSIT_BUS

export type CliqqueVehicleClass =
  | 'CHARTER_SEDAN'
  | 'CHARTER_SUV'
  | 'CHARTER_MPV'
  | 'CHARTER_MICROBUS'
  | 'CHARTER_MINIBUS'
  | 'CHARTER_MIDIBUS'
  | 'CHARTER_TRANSIT_BUS';

export const COMBINED_ONLY_VEHICLES: CliqqueVehicleClass[] = [
  'CHARTER_MIDIBUS',
  'CHARTER_TRANSIT_BUS',
];

export function requiresCombinedGroups(vehicleClass: CliqqueVehicleClass): boolean {
  return COMBINED_ONLY_VEHICLES.includes(vehicleClass);
}

// ── Max groups per Cruiser ─────────────────────────────────────────────────────
// 4 total. Only 1 required for Sedan/SUV/MPV/Microbus/Minibus Charter.
// 2+ required for Midibus/Transit Bus combination eligibility.
export const MAX_CLIQQUE_GROUPS_PER_CRUISER = 4;

// ── Acceptance window ──────────────────────────────────────────────────────────
// Based on lead time between now and scheduled Cruise departure.

export function getAcceptanceWindowHours(scheduledPickupAt: Date): number {
  const hoursUntilCruise = (scheduledPickupAt.getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntilCruise >= 22 * 24) return 72;       // 22+ days → 72h window
  if (hoursUntilCruise >= 8 * 24)  return 24;       // 8–21 days → 24h window
  if (hoursUntilCruise >= 24)      return 3;        // 24h–7 days → 3h window
  return 0; // too close to departure — no Cliqque booking allowed
}

// ── Surge rules (mirrors pricingEngine GLYDN-defined peaks) ───────────────────
// Surge applies to Cliqque Cruises only on: Jan/Feb, Jun/Jul, Nov/Dec,
// public/national holidays, weekends. Late pre-booking surges:
//   7 days–25h: surge tier 1; 24h–1h: surge tier 2 (seats-availability gated).

const SURGE_MONTHS = new Set([1, 2, 6, 7, 11, 12]); // 1-indexed

function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

// Returns surge multiplier in basis points (0 = no surge)
export function computeCliqqueSurgeBps(scheduledPickupAt: Date): number {
  const month = scheduledPickupAt.getMonth() + 1;
  const isMonthSurge = SURGE_MONTHS.has(month);
  const isWknd       = isWeekend(scheduledPickupAt);
  const hoursUntil   = (scheduledPickupAt.getTime() - Date.now()) / (1000 * 60 * 60);

  // No surge outside surge months/weekends unless late pre-booking
  let surgeBps = 0;

  if (isMonthSurge || isWknd) {
    surgeBps = 1000; // base 10% surge
  }

  // Late pre-booking surcharge (progressive)
  if (hoursUntil <= 24) {
    surgeBps += 500; // +5%
  } else if (hoursUntil <= 7 * 24) {
    surgeBps += 250; // +2.5%
  }

  return surgeBps;
}

// ── Bill split calculator ──────────────────────────────────────────────────────

export type BillSplit = 'INITIATOR_FULL' | 'EQUAL' | 'MAJORITY';

interface SplitResult {
  initiatorShareKobo:  number;
  perMemberShareKobo:  number; // for non-initiator members
  totalFareKobo:       number;
}

// MAJORITY: initiator pays 60%, rest split 40% equally
const MAJORITY_INITIATOR_BPS = 6000;

export function computeBillSplit(
  totalFareKobo: number,
  memberCount:   number, // total including initiator
  split:         BillSplit,
): SplitResult {
  if (memberCount < 2) throw new Error('Cliqque requires at least 2 members.');

  const nonInitiatorCount = memberCount - 1;

  switch (split) {
    case 'INITIATOR_FULL':
      return {
        initiatorShareKobo:  totalFareKobo,
        perMemberShareKobo:  0,
        totalFareKobo,
      };

    case 'EQUAL': {
      const perMember = Math.round(totalFareKobo / memberCount);
      // Remainder goes to initiator
      const initiator = totalFareKobo - perMember * nonInitiatorCount;
      return {
        initiatorShareKobo:  initiator,
        perMemberShareKobo:  perMember,
        totalFareKobo,
      };
    }

    case 'MAJORITY': {
      const initiatorShare = Math.round(totalFareKobo * (MAJORITY_INITIATOR_BPS / 10000));
      const remainder      = totalFareKobo - initiatorShare;
      const perMember      = Math.round(remainder / nonInitiatorCount);
      return {
        initiatorShareKobo:  initiatorShare,
        perMemberShareKobo:  perMember,
        totalFareKobo,
      };
    }
  }
}

// ── Loyalty points (double for Cliqque) ───────────────────────────────────────

const BASE_LOYALTY_POINTS_PER_CRUISE = 100;
const CLIQQUE_LOYALTY_MULTIPLIER     = 2;

export function computeCliqqueLoyaltyPoints(): number {
  return BASE_LOYALTY_POINTS_PER_CRUISE * CLIQQUE_LOYALTY_MULTIPLIER;
}

// ── Full eligibility check ─────────────────────────────────────────────────────

export interface EligibilityCheckResult {
  eligible:  boolean;
  reasons:   string[];
}

export async function checkCliqqueEligibility(
  supabase:          SupabaseClient,
  userId:            string,
  groupId:           string,
  scheduledPickupAt: Date,
): Promise<EligibilityCheckResult> {
  const reasons: string[] = [];

  // 1. User tier
  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('clique_tier, cliqque_group_count')
    .eq('id', userId)
    .single();

  if (!profile?.clique_tier) {
    reasons.push('No Cliqque tier assigned. Minimum Gold required.');
    return { eligible: false, reasons };
  }

  // 2. Group exists + active
  const { data: group } = await (supabase as any)
    .from('cliqque_groups')
    .select('id, min_tier, is_active, expires_at, max_members')
    .eq('id', groupId)
    .single();

  if (!group || !group.is_active) {
    reasons.push('Cliqque group not found or inactive.');
    return { eligible: false, reasons };
  }

  if (new Date(group.expires_at) < new Date()) {
    reasons.push('Cliqque group has expired and must be renewed.');
    return { eligible: false, reasons };
  }

  // 3. Tier eligibility
  if (!canJoinTier(profile.clique_tier as CliqqueTier, group.min_tier as CliqqueTier)) {
    reasons.push(
      `Your tier (${profile.clique_tier}) is not eligible for this Cliqque (min: ${group.min_tier}).`,
    );
    return { eligible: false, reasons };
  }

  // 4. Active membership
  const { data: membership } = await (supabase as any)
    .from('cliqque_members')
    .select('id, strike_count, is_active')
    .eq('group_id', groupId)
    .eq('user_id', userId)
    .single();

  if (!membership || !membership.is_active) {
    reasons.push('Not an active member of this Cliqque.');
    return { eligible: false, reasons };
  }

  if (membership.strike_count >= 3) {
    reasons.push('Membership revoked — 3 strikes reached.');
    return { eligible: false, reasons };
  }

  // 5. Mutual Clique follows — all active members must mutually follow each other
  const { data: members } = await (supabase as any)
    .from('cliqque_members')
    .select('user_id')
    .eq('group_id', groupId)
    .eq('is_active', true);

  const memberIds: string[] = (members ?? []).map((m: { user_id: string }) => m.user_id);

  // Check mutual follows for the requesting user vs all co-members
  for (const coMemberId of memberIds) {
    if (coMemberId === userId) continue;
    const { data: follow } = await (supabase as any)
      .from('clique_follows')
      .select('id')
      .eq('follower_id', userId)
      .eq('following_id', coMemberId)
      .single();
    const { data: followBack } = await (supabase as any)
      .from('clique_follows')
      .select('id')
      .eq('follower_id', coMemberId)
      .eq('following_id', userId)
      .single();
    if (!follow || !followBack) {
      reasons.push(`Mutual Clique follow required with all group members.`);
      return { eligible: false, reasons };
    }
  }

  // 6. Acceptance window: must be bookable
  const windowHours = getAcceptanceWindowHours(scheduledPickupAt);
  if (windowHours === 0) {
    reasons.push('Cruise is too close to departure for a Cliqque booking.');
    return { eligible: false, reasons };
  }

  return { eligible: true, reasons: [] };
}