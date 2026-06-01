// src/lib/bookingService.ts
import { createClient } from '@/lib/supabase/client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type CheckInGateStatus = 'LOCKED' | 'OPEN' | 'CLOSED';

export interface ForfeitureSplit {
  grossForfeitedKobo:        number;
  appFeeKobo:                number;
  appFeeVatKobo:             number;
  maintenanceSinkingKobo:    number;
  netSplitPoolKobo:          number;
  platformRetainedShareKobo: number;
  driverPayoutKobo:          number;
}

export interface CreateBookingPayload {
  routeId:        string;
  vehicleClass:   string;
  serviceCategory: string;
  passengerCount: number;
  scheduledAt:    string;
}

export interface BookingServiceResult {
  success:   boolean;
  bookingId?: string;
  fareKobo?: number;
  error?:    string;
}

// ─── Booking Window Gate ──────────────────────────────────────────────────────

export function validateBookingWindow(requestedDate: Date): void {
  const lagosTimeStr = requestedDate.toLocaleString('en-US', { timeZone: 'Africa/Lagos' });
  const lagosDate    = new Date(lagosTimeStr);
  const hour         = lagosDate.getHours();

  if (hour < 5 || hour >= 24) {
    throw new Error('BOOKING_GATE_CLOSED: Transactions can only execute between 05:00 and 23:59 Lagos Time.');
  }

  const nowLagosStr = new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' });
  const nowLagos    = new Date(nowLagosStr);
  const diffDays    = Math.ceil((lagosDate.getTime() - nowLagos.getTime()) / 86_400_000);

  if (diffDays > 365) {
    throw new Error('CALENDAR_BOUNDARY_VIOLATION: Reservations cannot exceed the 365-day advanced booking gate.');
  }
}

export function evaluateCheckInGate(departureTime: Date, currentTime: Date = new Date()): CheckInGateStatus {
  const diffHours = (departureTime.getTime() - currentTime.getTime()) / 3_600_000;
  if (diffHours > 24) return 'LOCKED';
  if (diffHours < 2)  return 'CLOSED';
  return 'OPEN';
}

// ─── Forfeiture Distribution (integer arithmetic — no BigInt) ─────────────────

export function computeForfeitureDistribution(grossEscrowKobo: number): ForfeitureSplit {
  // 15% platform fee
  const appFeeKobo                = Math.floor((grossEscrowKobo * 15) / 100);
  // 7.5% VAT on platform fee
  const appFeeVatKobo             = Math.floor((appFeeKobo * 75) / 1000);
  // 3% fleet maintenance sinking fund
  const maintenanceSinkingKobo    = Math.floor((grossEscrowKobo * 3) / 100);
  const netSplitPoolKobo          = grossEscrowKobo - appFeeKobo - maintenanceSinkingKobo;
  const platformRetainedShareKobo = Math.floor(netSplitPoolKobo / 2);
  // fractional remainder goes to driver
  const driverPayoutKobo          = netSplitPoolKobo - platformRetainedShareKobo;

  return {
    grossForfeitedKobo: grossEscrowKobo,
    appFeeKobo,
    appFeeVatKobo,
    maintenanceSinkingKobo,
    netSplitPoolKobo,
    platformRetainedShareKobo,
    driverPayoutKobo,
  };
}

// ─── RPC Invocations ──────────────────────────────────────────────────────────

export async function invokeClaimSeatAndDispatch(supabaseClient: ReturnType<typeof createClient>, payload: {
  bookingId:     string;
  riderId:       string;
  scheduleId:    string;
  seatPosition:  string;
  badgeTier:     string;
  discountBps:   number;
  manualFeeKobo: number;
}): Promise<void> {
  const { error } = await (supabaseClient as any).rpc('claim_seat_and_dispatch', {
    p_booking_id:    payload.bookingId,
    p_rider_id:      payload.riderId,
    p_schedule_id:   payload.scheduleId,
    p_seat_position: payload.seatPosition,
    p_badge_tier:    payload.badgeTier,
    p_discount_bps:  payload.discountBps,
    p_manual_fee_kobo: payload.manualFeeKobo,
  });
  if (error) throw new Error(`ATOMIC_DISPATCH_FAILURE: ${error.message}`);
}

export async function processForfeitureExecution(supabaseClient: ReturnType<typeof createClient>, payload: {
  bookingId:      string;
  riderId:        string;
  grossEscrowKobo: number;
}): Promise<void> {
  const split = computeForfeitureDistribution(payload.grossEscrowKobo);

  const { error } = await (supabaseClient as any).rpc('cancel_booking_with_penalty', {
    p_booking_id:                   payload.bookingId,
    p_rider_id:                     payload.riderId,
    p_penalty_kobo:                 split.grossForfeitedKobo,
    p_refund_kobo:                  0,
    p_forfeiture_app_fee_kobo:      split.appFeeKobo,
    p_forfeiture_maintenance_kobo:  split.maintenanceSinkingKobo,
    p_forfeiture_driver_kobo:       split.driverPayoutKobo,
    p_forfeiture_platform_kobo:     split.platformRetainedShareKobo,
    p_reason:                       'PASSENGER_BOARDING_ABANDONMENT_FORFEITURE',
  });
  if (error) throw new Error(`LEDGER_FORFEITURE_MIGRATION_ERROR: ${error.message}`);
}

// ─── BookingRepository (required by KoraPayFunding & WalletFundingWrapper) ───

export class BookingRepository {
  private supabase = createClient();

  async getWallet(userId: string): Promise<{ balancePence: number; balanceKobo: number }> {
    const { data, error } = await (this.supabase as any)
      .from('wallets')
      .select('balance_kobo')
      .eq('user_id', userId)
      .single();
    if (error || !data) throw new Error('Wallet not found.');
    const balanceKobo = (data.balance_kobo as number) ?? 0;
    return { balanceKobo, balancePence: balanceKobo };
  }

  async creditWallet(userId: string, amountKobo: number): Promise<void> {
    const current = await this.getWallet(userId);
    const { error } = await (this.supabase as any)
      .from('wallets')
      .update({ balance_kobo: current.balanceKobo + amountKobo, updated_at: new Date().toISOString() })
      .eq('user_id', userId);
    if (error) throw new Error('Wallet credit failed.');
  }
}

// ─── Typed service functions ──────────────────────────────────────────────────

export async function updatePaymentStatus(
  bookingId: string,
  status: string,
  reference?: string,
): Promise<BookingServiceResult> {
  const supabase = createClient();
  const update: Record<string, string> = { payment_status: status, updated_at: new Date().toISOString() };
  if (reference) update.payment_reference = reference;

  const { error } = await supabase
    .from('bookings')
    .update(update as any)
    .eq('id', bookingId);

  return error ? { success: false, error: error.message } : { success: true };
}

export async function listUserBookings(riderId: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('bookings')
    .select('*')
    .eq('passenger_id', riderId)
    .order('created_at', { ascending: false })
    .limit(20);
  return data ?? [];
}

export async function adminListBookings(limit = 20, offset = 0, status?: string) {
  const supabase = createClient();
  let query = supabase.from('bookings').select('*').order('created_at', { ascending: false }).range(offset, offset + limit - 1);
  if (status) query = query.eq('status', status as any);
  const { data } = await query;
  return { success: true, data: data ?? [] };
}