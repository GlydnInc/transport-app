import { createClient } from '@/lib/supabase/server';

// ── Return shape (canonical — matches S4 acceptance criteria) ──
export interface SurgeResult {
  calendar_surge_multiplier: number;      // Category A
  prebooking_surge_multiplier: number;    // Category B
  availability_surge_multiplier: number;  // Category C
  demand_surge_multiplier: number;        // Category D
  combined_surge_multiplier: number;      // final stacked (capped)
  surge_tier: SurgeTierLabel;
  surge_capped: boolean;                  // true → PD3 Gold-Ink pill
  early_bird_discount_pct: number;        // >0 only when B freeze applies
  admin_override_active: boolean;
}

export type SurgeTierLabel =
  | 'NONE'
  | 'LOW'
  | 'MODERATE'
  | 'HIGH'
  | 'VERY_HIGH'
  | 'CAPPED';

export interface SurgeInput {
  departure_at: Date;             // UTC scheduled departure
  booked_at: Date;                // UTC now() at booking time
  seats_remaining: number;        // current available seats on cruise
  cabin_class: string;            // e.g. 'Economy A', 'Business B'
  origin_location_id?: string;    // uuid — for admin override lookup
  destination_location_id?: string;
  loyalty_tier?: string;          // BRONZE|SILVER|GOLD|DIAMOND|PLATINUM
}

// Loyalty tiers that freeze surge (Early Bird + Category B lock)
const LOYALTY_FREEZE_TIERS = new Set(['GOLD', 'DIAMOND', 'PLATINUM']);

// Surge cap absolute ceiling (matches surge_rules.surge_cap default)
const ABSOLUTE_CAP = 2.0000;

// Early bird freeze threshold in days (canonical: 28)
const EARLY_BIRD_FREEZE_DAYS = 28;

// Hours difference between two dates
function hoursBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / (1000 * 60 * 60);
}

// Days difference between two dates
function daysBetween(from: Date, to: Date): number {
  return hoursBetween(from, to) / 24;
}

// Map combined multiplier to tier label
function resolveTierLabel(multiplier: number, capped: boolean): SurgeTierLabel {
  if (capped) return 'CAPPED';
  if (multiplier >= 1.75) return 'VERY_HIGH';
  if (multiplier >= 1.40) return 'HIGH';
  if (multiplier >= 1.20) return 'MODERATE';
  if (multiplier > 1.00)  return 'LOW';
  return 'NONE';
}

