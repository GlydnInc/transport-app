// src/lib/fintech-engine.ts

export type VehicleClass = 'economy' | 'business' | 'first' | 'cargo';
export type FareType = 'standard' | 'surge' | 'scheduled' | 'charter';

export interface FareCalculationInput {
  distanceKm: number;
  vehicleClass: VehicleClass;
  fareType?: FareType;
  passengerCount?: number;
  scheduledPickup?: Date;
  promoCode?: string;
}

export interface FareBreakdown {
  baseFare: number;
  distanceCharge: number;
  classPremium: number;
  surgeMultiplier: number;
  taxes: number;
  discount: number;
  total: number;
  currency: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  status: 'active' | 'suspended' | 'pending';
  tier: 'standard' | 'premium' | 'corporate';
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  type: 'credit' | 'debit' | 'refund' | 'hold';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  reference: string;
  description: string;
  status: 'pending' | 'completed' | 'failed' | 'reversed';
  createdAt: Date;
}

const CLASS_MULTIPLIERS: Record<VehicleClass, number> = {
  economy: 1.0,
  business: 1.75,
  first: 2.8,
  cargo: 1.4,
};

const BASE_FARE_BY_CLASS: Record<VehicleClass, number> = {
  economy: 5.0,
  business: 12.0,
  first: 25.0,
  cargo: 15.0,
};

const RATE_PER_KM: Record<VehicleClass, number> = {
  economy: 0.85,
  business: 1.6,
  first: 2.9,
  cargo: 1.2,
};

const TAX_RATE = 0.075;

const PROMO_CODES: Record<string, number> = {
  GLYDN10: 0.10,
  GLYDN20: 0.20,
  NEWUSER: 0.15,
};

export function calculateFare(input: FareCalculationInput): FareBreakdown {
  const {
    distanceKm,
    vehicleClass,
    fareType = 'standard',
    passengerCount = 1,
    scheduledPickup,
    promoCode,
  } = input;

  const baseFare = BASE_FARE_BY_CLASS[vehicleClass];
  const distanceCharge = distanceKm * RATE_PER_KM[vehicleClass];
  const classPremium = baseFare * (CLASS_MULTIPLIERS[vehicleClass] - 1);

  // Surge: peak hours 07:00–09:00 and 17:00–19:00, or explicit surge fareType
  let surgeMultiplier = 1.0;
  if (fareType === 'surge') {
    surgeMultiplier = 1.5;
  } else if (scheduledPickup) {
    const hour = scheduledPickup.getHours();
    if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 19)) {
      surgeMultiplier = 1.3;
    }
  }

  // Charter adds per-passenger premium beyond first passenger
  const charterSurcharge =
    fareType === 'charter' && passengerCount > 1
      ? (passengerCount - 1) * baseFare * 0.25
      : 0;

  const subtotal =
    (baseFare + distanceCharge + classPremium + charterSurcharge) *
    surgeMultiplier;

  const discountRate =
    promoCode && PROMO_CODES[promoCode.toUpperCase()]
      ? PROMO_CODES[promoCode.toUpperCase()]
      : 0;
  const discount = subtotal * discountRate;

  const taxableAmount = subtotal - discount;
  const taxes = taxableAmount * TAX_RATE;
  const total = taxableAmount + taxes;

  return {
    baseFare: parseFloat(baseFare.toFixed(2)),
    distanceCharge: parseFloat(distanceCharge.toFixed(2)),
    classPremium: parseFloat(classPremium.toFixed(2)),
    surgeMultiplier,
    taxes: parseFloat(taxes.toFixed(2)),
    discount: parseFloat(discount.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
    currency: 'USD',
  };
}

export async function initializeWallet(
  userId: string,
  tier: Wallet['tier'] = 'standard'
): Promise<Wallet> {
  // Production: persist to DB; currently returns a typed shell
  const now = new Date();
  const wallet: Wallet = {
    id: `wlt_${crypto.randomUUID()}`,
    userId,
    balance: 0.0,
    currency: 'USD',
    status: 'pending',
    tier,
    createdAt: now,
    updatedAt: now,
  };
  return wallet;
}

export async function updateWalletBalance(
  wallet: Wallet,
  type: WalletTransaction['type'],
  amount: number,
  description: string
): Promise<{ wallet: Wallet; transaction: WalletTransaction }> {
  if (amount <= 0) throw new Error('Transaction amount must be positive.');
  if (wallet.status !== 'active')
    throw new Error(`Wallet is ${wallet.status}. Transactions blocked.`);

  const balanceBefore = wallet.balance;
  let balanceAfter: number;

  if (type === 'credit' || type === 'refund') {
    balanceAfter = balanceBefore + amount;
  } else if (type === 'debit' || type === 'hold') {
    if (balanceBefore < amount)
      throw new Error('Insufficient wallet balance.');
    balanceAfter = balanceBefore - amount;
  } else {
    throw new Error(`Unknown transaction type: ${type}`);
  }

  const now = new Date();
  const transaction: WalletTransaction = {
    id: `txn_${crypto.randomUUID()}`,
    walletId: wallet.id,
    type,
    amount: parseFloat(amount.toFixed(2)),
    balanceBefore: parseFloat(balanceBefore.toFixed(2)),
    balanceAfter: parseFloat(balanceAfter.toFixed(2)),
    reference: `REF-${Date.now()}`,
    description,
    status: 'completed',
    createdAt: now,
  };

  const updatedWallet: Wallet = {
    ...wallet,
    balance: parseFloat(balanceAfter.toFixed(2)),
    updatedAt: now,
  };

  return { wallet: updatedWallet, transaction };
}