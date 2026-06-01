// src/lib/bookingService.ts
import { createClient }          from '@/lib/supabase/server';
import {
  holdEscrow,
  writeDeficitRecord,
  writeNegotiatedFare,
  recoverDeficitInstallment,
  getWallet,
}                                from '@/lib/transactionLogic';
import type { Database }         from '@/types/supabase';

// ─── Service-level types ──────────────────────────────────────────────────────

export type BookingServiceTier = 'STANDARD' | 'PRIORITY';

export interface CreateBookingParams {
  passengerId:        string;
  originAddress:      string;
  originLat:          number;
  originLng:          number;
  destinationAddress: string;
  destinationLat:     number;
  destinationLng:     number;
  distanceKm:         number;
  durationSec:        number;
  grossEscrowKobo:    number;  // computed by pricingEngine — always pass standard fare
  baseFare:           number;
  isPeak:             boolean;
  surgeBps:           number;
  category:           'CHARTER' | 'SHARED';
  scheduledAt?:       string;
  waypoints?:         unknown;
  // PRIORITY-specific
  serviceTier?:       BookingServiceTier;
  negotiatedFareKobo?: number;
}

export interface BookingServiceResult {
  success:   boolean;
  bookingId?: string;
  error?:    string;
  deficitKobo?: number;  // set when booking extended on credit
}

// PRIORITY service requires minimum 48-hour advance booking
export const PRIORITY_MIN_ADVANCE_MS = 48 * 60 * 60 * 1000;

// Deficit installment rate: 25% of next booking fare recovered per booking
export const DEFICIT_RECOVERY_RATE = 0.25;

// Maximum credit extension allowed for PRIORITY bookings (kobo)
export const MAX_PRIORITY_CREDIT_KOBO = 500_000_00; // ₦500,000

// ─── Create a STANDARD booking ───────────────────────────────────────────────

export async function createStandardBooking(
  params: CreateBookingParams,
): Promise<BookingServiceResult> {
  const supabase = await createClient();

  // Check for outstanding deficit — recover installment first
  const walletRes = await getWallet(params.passengerId);
  if (!walletRes.success || !walletRes.wallet)
    return { success: false, error: 'Could not resolve wallet.' };

  const { wallet } = walletRes;

  // If deficit exists, recover 25% of this fare before escrow
  let effectiveFareKobo = params.grossEscrowKobo;
  if ((wallet.deficitKobo ?? 0) > 0) {
    const installment = Math.floor(params.grossEscrowKobo * DEFICIT_RECOVERY_RATE);
    const totalRequired = effectiveFareKobo + installment;

    if (wallet.balanceKobo < totalRequired)
      return { success: false, error: 'Insufficient balance. Wallet must cover fare + deficit installment.' };

    // Insert booking row first to get bookingId for ledger
    const bookingInsert = await insertBookingRow(supabase, params, 'STANDARD');
    if (!bookingInsert.id) return { success: false, error: 'Booking insert failed.' };

    // Recover deficit installment
    await recoverDeficitInstallment(params.passengerId, bookingInsert.id, installment);

    // Hold escrow for fare
    const escrow = await holdEscrow(params.passengerId, bookingInsert.id, effectiveFareKobo);
    if (!escrow.success) return { success: false, error: escrow.error };

    return { success: true, bookingId: bookingInsert.id };
  }

  // No deficit — standard escrow flow
  if (wallet.balanceKobo < effectiveFareKobo)
    return { success: false, error: 'Insufficient wallet balance.' };

  const bookingInsert = await insertBookingRow(supabase, params, 'STANDARD');
  if (!bookingInsert.id) return { success: false, error: 'Booking insert failed.' };

  const escrow = await holdEscrow(params.passengerId, bookingInsert.id, effectiveFareKobo);
  if (!escrow.success) return { success: false, error: escrow.error };

  return { success: true, bookingId: bookingInsert.id };
}

// ─── Create a PRIORITY booking ───────────────────────────────────────────────
// PRIORITY = advance booking, custom-negotiated fare, possible credit extension.