export async function calculateSurge(input: SurgeInput): Promise<SurgeResult> {
  const supabase = createClient();

  const hoursAhead = hoursBetween(input.booked_at, input.departure_at);
  const daysAhead  = daysBetween(input.booked_at, input.departure_at);

  // ── 1. Check admin override first — takes full precedence ──
  const { data: overrides } = await (supabase as any)
    .from('surge_admin_overrides')
    .select('forced_multiplier, force_cap_display')
    .eq('is_active', true)
    .lte('active_from', input.departure_at.toISOString())
    .gte('active_until', input.departure_at.toISOString())
    .or(
      `origin_location_id.is.null,origin_location_id.eq.${input.origin_location_id ?? 'null'}`
    )
    .limit(1);

  if (overrides && overrides.length > 0) {
    const ov = overrides[0];
    const m  = Number(ov.forced_multiplier);
    const capped = ov.force_cap_display === true || m >= ABSOLUTE_CAP;
    return {
      calendar_surge_multiplier:      m,
      prebooking_surge_multiplier:    1.0,
      availability_surge_multiplier:  1.0,
      demand_surge_multiplier:        1.0,
      combined_surge_multiplier:      m,
      surge_tier:                     resolveTierLabel(m, capped),
      surge_capped:                   capped,
      early_bird_discount_pct:        0,
      admin_override_active:          true,
    };
  }

  // ── 2. Fetch all active surge rules ──
  const { data: rules, error } = await (supabase as any)
    .from('surge_rules')
    .select(
      'category, multiplier, surge_cap, min_hours_before, max_hours_before, ' +
      'capacity_threshold, early_bird_discount_pct, freeze_threshold_days, cabin_class'
    )
    .eq('is_active', true);

  if (error || !rules) {
    // Fail open — no surge applied if rules unavailable
    return buildNoneResult();
  }

  // ── 3. Early Bird check (Category B, freeze logic) ──
  // If booking is ≥28 days ahead AND loyalty tier freezes surge,
  // return Early Bird discount only — all surge frozen at 1.00×
  const earlyBirdRule = rules.find(
    (r: any) =>
      r.category === 'B' &&
      r.freeze_threshold_days != null &&
      daysAhead >= r.freeze_threshold_days
  );

  const isEarlyBird = earlyBirdRule != null;
  const loyaltyFreezes =
    input.loyalty_tier != null &&
    LOYALTY_FREEZE_TIERS.has(input.loyalty_tier);

  if (isEarlyBird && loyaltyFreezes) {
    return {
      calendar_surge_multiplier:      1.0,
      prebooking_surge_multiplier:    1.0,
      availability_surge_multiplier:  1.0,
      demand_surge_multiplier:        1.0,
      combined_surge_multiplier:      1.0,
      surge_tier:                     'NONE',
      surge_capped:                   false,
      early_bird_discount_pct:        Number(earlyBirdRule.early_bird_discount_pct ?? 0),
      admin_override_active:          false,
    };
  }

  // ── 4. Category A: Calendar/Holiday surge ──
  // Check if departure_at date matches a live holiday entry
  const departureDateStr = input.departure_at.toISOString().slice(0, 10);

  const { data: holidayRows } = await (supabase as any)
    .from('surge_holiday_calendar')
    .select('override_multiplier, surge_rule_id')
    .eq('holiday_date', departureDateStr)
    .eq('country_code', 'NG')
    .eq('is_active', true)
    .limit(1);

  let calendarMultiplier = 1.0;
  if (holidayRows && holidayRows.length > 0) {
    const hol = holidayRows[0];
    if (hol.override_multiplier != null) {
      calendarMultiplier = Number(hol.override_multiplier);
    } else {
      // Look up the linked rule's multiplier
      const linkedRule = rules.find((r: any) => r.id === hol.surge_rule_id);
      if (linkedRule) calendarMultiplier = Number(linkedRule.multiplier);
    }
  } else {
    // No holiday — check weekend peak (Cat A, rule_name match)
    const isWeekend = [0, 6].includes(input.departure_at.getUTCDay());
    if (isWeekend) {
      const weekendRule = rules.find(
        (r: any) => r.category === 'A' && r.rule_name === 'Weekend Peak'
      );
      if (weekendRule) calendarMultiplier = Number(weekendRule.multiplier);
    }
  }

  // ── 5. Category B: Pre-booking advance window surge ──
  let prebookingMultiplier   = 1.0;
  let earlyBirdDiscountPct   = 0;

  if (isEarlyBird) {
    // Early Bird applies but loyalty tier does NOT freeze
    // → discount on prebooking, no advance-window surge
    earlyBirdDiscountPct   = Number(earlyBirdRule.early_bird_discount_pct ?? 0);
    prebookingMultiplier   = 1.0;
  } else {
    // Match hours ahead to a Category B advance-window rule
    const catBRules = rules
      .filter(
        (r: any) =>
          r.category === 'B' &&
          r.freeze_threshold_days == null &&
          (r.cabin_class == null || r.cabin_class === input.cabin_class)
      )
      .sort((a: any, b: any) => Number(b.multiplier) - Number(a.multiplier));

    for (const rule of catBRules) {
      const minH = rule.min_hours_before != null ? Number(rule.min_hours_before) : -Infinity;
      const maxH = rule.max_hours_before != null ? Number(rule.max_hours_before) : Infinity;
      if (hoursAhead >= minH && hoursAhead < maxH) {
        prebookingMultiplier = Number(rule.multiplier);
        break;
      }
    }
  }

  // ── 6. Category C: Availability/capacity surge ──
  // Take highest-multiplier rule whose threshold >= seats_remaining
  const catCRules = rules
    .filter(
      (r: any) =>
        r.category === 'C' &&
        r.capacity_threshold != null &&
        input.seats_remaining <= Number(r.capacity_threshold)
    )
    .sort((a: any, b: any) => Number(b.multiplier) - Number(a.multiplier));

  const availabilityMultiplier =
    catCRules.length > 0 ? Number(catCRules[0].multiplier) : 1.0;

  // ── 7. Category D: Demand surge ──
  // Category D does NOT double-stack with Category C.
  // If C is active (>1.0), D is suppressed.
  // D rules have no threshold — driven by external signal.
  // At MVP: D defaults to NONE (no telemetry source yet).
  // Admin override (above) is the mechanism to force D surge.
  const demandMultiplier = availabilityMultiplier > 1.0 ? 1.0 : 1.0;
  // Note: demandMultiplier will be wired to telemetry in Phase 2.
  // Currently resolves to 1.0 always (no double-stack, no source).

  // ── 8. Stack multipliers and apply cap ──
  // Stacking formula: A × max(B, C, D) — categories do not compound
  // B, C, D are competitive (highest wins), then multiplied by A
  const competitiveMultiplier = Math.max(
    prebookingMultiplier,
    availabilityMultiplier,
    demandMultiplier
  );

  const rawCombined = calendarMultiplier * competitiveMultiplier;

  // Apply per-rule surge_cap (use lowest cap across active rules as ceiling)
  const activeCaps = rules
    .filter((r: any) => r.surge_cap != null)
    .map((r: any) => Number(r.surge_cap));
  const effectiveCap = activeCaps.length > 0
    ? Math.min(...activeCaps, ABSOLUTE_CAP)
    : ABSOLUTE_CAP;

  const surge_capped     = rawCombined >= effectiveCap;
  const combinedFinal    = Math.min(rawCombined, effectiveCap);

  return {
    calendar_surge_multiplier:      calendarMultiplier,
    prebooking_surge_multiplier:    prebookingMultiplier,
    availability_surge_multiplier:  availabilityMultiplier,
    demand_surge_multiplier:        demandMultiplier,
    combined_surge_multiplier:      Number(combinedFinal.toFixed(4)),
    surge_tier:                     resolveTierLabel(combinedFinal, surge_capped),
    surge_capped,
    early_bird_discount_pct:        earlyBirdDiscountPct,
    admin_override_active:          false,
  };
}

function buildNoneResult(): SurgeResult {
  return {
    calendar_surge_multiplier:      1.0,
    prebooking_surge_multiplier:    1.0,
    availability_surge_multiplier:  1.0,
    demand_surge_multiplier:        1.0,
    combined_surge_multiplier:      1.0,
    surge_tier:                     'NONE',
    surge_capped:                   false,
    early_bird_discount_pct:        0,
    admin_override_active:          false,
  };
}