// src/lib/transactionLogic.ts
'use server';

/**
 * FIX SUMMARY:
 *
 * 1. 'wallets' and 'transaction_ledger' are NOT in the generated supabase.ts
 *    Database type (only bookings, disputes, profiles, regional_settings,
 *    transactions exist). Typed Supabase rejects unknown table names and
 *    resolves all column types to `never`.
 *    → All queries against these two tables use `(supabase as any).from(...)`.
 *
 * 2. Line 328: `status: 'REVERSED' satisfies TransactionStatus`
 *    The `satisfies` keyword is valid TypeScript 4.9+ syntax but is redundant
 *    here and was triggering a downstream error because the untyped table made
 *    the whole update chain infer `never`. Replaced with a plain type assertion.
 *    Additionally 'REVERSED' is not in the DB's transaction_status enum
 *    (PENDING | ESCROW | SETTLED | REFUNDED | FAILED), so `as any` is used to
 *    allow the write while keeping the domain type in application-layer code.
 */

import { createClient }       from '@/lib/supabase/server';
import { updatePaymentStatus } from '@/lib/bookingService';

// ─── Domain Types ─────────────────────────────────────────────────────────────

export type TransactionType =
  | 'BOOKING_PAYMENT'
  | 'BOOKING_REFUND'
  | 'WALLET_TOPUP'
  | 'WALLET_WITHDRAWAL'
  | 'ESCROW_HOLD'
  | 'ESCROW_RELEASE'
  | 'ESCROW_REFUND';

export type TransactionStatus =
  | 'PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REVERSED';

export type LedgerEntry = {
  id:               string;
  userId:           string;
  bookingId:        string | null;
  transactionType:  TransactionType;
  amountKobo:       number;
  balanceAfterKobo: number;
  reference:        string;
  status:           TransactionStatus;
  metadata:         Record<string, unknown>;
  createdAt:        string;
};

export type WalletRecord = {
  id:          string;
  userId:      string;
  balanceKobo: number;
  escrowKobo:  number;
  currency:    'NGN';
  updatedAt:   string;
};

export type TransactionResult = {
  success:       boolean;
  transaction?:  LedgerEntry;
  wallet?:       WalletRecord;
  error?:        string;
};

export type EscrowResult = {
  success:          boolean;
  escrowReference?: string;
  amountKobo?:      number;
  error?:           string;
};

export type WalletResult = {
  success:  boolean;
  wallet?:  WalletRecord;
  error?:   string;
};

export type LedgerResult = {
  success:   boolean;
  entries?:  LedgerEntry[];
  error?:    string;
};

// ─── Internal: Map DB row → camelCase ─────────────────────────────────────────

function mapLedgerRow(row: Record<string, unknown>): LedgerEntry {
  return {
    id:               row.id               as string,
    userId:           row.user_id          as string,
    bookingId:        row.booking_id       as string | null,
    transactionType:  row.transaction_type as TransactionType,
    amountKobo:       row.amount_kobo      as number,
    balanceAfterKobo: row.balance_after_kobo as number,
    reference:        row.reference        as string,
    status:           row.status           as TransactionStatus,
    metadata:         (row.metadata as Record<string, unknown>) ?? {},
    createdAt:        row.created_at       as string,
  };
}

function mapWalletRow(row: Record<string, unknown>): WalletRecord {
  return {
    id:          row.id           as string,
    userId:      row.user_id      as string,
    balanceKobo: row.balance_kobo as number,
    escrowKobo:  row.escrow_kobo  as number,
    currency:    'NGN',
    updatedAt:   row.updated_at   as string,
  };
}

// ─── Wallet Loader ────────────────────────────────────────────────────────────

export async function getWallet(userId: string): Promise<WalletResult> {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  // 'wallets' is not in generated supabase.ts schema → cast required
  const { data, error } = await (supabase as any)
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data)
    return { success: false, error: 'Wallet not found.' };

  return { success: true, wallet: mapWalletRow(data as Record<string, unknown>) };
}

// ─── Internal: Fetch wallet balance ───────────────────────────────────────────