export async function createPriorityBooking(
  params: CreateBookingParams & { scheduledAt: string; negotiatedFareKobo: number },
): Promise<BookingServiceResult> {
  const supabase = await createClient();

  // Enforce minimum advance window
  const departureMs = new Date(params.scheduledAt).getTime();
  if (departureMs - Date.now() < PRIORITY_MIN_ADVANCE_MS)
    return { success: false, error: 'PRIORITY bookings require at least 48 hours advance notice.' };

  const walletRes = await getWallet(params.passengerId);
  if (!walletRes.success || !walletRes.wallet)
    return { success: false, error: 'Could not resolve wallet.' };

  const { wallet } = walletRes;

  const fareKobo    = params.negotiatedFareKobo;
  const standardKobo = params.grossEscrowKobo;

  // Check for existing deficit
  const existingDeficit = wallet.deficitKobo ?? 0;
  let   deficitIncurred = 0;

  // Deficit recovery: if prior deficit, recover 25% of this fare first
  let preRecoveryDeduction = 0;
  if (existingDeficit > 0) {
    preRecoveryDeduction = Math.floor(fareKobo * DEFICIT_RECOVERY_RATE);
  }

  const totalNeeded = fareKobo + preRecoveryDeduction;
  const shortfall   = totalNeeded - wallet.balanceKobo;

  if (shortfall > 0) {
    // Allow credit extension up to MAX_PRIORITY_CREDIT_KOBO
    if (shortfall > MAX_PRIORITY_CREDIT_KOBO)
      return { success: false, error: 'Shortfall exceeds maximum PRIORITY credit limit.' };

    // Insert booking row
    const bookingInsert = await insertBookingRow(supabase, {
      ...params,
      grossEscrowKobo: fareKobo,
    }, 'PRIORITY');
    if (!bookingInsert.id) return { success: false, error: 'Booking insert failed.' };

    // Record negotiated fare in ledger
    await writeNegotiatedFare(params.passengerId, bookingInsert.id, fareKobo, standardKobo);

    // Record deficit
    await writeDeficitRecord(params.passengerId, bookingInsert.id, shortfall, fareKobo);
    deficitIncurred = shortfall;

    // Recover prior deficit installment if applicable
    if (preRecoveryDeduction > 0) {
      await recoverDeficitInstallment(params.passengerId, bookingInsert.id, preRecoveryDeduction);
    }

    // Escrow whatever balance is available (partial cover)
    const availableForEscrow = Math.max(0, wallet.balanceKobo - preRecoveryDeduction);
    if (availableForEscrow > 0) {
      await holdEscrow(params.passengerId, bookingInsert.id, availableForEscrow);
    }

    // Tag booking as PRIORITY with negotiated fare metadata
    await tagBookingAsPriority(supabase, bookingInsert.id, fareKobo, deficitIncurred);

    return { success: true, bookingId: bookingInsert.id, deficitKobo: deficitIncurred };
  }

  // Sufficient balance — no credit extension needed
  const bookingInsert = await insertBookingRow(supabase, {
    ...params,
    grossEscrowKobo: fareKobo,
  }, 'PRIORITY');
  if (!bookingInsert.id) return { success: false, error: 'Booking insert failed.' };

  await writeNegotiatedFare(params.passengerId, bookingInsert.id, fareKobo, standardKobo);

  if (preRecoveryDeduction > 0) {
    await recoverDeficitInstallment(params.passengerId, bookingInsert.id, preRecoveryDeduction);
  }

  const escrow = await holdEscrow(params.passengerId, bookingInsert.id, fareKobo);
  if (!escrow.success) return { success: false, error: escrow.error };

  await tagBookingAsPriority(supabase, bookingInsert.id, fareKobo, 0);

  return { success: true, bookingId: bookingInsert.id };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function insertBookingRow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  params: CreateBookingParams,
  tier: BookingServiceTier,
): Promise<{ id: string | null }> {
  const { data, error } = await (supabase as any)
    .from('bookings')
    .insert({
      passenger_id:        params.passengerId,
      origin_address:      params.originAddress,
      origin_lat:          params.originLat,
      origin_lng:          params.originLng,
      destination_address: params.destinationAddress,
      destination_lat:     params.destinationLat,
      destination_lng:     params.destinationLng,
      distance_km:         params.distanceKm,
      duration_sec:        params.durationSec,
      gross_escrow_kobo:   params.grossEscrowKobo,
      base_fare:           params.baseFare,
      is_peak:             params.isPeak,
      surge_bps:           params.surgeBps,
      category:            params.category,
      scheduled_at:        params.scheduledAt ?? null,
      waypoints:           params.waypoints ?? [],
      status:              'PENDING',
      payment_status:      'PENDING',
      service_tier:        tier,
      dispatch_mode:       'AUTO',
    })
    .select('id')
    .single();

  if (error || !data) return { id: null };
  return { id: (data as { id: string }).id };
}

