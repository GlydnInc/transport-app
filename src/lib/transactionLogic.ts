// src/lib/transactionLogic.ts
import { createClient } from '@/lib/supabase/server';

export type TransactionType =
  | 'WALLET_TOPUP'
  | 'BOOKING_PAYMENT'
  | 'BOOKING_REFUND'
  | 'ESCROW_HOLD'
  | 'ESCROW_RELEASE'
  | 'ESCROW_REFUND'
  | 'DEFICIT_RECORD'
  | 'DEFICIT_RECOVERY'
  | 'PRIORITY_FEE'
  | 'NEGOTIATED_FARE';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED';

export interface LedgerEntry {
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
  updatedAt:        string;
}

export interface WalletRow {
  userId:       string;
  balanceKobo:  number;
  escrowKobo:   number;
  deficitKobo:  number;   // outstanding deficit balance
}

export interface TransactionResult {
  success:      boolean;
  transaction?: LedgerEntry;
  wallet?:      WalletRow;
  error?:       string;
}

export interface EscrowResult {
  success:          boolean;
  escrowReference?: string;
  amountKobo?:      number;
  error?:           string;
}

export interface LedgerResult {
  success: boolean;
  entries?: LedgerEntry[];
  error?:  string;
}

// ─── Row mappers ──────────────────────────────────────────────────────────────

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
    metadata:         (row.metadata        as Record<string, unknown>) ?? {},
    createdAt:        row.created_at       as string,
    updatedAt:        row.updated_at       as string,
  };
}

