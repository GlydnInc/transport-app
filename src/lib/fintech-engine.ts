// src/lib/fintech-engine.ts
import { createClient } from '@/lib/supabase-client';

// ============================================================
// TYPES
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

// ============================================================
// PRICING ENGINE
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

/**
 * CALCULATE FARE
 * Main calculation logic to satisfy terminal build
 */
export async function calculateFare(
  distanceKm: number,
  durationMins: number,
  tripClass: TripClass = 'economy'
): Promise<FareBreakdown> {
  const config = await getPricingConfig(tripClass);
  
  const base_fare = config.base_fare;
  const distance_fare = distanceKm * config.per_km_rate;
  const time_fare = durationMins * config.per_min_rate;
  const subtotal = (base_fare + distance_fare + time_fare) * config.surge_multiplier;
  
  const service_fee = subtotal * (config.service_fee_pct / 100);
  const tax_amount = subtotal * (config.tax_pct / 100);
  const total_fare = subtotal + service_fee + tax_amount;
  
  const glydn_commission = total_fare * (config.glydn_commission_pct / 100);

  return {
    base_fare,
    distance_fare,
    time_fare,
    service_fee,
    tax_amount,
    total_fare: Math.round(total_fare),
    escrow_amount: Math.round(total_fare),
    glydn_commission: Math.round(glydn_commission),
    driver_payout: Math.round(total_fare - glydn_commission),
    currency: 'NGN'
  };
}

// ============================================================
// WALLET OPERATIONS
// ============================================================

/**
 * CHECK WALLET
 * Ensures the rider has enough funds before a booking is confirmed
 */
export async function checkWallet(userId: string, requiredAmount: number): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('wallets')
    .select('balance')
    .eq('user_id', userId)
    .single();

  if (error || !data) return false;
  return data.balance >= requiredAmount;
}

/**
 * INITIALIZE WALLET
 * Creates a new wallet record for a new user
 */
export async function initializeWallet(userId: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('wallets').insert([{ user_id: userId, balance: 0 }]);
}

/**
 * UPDATE WALLET BALANCE
 * Adjusts balance for payments, payouts, or top-ups
 */
export async function updateWalletBalance(userId: string, amount: number): Promise<void> {
  const supabase = createClient();
  const { data: wallet } = await supabase
    .from('wallets')
    .select('balance')
    .eq('user_id', userId)
    .single();

  if (wallet) {
    const newBalance = wallet.balance + amount;
    await supabase
      .from('wallets')
      .update({ balance: newBalance })
      .eq('user_id', userId);
  }
}