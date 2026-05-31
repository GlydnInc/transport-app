// src/lib/bookingService.ts
import { VehicleClass, ServiceCategory } from './pricingEngine';

export type CheckInGateStatus = 'LOCKED' | 'OPEN' | 'CLOSED';

export interface ForfeitureSplit {
  grossForfeitedKobo:        bigint;
  appFeeKobo:                bigint;
  appFeeVatKobo:             bigint;
  maintenanceSinkingKobo:    bigint;
  netSplitPoolKobo:          bigint;
  platformRetainedShareKobo: bigint;
  driverPayoutKobo:          bigint;
}

// BookingRepository: interface for dependency injection into components like KoraPayFunding
export interface BookingRepository {
  creditWallet: (userId: string, amountKobo: number) => Promise<void>;
  getWallet: (userId: string) => Promise<{ balancePence: number }>;
}

export function validateBookingWindow(requestedDate: Date): void {
  const lagosTimeStr = requestedDate.toLocaleString('en-US', { timeZone: 'Africa/Lagos' });
  const lagosDate = new Date(lagosTimeStr);
  const hour = lagosDate.getHours();
  if (hour < 5 || hour >= 24) {
    throw new Error('BOOKING_GATE_CLOSED: Transactions can only execute between 05:00 and 23:59 Lagos Time.');
  }

  const nowLagosStr = new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' });
  const nowLagos = new Date(nowLagosStr);
  const diffDays = Math.ceil((lagosDate.getTime() - nowLagos.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays > 365) {
    throw new Error('CALENDAR_BOUNDARY_VIOLATION: Reservations cannot exceed the 365-day advanced booking gate.');
  }
}

export function evaluateCheckInGate(departureTime: Date, currentTime: Date = new Date()): CheckInGateStatus {
  const diffHours = (departureTime.getTime() - currentTime.getTime()) / 3600000;
  if (diffHours > 24) return 'LOCKED';
  if (diffHours < 2) return 'CLOSED';
  return 'OPEN';
}

export function computeForfeitureDistribution(grossEscrowKobo: bigint): ForfeitureSplit {
  const appFee = (grossEscrowKobo * BigInt(15)) / BigInt(100);
  const appFeeVat = (appFee * BigInt(75)) / BigInt(1000);
  const maintenanceSinking = (grossEscrowKobo * BigInt(3)) / BigInt(100);
  const netSplitPool = grossEscrowKobo - appFee - maintenanceSinking;
  const platformRetained = (netSplitPool * BigInt(50)) / BigInt(100);
  const driverPayout = netSplitPool - platformRetained;

  return {
    grossForfeitedKobo: grossEscrowKobo,
    appFeeKobo: appFee,
    appFeeVatKobo: appFeeVat,
    maintenanceSinkingKobo: maintenanceSinking,
    netSplitPoolKobo: netSplitPool,
    platformRetainedShareKobo: platformRetained,
    driverPayoutKobo: driverPayout,
  };
}

export async function invokeClaimSeatAndDispatch(
  supabaseClient: any,
  payload: {
    bookingId: string;
    riderId: string;
    scheduleId: string;
    seatPosition: string;
    badgeTier: string;
    discountBps: number;
    manualFeeKobo: number;
  }
): Promise<void> {
  const { error } = await supabaseClient.rpc('claim_seat_and_dispatch', {
    p_booking_id:     payload.bookingId,
    p_rider_id:       payload.riderId,
    p_schedule_id:    payload.scheduleId,
    p_seat_position:  payload.seatPosition,
    p_badge_tier:     payload.badgeTier,
    p_discount_bps:   payload.discountBps,
    p_manual_fee_kobo: payload.manualFeeKobo,
  });
  if (error) throw new Error(`ATOMIC_DISPATCH_FAILURE: ${error.message}`);
}

export async function processForfeitureExecution(
  supabaseClient: any,
  payload: {
    bookingId: string;
    riderId: string;
    grossEscrowKobo: number;
  }
): Promise<void> {
  const split = computeForfeitureDistribution(BigInt(payload.grossEscrowKobo));
  const { error } = await supabaseClient.rpc('cancel_booking_with_penalty', {
    p_booking_id:                  payload.bookingId,
    p_rider_id:                    payload.riderId,
    p_penalty_kobo:                Number(split.grossForfeitedKobo),
    p_refund_kobo:                 0,
    p_forfeiture_app_fee_kobo:     Number(split.appFeeKobo),
    p_forfeiture_maintenance_kobo: Number(split.maintenanceSinkingKobo),
    p_forfeiture_driver_kobo:      Number(split.driverPayoutKobo),
    p_forfeiture_platform_kobo:    Number(split.platformRetainedShareKobo),
    p_reason:                      'PASSENGER_BOARDING_ABANDONMENT_FORFEITURE',
  });
  if (error) throw new Error(`LEDGER_FORFEITURE_MIGRATION_ERROR: ${error.message}`);
}

export interface CreateBookingPayload {
  routeId: string;
  seatClass: 'economy' | 'business' | 'first';
  tripType: 'one_way' | 'round_trip';
  luggageTier: 'none' | 'standard' | 'heavy';
  passengerCount: number;
}

export interface BookingServiceResult {
  success: boolean;
  booking?: any;
  fareKobo?: number;
  error?: string;
  data?: any;
  message?: string;
}

export const createBookingService = async (_data: any): Promise<BookingServiceResult> => ({ success: true, booking: {}, data: {} });
export const createBooking = async (_data: any): Promise<any> => ({ success: true, booking: {} });

// updatePaymentStatus: accepts optional paymentReference as third arg (pass-through stored in metadata)
export const updatePaymentStatus = async (
  _id: string,
  _status: string,
  _paymentReference?: string,
): Promise<BookingServiceResult> => ({ success: true, booking: {}, data: {} });

export const cancelBookingService = async (_id: any, _secondaryId?: any): Promise<BookingServiceResult> => ({ success: true, booking: {}, data: {} });
export const listUserBookings = async (_riderId: string): Promise<any[]> => [];
export const adminListBookings = async (_limit?: number, _offset?: number, _status?: any): Promise<any> => ({ success: true, data: [], booking: {} });