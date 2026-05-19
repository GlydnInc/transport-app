// src/app/actions/processBooking.ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  createBookingService,
  cancelBookingService,
  updatePaymentStatus,
  type CreateBookingPayload,
  type BookingServiceResult,
} from '@/lib/bookingService';
import {
  holdEscrow,
  debitWalletForBooking,
  getWallet,
  type TransactionResult,
} from '@/lib/transactionLogic';

// ─── Result Types ─────────────────────────────────────────────────────────────

export interface ProcessBookingResult {
  success:      boolean;
  bookingId?:   string;
  checkoutUrl?: string;
  error?:       string;
}

export interface CancelBookingResult {
  success: boolean;
  error?:  string;
}

// ─── Internal: resolve authenticated user ─────────────────────────────────────

async function resolveUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user.id;
}

// ─── Action: Process Booking (wallet-first, Kora Pay fallback) ────────────────

export async function processBooking(
  input: Omit<CreateBookingPayload, 'userId'>
): Promise<ProcessBookingResult> {
  const userId = await resolveUserId();
  if (!userId)
    return { success: false, error: 'Unauthenticated. Please sign in.' };

  // Step 1: Create booking record
  const bookingResult: BookingServiceResult = await createBookingService({
    ...input,
    userId,
  });

  if (!bookingResult.success || !bookingResult.booking)
    return { success: false, error: bookingResult.error ?? 'Booking creation failed.' };

  const booking   = bookingResult.booking;
  const fareKobo  = bookingResult.fareKobo ?? booking.fare_kobo;

  // Step 2: Attempt wallet debit
  const walletResult = await getWallet(userId);

  if (walletResult.success && walletResult.wallet) {
    const wallet = walletResult.wallet;

    if (wallet.balanceKobo >= fareKobo) {
      const debitResult: TransactionResult = await debitWalletForBooking(
        userId,
        booking.id,
        fareKobo
      );

      if (debitResult.success) {
        revalidatePath('/bookings');
        revalidatePath('/rider/wallet');
        revalidatePath('/dashboard/rider');
        return { success: true, bookingId: booking.id };
      }
    } else if (wallet.balanceKobo > 0) {
      // Partial balance: hold available funds in escrow, charge remainder via gateway
      const escrowResult = await holdEscrow(userId, booking.id, wallet.balanceKobo);
      if (!escrowResult.success)
        return { success: false, error: escrowResult.error ?? 'Escrow hold failed.' };
    }
  }

  // Step 3: Fall back to Kora Pay hosted checkout
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl)
    return { success: false, error: 'Server misconfiguration: NEXT_PUBLIC_APP_URL missing.' };

  const payRes = await fetch(`${appUrl}/api/payments/initiate`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ bookingId: booking.id }),
  });

  const payData = await payRes.json().catch(() => ({ error: 'Invalid payment response.' }));

  if (!payRes.ok || !payData.checkoutUrl) {
    // Mark payment as FAILED — booking record already exists
    await updatePaymentStatus(booking.id, 'FAILED');
    return {
      success: false,
      error:   payData.error ?? 'Payment initiation failed.',
    };
  }

  revalidatePath('/bookings');
  return {
    success:     true,
    bookingId:   booking.id,
    checkoutUrl: payData.checkoutUrl,
  };
}

// ─── Action: Cancel Booking ───────────────────────────────────────────────────

export async function cancelBooking(
  bookingId: string
): Promise<CancelBookingResult> {
  if (!bookingId?.trim())
    return { success: false, error: 'bookingId is required.' };

  const userId = await resolveUserId();
  if (!userId)
    return { success: false, error: 'Unauthenticated. Please sign in.' };

  const result = await cancelBookingService(bookingId, userId);

  if (!result.success)
    return { success: false, error: result.error };

  revalidatePath('/bookings');
  revalidatePath('/rider/history');
  revalidatePath('/dashboard/rider');
  return { success: true };
}