function mapWalletRow(row: Record<string, unknown>): WalletRow {
  return {
    userId:      row.user_id      as string,
    balanceKobo: row.balance_kobo as number,
    escrowKobo:  row.escrow_kobo  as number,
    deficitKobo: (row.deficit_kobo as number) ?? 0,
  };
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

async function getWalletBalance(userId: string): Promise<WalletRow | null> {
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('wallets')
    .select('balance_kobo, escrow_kobo, deficit_kobo')
    .eq('user_id', userId)
    .single();
  if (error || !data) return null;
  return mapWalletRow({ ...(data as Record<string, unknown>), user_id: userId });
}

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

async function updatePaymentStatus(
  bookingId: string,
  status: string,
  ref?: string,
): Promise<void> {
  const supabase = await createClient();
  const patch: Record<string, unknown> = { payment_status: status, updated_at: new Date().toISOString() };
  if (ref) patch.payment_reference = ref;
  await (supabase as any).from('bookings').update(patch).eq('id', bookingId);
}

// ─── Wallet read ──────────────────────────────────────────────────────────────

export async function getWallet(userId: string): Promise<{ success: boolean; wallet?: WalletRow; error?: string }> {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .single();
  if (error || !data) return { success: false, error: 'Wallet not found.' };
  return { success: true, wallet: mapWalletRow(data as Record<string, unknown>) };
}

// ─── Top-up ───────────────────────────────────────────────────────────────────

export async function topUpWallet(
  userId: string,
  amountKobo: number,
  paymentReference: string,
): Promise<TransactionResult> {
  if (!userId?.trim())           return { success: false, error: 'userId is required.' };
  if (amountKobo <= 0)           return { success: false, error: 'Amount must be positive.' };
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

  if (walletError || !walletData) return { success: false, error: 'Wallet update failed.' };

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

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Escrow hold ──────────────────────────────────────────────────────────────

export async function holdEscrow(
  userId: string,
  bookingId: string,
  amountKobo: number,
): Promise<EscrowResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be positive.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.balanceKobo < amountKobo) return { success: false, error: 'Insufficient wallet balance.' };

  const newBalance  = current.balanceKobo - amountKobo;
  const newEscrow   = current.escrowKobo  + amountKobo;
  const reference   = `ESC-HOLD-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ balance_kobo: newBalance, escrow_kobo: newEscrow, updated_at: new Date().toISOString() })
    .eq('user_id', userId);

  if (walletError) return { success: false, error: 'Escrow hold failed.' };

  await writeLedgerEntry({
    userId, bookingId,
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

// ─── Escrow release ───────────────────────────────────────────────────────────

export async function releaseEscrow(
  userId: string,
  bookingId: string,
  amountKobo: number,
  paymentReference: string,
): Promise<TransactionResult> {
  if (!userId?.trim())           return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim())        return { success: false, error: 'bookingId is required.' };
  if (!paymentReference?.trim()) return { success: false, error: 'paymentReference is required.' };
  if (amountKobo <= 0)           return { success: false, error: 'Amount must be positive.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.escrowKobo < amountKobo) return { success: false, error: 'Escrow balance insufficient.' };

  const newEscrow = current.escrowKobo - amountKobo;
  const reference = `ESC-REL-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ escrow_kobo: newEscrow, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData) return { success: false, error: 'Escrow release failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId, bookingId,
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

// ─── Escrow refund (cancellation) ─────────────────────────────────────────────

export async function refundEscrow(
  userId: string,
  bookingId: string,
  amountKobo: number,
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be positive.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance = current.balanceKobo + amountKobo;
  const newEscrow  = Math.max(0, current.escrowKobo - amountKobo);
  const reference  = `ESC-REF-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ balance_kobo: newBalance, escrow_kobo: newEscrow, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData) return { success: false, error: 'Escrow refund failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId, bookingId,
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

// ─── Direct wallet debit ──────────────────────────────────────────────────────

export async function debitWalletForBooking(
  userId: string,
  bookingId: string,
  amountKobo: number,
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be positive.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.balanceKobo < amountKobo) return { success: false, error: 'Insufficient wallet balance.' };

  const newBalance = current.balanceKobo - amountKobo;
  const reference  = `DBT-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ balance_kobo: newBalance, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData) return { success: false, error: 'Wallet debit failed.' };

  const wallet      = mapWalletRow(walletData as Record<string, unknown>);
  const transaction = await writeLedgerEntry({
    userId, bookingId,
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

// ─── DEFICIT LEDGER: Write a new deficit record ───────────────────────────────
// Called when a PRIORITY booking is confirmed with insufficient balance (credit extension).

export async function writeDeficitRecord(
  userId: string,
  bookingId: string,
  deficitKobo: number,
  negotiatedFareKobo: number,
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (deficitKobo <= 0)   return { success: false, error: 'Deficit amount must be positive.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  // Increment outstanding deficit on wallet row
  const newDeficit = (current.deficitKobo ?? 0) + deficitKobo;

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({ deficit_kobo: newDeficit, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData) return { success: false, error: 'Deficit record update failed.' };

  const wallet    = mapWalletRow(walletData as Record<string, unknown>);
  const reference = `DEF-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const transaction = await writeLedgerEntry({
    userId, bookingId,
    transactionType:  'DEFICIT_RECORD',
    amountKobo:       deficitKobo,
    balanceAfterKobo: current.balanceKobo,
    reference,
    status:           'COMPLETED',
    metadata: {
      bookingId,
      negotiatedFareKobo,
      deficitKobo,
      newTotalDeficitKobo: newDeficit,
      recordedAt: new Date().toISOString(),
    },
  });

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── DEFICIT RECOVERY: Deduct installment on next booking ────────────────────
// Returns { amountRecoveredKobo, remainingDeficitKobo } via metadata.

export async function recoverDeficitInstallment(
  userId: string,
  bookingId: string,
  installmentKobo: number,
): Promise<TransactionResult & { amountRecoveredKobo?: number; remainingDeficitKobo?: number }> {
  if (!userId?.trim())       return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim())    return { success: false, error: 'bookingId is required.' };
  if (installmentKobo <= 0)  return { success: false, error: 'Installment must be positive.' };

  const supabase = await createClient();
  const current  = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  // Cap recovery at actual outstanding deficit
  const toRecover       = Math.min(installmentKobo, current.deficitKobo ?? 0);
  if (toRecover <= 0)   return { success: false, error: 'No deficit outstanding.' };

  if (current.balanceKobo < toRecover) return { success: false, error: 'Insufficient balance for deficit recovery.' };

  const newBalance = current.balanceKobo - toRecover;
  const newDeficit = Math.max(0, (current.deficitKobo ?? 0) - toRecover);

  const { data: walletData, error: walletError } = await (supabase as any)
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      deficit_kobo: newDeficit,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData) return { success: false, error: 'Deficit recovery update failed.' };

  const wallet    = mapWalletRow(walletData as Record<string, unknown>);
  const reference = `REC-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const transaction = await writeLedgerEntry({
    userId, bookingId,
    transactionType:  'DEFICIT_RECOVERY',
    amountKobo:       toRecover,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata: {
      bookingId,
      amountRecoveredKobo:  toRecover,
      remainingDeficitKobo: newDeficit,
      recoveredAt: new Date().toISOString(),
    },
  });

  return {
    success: true,
    transaction: transaction ?? undefined,
    wallet,
    amountRecoveredKobo:  toRecover,
    remainingDeficitKobo: newDeficit,
  };
}

// ─── Store negotiated fare against a booking ──────────────────────────────────

export async function writeNegotiatedFare(
  userId: string,
  bookingId: string,
  negotiatedFareKobo: number,
  standardFareKobo: number,
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const reference   = `NEG-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;
  const discountKobo = standardFareKobo - negotiatedFareKobo;

  const transaction = await writeLedgerEntry({
    userId, bookingId,
    transactionType:  'NEGOTIATED_FARE',
    amountKobo:       negotiatedFareKobo,
    balanceAfterKobo: current.balanceKobo,
    reference,
    status:           'COMPLETED',
    metadata: {
      bookingId,
      standardFareKobo,
      negotiatedFareKobo,
      discountKobo,
      recordedAt: new Date().toISOString(),
    },
  });

  return { success: true, transaction: transaction ?? undefined };
}

// ─── Transaction history ──────────────────────────────────────────────────────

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
  return { success: true, entries: (data ?? []).map((row: Record<string, unknown>) => mapLedgerRow(row)) };
}

export async function getBookingTransactions(
  bookingId: string,
  userId: string,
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
  return { success: true, entries: (data ?? []).map((row: Record<string, unknown>) => mapLedgerRow(row)) };
}