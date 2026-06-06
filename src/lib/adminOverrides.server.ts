// src/lib/adminOverrides.server.ts
import { createClient } from '@/lib/supabase/server';

// ─── Default override shape ───────────────────────────────────────────────────
// Defined here — not in pricingEngine (pricing engine has no admin concept).
// All values are the safe production defaults; DB row merges on top.

export const DEFAULT_OVERRIDES = {
  surgeMultiplierCapBps:    25000,   // max 2.5× surge
  peakTrafficRateKoboPerMin: 2500,
  rifLevyKobo:              2000,
  unionLevyKobo:            5000,
  bookingFeeBps:            500,     // 5%
  vatBps:                   75,      // 0.75% of booking fee
  minimumWalletReserveKobo: 100000,
  priorityEscrowPct:        25,      // 25% installment for PRIORITY bookings
  deficitGraceWindowDays:   7,
  deficitInstallmentCapKobo: 1000000,
  blockOnDeficitAboveKobo:  300000,
} as const;

export type AdminOverrides = typeof DEFAULT_OVERRIDES;

// ─── Fetcher ──────────────────────────────────────────────────────────────────

export async function getAdminOverrides(): Promise<AdminOverrides> {
  try {
    const supabase = await createClient();

    // admin_overrides not in generated schema — cast to bypass type guard
    const { data } = await (supabase as any)
      .from('admin_overrides')
      .select('*')
      .eq('id', 'singleton')
      .single();

    // DB row merged over defaults; unknown keys ignored by spread
    return { ...DEFAULT_OVERRIDES, ...(data ?? {}) } as AdminOverrides;
  } catch {
    // Network or DB fault — fall back to static defaults; pricing stays operational
    return DEFAULT_OVERRIDES;
  }
}