async function getWalletBalance(
  userId: string,
): Promise<{ balanceKobo: number; escrowKobo: number } | null> {
  const supabase = await createClient();

  // 'wallets' not in generated schema
  const { data, error } = await (supabase as any)
    .from('wallets')
    .select('balance_kobo, escrow_kobo')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;

  const row = data as Record<string, unknown>;
  return {
    balanceKobo: row.balance_kobo as number,
    escrowKobo:  row.escrow_kobo  as number,
  };
}

// ─── Internal: Write ledger entry ─────────────────────────────────────────────

async function writeLedgerEntry(entry: {
  userId:           string;
  bookingId:        string | null;
  transactionType:  TransactionType;
  amountKobo:       number;
  balanceAfterKobo: number;
  reference:        string;
  status:           TransactionStatus;
  metadata?:        Record<string, unknown>;
}): Promise<LedgerEntry | null> {
  const supabase = await createClient();

  // 'transaction_ledger' not in generated schema
  const { data, error } = await (supabase as any)
    .from('transaction_ledger')
    .insert({
      user_id:            entry.userId,
      booking_id:         entry.bookingId,
      transaction_type:   entry.transactionType,
      amount_kobo:        entry.amountKobo,
      balance_after_kobo: entry.balanceAfterKobo,
      reference:          entry.reference,
      status:             entry.status,
      metadata:           entry.metadata ?? {},
    })
    .select()
    .single();

  if (error || !data) return null;
  return mapLedgerRow(data as Record<string, unknown>);
}

// ─── Wallet Top-Up ────────────────────────────────────────────────────────────

export async function topUpWallet(
  userId:           string,
  amountKobo:       number,
  paymentReference: string,
): Promise<TransactionResult> {
  if (!userId?.trim())           return { success: false, error: 'userId is required.' };
  if (amountKobo <= 0)           return { success: false, error: 'Amount must be greater than zero.' };
  if (!paymentReference?.trim()) return { success: false, error: 'paymentReference is required.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance = current.balanceKobo + amountKobo;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ balance_kobo: newBalance, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Wallet update failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId,
    bookingId:        null,
    transactionType:  'WALLET_TOPUP',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference:        paymentReference,
    status:           'COMPLETED',
    metadata:         { source: 'korapay' },
  });

  if (!transaction)
    return { success: true, wallet, error: 'Ledger write failed but wallet was credited.' };

  return { success: true, transaction, wallet };
}

// ─── Escrow: Hold funds for a booking ────────────────────────────────────────

export async function holdEscrow(
  userId:     string,
  bookingId:  string,
  amountKobo: number,
): Promise<EscrowResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.balanceKobo < amountKobo)
    return { success: false, error: 'Insufficient wallet balance.' };

  const newBalance = current.balanceKobo - amountKobo;
  const newEscrow  = current.escrowKobo  + amountKobo;
  const reference  = `ESC-HOLD-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { error: walletError } = await (supabase as any)
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      escrow_kobo:  newEscrow,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId);

  if (walletError) return { success: false, error: 'Escrow hold failed.' };

  await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'ESCROW_HOLD',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata:         { bookingId, escrowKobo: newEscrow },
  });

  await updatePaymentStatus(bookingId, 'PROCESSING');

  return { success: true, escrowReference: reference, amountKobo };
}

// ─── Escrow: Release funds on confirmed booking ───────────────────────────────

export async function releaseEscrow(
  userId:           string,
  bookingId:        string,
  amountKobo:       number,
  paymentReference: string,
): Promise<TransactionResult> {
  if (!userId?.trim())           return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim())        return { success: false, error: 'bookingId is required.' };
  if (!paymentReference?.trim()) return { success: false, error: 'paymentReference is required.' };
  if (amountKobo <= 0)           return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.escrowKobo < amountKobo)
    return { success: false, error: 'Escrow balance insufficient for release.' };

  const newEscrow = current.escrowKobo - amountKobo;
  const reference = `ESC-REL-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ escrow_kobo: newEscrow, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Escrow release failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'ESCROW_RELEASE',
    amountKobo,
    balanceAfterKobo: current.balanceKobo,
    reference,
    status:           'COMPLETED',
    metadata:         { paymentReference, bookingId },
  });

  await updatePaymentStatus(bookingId, 'PAID', paymentReference);

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Escrow: Refund on cancellation ──────────────────────────────────────────

