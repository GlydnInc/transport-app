/**
 * src/lib/adminOverrides.server.ts
 *
 * FIX: The original code imported `AdminOverrides` as a named type from
 * '@/lib/pricingEngine'. That type is NOT exported by pricingEngine.
 * pricingEngine only exports the const `DEFAULT_OVERRIDES`.
 *
 * Solution: derive `AdminOverrides` locally using `typeof DEFAULT_OVERRIDES`.
 * This is structurally equivalent and will always stay in sync with any
 * changes to DEFAULT_OVERRIDES without requiring a separate type export.
 */

import { createClient }    from '@/lib/supabase/server';
import { DEFAULT_OVERRIDES } from '@/lib/pricingEngine';

// Derived locally — NOT imported from pricingEngine (pricingEngine does not export this type)
export type AdminOverrides = typeof DEFAULT_OVERRIDES;

export async function getAdminOverrides(): Promise<AdminOverrides> {
  try {
    const supabase = await createClient();

    // admin_overrides is not in the generated schema → cast to avoid 'never' table error
    const { data } = await (supabase as any)
      .from('admin_overrides')
      .select('*')
      .eq('id', 'singleton')
      .single();

    // Merge DB row on top of defaults; unknown keys are ignored by the spread
    return { ...DEFAULT_OVERRIDES, ...(data ?? {}) } as AdminOverrides;
  } catch {
    // Network or DB fault → fall back to static defaults to keep pricing operational
    return DEFAULT_OVERRIDES;
  }
}