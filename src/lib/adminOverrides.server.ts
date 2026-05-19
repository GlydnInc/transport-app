import { createClient } from '@/lib/supabase/server';
import { AdminOverrides, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';

export async function getAdminOverrides(): Promise<AdminOverrides> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('admin_overrides')
      .select('*')
      .eq('id', 'singleton')
      .single();

    return { ...DEFAULT_OVERRIDES, ...data } as AdminOverrides;
  } catch {
    return DEFAULT_OVERRIDES;
  }
}