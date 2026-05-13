// src/lib/fintech-engine.ts
import { createClient } from '@/lib/supabase-clients';
import { createHmac } from 'crypto';

// ============================================================
// TYPES - Harmonized to prevent UI breakage
// ============================================================
export type TripClass = 'economy' | 'business' | 'first_class' | 'premium' | 'cargo';

export interface PricingConfig {
  base_fare: number;
  per_km_rate: number;
  per_min_rate: number;
  service_fee_pct: number;
  tax_pct: number;
  glydn_commission_pct: number;
  surge_multiplier: number;
}

export interface FareBreakdown {
  base_fare: number;
  distance_fare: number;
  time_fare: number;
  service_fee: number;
  tax_amount: number;
  total_fare: number;
  escrow_amount: number;
  glydn_commission: number;
  driver_payout: number;
  currency: string;
}

// ... [Keep all interfaces from Claude's new code here] ...

// ============================================================
// PRICING ENGINE - Optimized for Lagos Traffic Logic
// ============================================================
export async function getPricingConfig(
  tripClass: TripClass,
  region: string = 'Lagos'
): Promise<PricingConfig> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('pricing_config')
    .select('*')
    .eq('region', region)
    .eq('trip_class', tripClass)
    .eq('is_active', true)
    .single();

  if (error || !data) {
    // Default Fallbacks for Launch (Naira)
    const fallbacks: Record<TripClass, PricingConfig> = {
      economy: { base_fare: 500, per_km_rate: 120, per_min_rate: 20, service_fee_pct: 5, tax_pct: 7.5, glydn_commission_pct: 12, surge_multiplier: 1 },
      business: { base_fare: 1200, per_km_rate: 250, per_min_rate: 40, service_fee_pct: 5, tax_pct: 7.5, glydn_commission_pct: 12, surge_multiplier: 1 },
      first_class: { base_fare: 3000, per_km_rate: 500, per_min_rate: 100, service_fee_pct: 5, tax_pct: 7.5, glydn_commission_pct: 12, surge_multiplier: 1 },
      premium: { base_fare: 2000, per_km_rate: 350, per_min_rate: 60, service_fee_pct: 5, tax_pct: 7.5, glydn_commission_pct: 12, surge_multiplier: 1 },
      cargo: { base_fare: 2500, per_km_rate: 300, per_min_rate: 50, service_fee_pct: 5, tax_pct: 7.5, glydn_commission_pct: 12, surge_multiplier: 1 }
    };
    return fallbacks[tripClass];
  }
  return data;
}

// ... [Insert all functions from Claude's code: calculateFare, checkWallet, initiateKoraPayment, etc.] ...