import { VehicleClass, ServiceCategory } from "./pricingEngine";

export type CheckInGateStatus = "LOCKED" | "OPEN" | "CLOSED";

// ---------------------------------------------------------------------------
// Re-export all domain types from the canonical source
// Resolves: "Module '@/lib/bookingService' has no exported member 'CreateBookingPayload'"
// ---------------------------------------------------------------------------
export type {
  Kobo,
  SeatClass,
  TripType,
  LuggageTier,
  BookingStatus,
  PaymentStatus,
  RouteRecord,
  PassengerRecord,
  ContactRecord,
  FareBreakdown,
  CreateBookingPayload,
  UpdatePaymentStatusPayload,
  CancelBookingPayload,
  BookingRecord,
  BookingServiceResult,
  BookingServiceErrorCode,
} from '@/lib/booking-engine';

export {
  SeatClass     as SeatClassEnum,
  TripType      as TripTypeEnum,
  LuggageTier   as LuggageTierEnum,
  BookingStatus as BookingStatusEnum,
  PaymentStatus as PaymentStatusEnum,
  BookingServiceErrorCode as BookingServiceErrorCodeEnum,
} from '@/lib/booking-engine';

// ---------------------------------------------------------------------------
// Service Implementations
// ---------------------------------------------------------------------------

/**
 * Dispatches a payload to the backend booking-engine API to reserve a flight-style seat.
 * Recomputes all fare totals in kobo integers securely on the server.
 */
export async function createBookingService(
  payload: CreateBookingPayload
): Promise<BookingServiceResult<BookingRecord>> {
  try {
    const response = await fetch('/api/booking-engine/bookings', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { message?: string };
      return {
        success:   false,
        data:      null,
        message:   body.message ?? `Booking failure (HTTP ${response.status}).`,
        errorCode: BookingServiceErrorCode.DOWNSTREAM_ERROR,
      };
    }

    const record: BookingRecord = await response.json();
    return {
      success: true,
      data:    record,
      message: `Booking ${record.bookingReference} initialized successfully.`,
    };
  } catch (err: unknown) {
    return {
      success:   false,
      data:      null,
      message:   err instanceof Error ? err.message : 'Unknown downstream connectivity error.',
      errorCode: BookingServiceErrorCode.UNKNOWN,
    };
  }
}

/**
 * Updates payment states and handles transaction receipts.
 */
export async function updatePaymentStatus(
  bookingId: string,
  status: PaymentStatus
): Promise<BookingServiceResult<BookingRecord>> {
  try {
    const response = await fetch(`/api/booking-engine/bookings/${encodeURIComponent(bookingId)}/payment`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ status }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { message?: string };
      return {
        success:   false,
        data:      null,
        message:   body.message ?? 'Failed to update payment matrix.',
        errorCode: BookingServiceErrorCode.DOWNSTREAM_ERROR,
      };
    }

    const record: BookingRecord = await response.json();
    return {
      success: true,
      data:    record,
      message: `Payment status updated to ${status} for booking reference ${record.bookingReference}.`,
    };
  } catch (err: unknown) {
    return {
      success:   false,
      data:      null,
      message:   err instanceof Error ? err.message : 'Unknown payment processing error.',
      errorCode: BookingServiceErrorCode.UNKNOWN,
    };
  }
}

/**
 * Communicates with the core engine to drop an active reservation.
 */
export async function cancelBookingService(
  payload: CancelBookingPayload
): Promise<BookingServiceResult<BookingRecord>> {
  try {
    const response = await fetch(
      `/api/booking-engine/bookings/${encodeURIComponent(payload.bookingReference)}/cancel`,
      {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      },
    );

    if (response.status === 404) {
      return {
        success:   false,
        data:      null,
        message:   `Booking ${payload.bookingReference} was not found.`,
        errorCode: BookingServiceErrorCode.BOOKING_NOT_FOUND,
      };
    }

    if (response.status === 422) {
      const body = await response.json().catch(() => ({})) as { message?: string };
      return {
        success:   false,
        data:      null,
        message:   body.message ?? 'This booking is not eligible for cancellation.',
        errorCode: BookingServiceErrorCode.CANCELLATION_INELIGIBLE,
      };
    }

    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { message?: string };
      return {
        success:   false,
        data:      null,
        message:   body.message ?? `Cancellation failed (HTTP ${response.status}).`,
        errorCode: BookingServiceErrorCode.DOWNSTREAM_ERROR,
      };
    }

    const record: BookingRecord = await response.json();
    return {
      success: true,
      data:    record,
      message: `Booking ${record.bookingReference} has been cancelled successfully.`,
    };
  } catch (err: unknown) {
    return {
      success:   false,
      data:      null,
      message:   err instanceof Error ? err.message : 'Unknown cancellation failure.',
      errorCode: BookingServiceErrorCode.UNKNOWN,
    };
  }
}