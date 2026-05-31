import { createClient }                        from '@/lib/supabase/server';
import { DEFAULT_OVERRIDES }                   from '@/lib/pricingEngine';

// AdminOverrides inlined here — pricingEngine only exports DEFAULT_OVERRIDES shape
export type AdminOverrides = typeof DEFAULT_OVERRIDES;

export async function getAdminOverrides(): Promise<AdminOverrides> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('admin_overrides' as any)
      .select('*')
      .eq('id', 'singleton')
      .single();
    return { ...DEFAULT_OVERRIDES, ...(data ?? {}) } as AdminOverrides;
  } catch {
    return DEFAULT_OVERRIDES;
  }
}