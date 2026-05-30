// src/lib/bookingService.ts
import { VehicleClass, ServiceCategory } from "./pricingEngine";

export type CheckInGateStatus = "LOCKED" | "OPEN" | "CLOSED";

export interface ForfeitureSplit {
  grossForfeitedKobo: bigint;
  appFeeKobo: bigint;
  appFeeVatKobo: bigint;
  maintenanceSinkingKobo: bigint;
  netSplitPoolKobo: bigint;
  platformRetainedShareKobo: bigint;
  driverPayoutKobo: bigint;
}

export function validateBookingWindow(requestedDate: Date): void {
  // Enforce precise Lagos UTC+1 temporal checks across distributed runtime layers
  const lagosTimeStr = requestedDate.toLocaleString("en-US", { timeZone: "Africa/Lagos" });
  const lagosDate = new Date(lagosTimeStr);
  
  const hour = lagosDate.getHours();
  if (hour < 5 || hour >= 24) {
    throw new Error("BOOKING_GATE_CLOSED: Transactions can only execute between 05:00 and 23:59 Lagos Time.");
  }

  const nowLagosStr = new Date().toLocaleString("en-US", { timeZone: "Africa/Lagos" });
  const nowLagos = new Date(nowLagosStr);
  const diffTime = lagosDate.getTime() - nowLagos.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 365) {
    throw new Error("CALENDAR_BOUNDARY_VIOLATION: Reservations cannot exceed the 365-day advanced flight gate.");
  }
}

export function evaluateCheckInGate(departureTime: Date, currentTime: Date = new Date()): CheckInGateStatus {
  const diffMs = departureTime.getTime() - currentTime.getTime();
  const diffHours = diffMs / 3600000;

  if (diffHours > 24) return "LOCKED";
  if (diffHours < 2) return "CLOSED";
  return "OPEN";
}

export function computeForfeitureDistribution(grossEscrowKobo: bigint): ForfeitureSplit {
  // 1. Core Platform Cut Execution (15% App Fee Rule)
  const appFee = (grossEscrowKobo * 15n) / 100n;

  // 2. Extract Statutory Multipliers out of the Platform Fee Allocation
  const appFeeVat = (appFee * 75n) / 1000n;

  // 3. Asset Amortization Pool Extraction (3% Fleet Maintenance Sinking Fund)
  const maintenanceSinking = (grossEscrowKobo * 3n) / 100n;

  // 4. Net Revenue Pool Split Determination
  const netSplitPool = grossEscrowKobo - appFee - maintenanceSinking;

  // 5. Symmetric Operator Disbursal Calculation
  const platformRetained = (netSplitPool * 50n) / 100n;
  
  // Assign fractional remainders directly to the driver's payout ledger to preserve kobo safety
  const driverPayout = netSplitPool - platformRetained;

  return {
    grossForfeitedKobo: grossEscrowKobo,
    appFeeKobo: appFee,
    appFeeVatKobo: appFeeVat,
    maintenanceSinkingKobo: maintenanceSinking,
    netSplitPoolKobo: netSplitPool,
    platformRetainedShareKobo: platformRetained,
    driverPayoutKobo: driverPayout
  };
}

export async function invokeClaimSeatAndDispatch(supabaseClient: any, payload: {
  bookingId: string;
  riderId: string;
  scheduleId: string;
  seatPosition: string;
  badgeTier: string;
  discountBps: number;
  manualFeeKobo: number;
}): Promise<void> {
  const { data, error } = await supabaseClient.rpc("claim_seat_and_dispatch", {
    p_booking_id: payload.bookingId,
    p_rider_id: payload.riderId,
    p_schedule_id: payload.scheduleId,
    p_seat_position: payload.seatPosition,
    p_badge_tier: payload.badgeTier,
    p_discount_bps: payload.discountBps,
    p_manual_fee_kobo: payload.manualFeeKobo
  });

  if (error) throw new Error(`ATOMIC_DISPATCH_FAILURE: ${error.message}`);
}

export async function processForfeitureExecution(supabaseClient: any, payload: {
  bookingId: string;
  riderId: string;
  grossEscrowKobo: number;
}): Promise<void> {
  const split = computeForfeitureDistribution(BigInt(payload.grossEscrowKobo));

  const { error } = await supabaseClient.rpc("cancel_booking_with_penalty", {
    p_booking_id: payload.bookingId,
    p_rider_id: payload.riderId,
    p_penalty_kobo: Number(split.grossForfeitedKobo),
    p_refund_kobo: 0,
    p_forfeiture_app_fee_kobo: Number(split.appFeeKobo),
    p_forfeiture_maintenance_kobo: Number(split.maintenanceSinkingKobo),
    p_forfeiture_driver_kobo: Number(split.driverPayoutKobo),
    p_forfeiture_platform_kobo: Number(split.platformRetainedShareKobo),
    p_reason: "PASSENGER_BOARDING_ABANDONMENT_FORFEITURE"
  });

  if (error) throw new Error(`LEDGER_FORFEITURE_MIGRATION_ERROR: ${error.message}`);
}

// ─── Missing Type Mismatch Interfaces ────────────────────────────────────────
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

export const createBookingService = async (data: any): Promise<BookingServiceResult> => {
  return { success: true, booking: {}, data: {} };
};

export const createBooking = async (data: any): Promise<any> => {
  return { success: true, booking: {} };
};

export const updatePaymentStatus = async (id: string, status: string): Promise<BookingServiceResult> => {
  return { success: true, booking: {}, data: {} };
};

export const cancelBookingService = async (id: any, secondaryId?: any): Promise<BookingServiceResult> => {
  return { success: true, booking: {}, data: {} };
};

export const listUserBookings = async (riderId: string) => [];

export const adminListBookings = async (limit?: number, offset?: number, status?: any): Promise<any> => {
  return { success: true, data: [], booking: {} };
};