async function tagBookingAsPriority(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bookingId: string,
  negotiatedFareKobo: number,
  deficitKobo: number,
): Promise<void> {
  await (supabase as any)
    .from('bookings')
    .update({
      service_tier:         'PRIORITY',
      negotiated_fare_kobo: negotiatedFareKobo,
      deficit_kobo:         deficitKobo,
      updated_at:           new Date().toISOString(),
    })
    .eq('id', bookingId);
}

// ─── Cancel booking + refund escrow ──────────────────────────────────────────

export async function cancelBooking(
  bookingId: string,
  passengerId: string,
  reason?: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('bookings')
    .select('gross_escrow_kobo, status, payment_status, passenger_id')
    .eq('id', bookingId)
    .single();

  if (error || !data) return { success: false, error: 'Booking not found.' };

  const row = data as Record<string, unknown>;
  if (row.passenger_id !== passengerId) return { success: false, error: 'Not authorised.' };

  if (['CANCELLED', 'COMPLETED', 'IN_TRANSIT'].includes(row.status as string))
    return { success: false, error: `Cannot cancel a booking in ${row.status} status.` };

  await (supabase as any)
    .from('bookings')
    .update({
      status:        'CANCELLED',
      cancel_reason: reason ?? null,
      cancelled_at:  new Date().toISOString(),
      updated_at:    new Date().toISOString(),
    })
    .eq('id', bookingId);

  // Only refund if escrow was held
  if (row.payment_status === 'PROCESSING' && (row.gross_escrow_kobo as number) > 0) {
    const { refundEscrow } = await import('@/lib/transactionLogic');
    await refundEscrow(passengerId, bookingId, row.gross_escrow_kobo as number);
  }

  return { success: true };
}

// ─── Get bookings list for a passenger ───────────────────────────────────────

export interface BookingListItem {
  id:                  string;
  status:              string;
  category:            string;
  serviceTier:         BookingServiceTier;
  originAddress:       string;
  destinationAddress:  string;
  grossEscrowKobo:     number;
  negotiatedFareKobo:  number | null;
  deficitKobo:         number | null;
  scheduledAt:         string | null;
  createdAt:           string;
  isPeak:              boolean;
}

export async function getPassengerBookings(
  passengerId: string,
  limit = 20,
  offset = 0,
): Promise<{ success: boolean; bookings?: BookingListItem[]; error?: string }> {
  if (!passengerId?.trim()) return { success: false, error: 'passengerId is required.' };

  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('bookings')
    .select(`
      id, status, category, service_tier,
      origin_address, destination_address,
      gross_escrow_kobo, negotiated_fare_kobo, deficit_kobo,
      scheduled_at, created_at, is_peak
    `)
    .eq('passenger_id', passengerId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) return { success: false, error: 'Failed to fetch bookings.' };

  const bookings: BookingListItem[] = (data ?? []).map((row: Record<string, unknown>) => ({
    id:                 row.id                  as string,
    status:             row.status              as string,
    category:           row.category            as string,
    serviceTier:        (row.service_tier as BookingServiceTier) ?? 'STANDARD',
    originAddress:      row.origin_address      as string,
    destinationAddress: row.destination_address as string,
    grossEscrowKobo:    row.gross_escrow_kobo   as number,
    negotiatedFareKobo: row.negotiated_fare_kobo as number | null,
    deficitKobo:        row.deficit_kobo        as number | null,
    scheduledAt:        row.scheduled_at        as string | null,
    createdAt:          row.created_at          as string,
    isPeak:             row.is_peak             as boolean,
  }));

  return { success: true, bookings };
}