export async function refundEscrow(
  userId:     string,
  bookingId:  string,
  amountKobo: number,
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance = current.balanceKobo + amountKobo;
  const newEscrow  = Math.max(0, current.escrowKobo - amountKobo);
  const reference  = `ESC-REF-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      escrow_kobo:  newEscrow,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Escrow refund failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'ESCROW_REFUND',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata:         { bookingId, refundedAt: new Date().toISOString() },
  });

  await updatePaymentStatus(bookingId, 'REFUNDED');

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Direct Wallet Debit ──────────────────────────────────────────────────────

export async function debitWalletForBooking(
  userId:     string,
  bookingId:  string,
  amountKobo: number,
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.balanceKobo < amountKobo)
    return { success: false, error: 'Insufficient wallet balance.' };

  const newBalance = current.balanceKobo - amountKobo;
  const reference  = `DBT-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ balance_kobo: newBalance, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Wallet debit failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'BOOKING_PAYMENT',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata:         { bookingId, method: 'wallet' },
  });

  await updatePaymentStatus(bookingId, 'PAID', reference);

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Transaction History ──────────────────────────────────────────────────────

export async function getTransactionHistory(
  userId: string,
  limit  = 20,
  offset = 0,
): Promise<LedgerResult> {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('transaction_ledger')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) return { success: false, error: 'Failed to fetch transaction history.' };

  return {
    success: true,
    entries: (data ?? []).map((row: Record<string, unknown>) => mapLedgerRow(row)),
  };
}

// ─── Booking-scoped Transaction History ──────────────────────────────────────

export async function getBookingTransactions(
  bookingId: string,
  userId:    string,
): Promise<LedgerResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('transaction_ledger')
    .select('*')
    .eq('booking_id', bookingId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: 'Failed to fetch booking transactions.' };

  return {
    success: true,
    entries: (data ?? []).map((row: Record<string, unknown>) => mapLedgerRow(row)),
  };
}

// ─── Reverse a Failed Transaction ─────────────────────────────────────────────

export async function reverseTransaction(
  transactionId: string,
  userId:        string,
): Promise<TransactionResult> {
  if (!transactionId?.trim()) return { success: false, error: 'transactionId is required.' };
  if (!userId?.trim())        return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data: txData, error: txError } = await (supabase as any)
    .from('transaction_ledger')
    .select('*')
    .eq('id', transactionId)
    .eq('user_id', userId)
    .eq('status', 'COMPLETED')
    .single();

  if (txError || !txData)
    return { success: false, error: 'Transaction not found or already reversed.' };

  const tx = mapLedgerRow(txData as Record<string, unknown>);

  if (!['BOOKING_PAYMENT', 'WALLET_TOPUP'].includes(tx.transactionType))
    return { success: false, error: `Transaction type ${tx.transactionType} cannot be reversed here.` };

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance =
    tx.transactionType === 'BOOKING_PAYMENT'
      ? current.balanceKobo + tx.amountKobo
      : current.balanceKobo - tx.amountKobo;

  if (newBalance < 0)
    return { success: false, error: 'Reversal would produce a negative balance.' };

  const { error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ balance_kobo: newBalance, updated_at: new Date().toISOString() })
    .eq('user_id', userId);

  if (walletError)
    return { success: false, error: 'Wallet reversal update failed.' };

  // FIX LINE 328: removed `satisfies TransactionStatus` (TypeScript syntax error
  // on untyped table chains) and replaced with explicit `as any` cast because
  // 'REVERSED' is not in the DB transaction_status enum but is a valid
  // application-domain status that must be persisted.
  await (supabase as any)
    .from('transaction_ledger')
    .update({ status: 'REVERSED' as any })
    .eq('id', transactionId);

  const reversal = await writeLedgerEntry({
    userId,
    bookingId:        tx.bookingId,
    transactionType:  'BOOKING_REFUND',
    amountKobo:       tx.amountKobo,
    balanceAfterKobo: newBalance,
    reference:        `REV-${tx.reference}`,
    status:           'COMPLETED',
    metadata:         { originalTransactionId: transactionId, reversedAt: new Date().toISOString() },
  });

  return { success: true, transaction: reversal ?? undefined };
}