'use server';

import { createClient } from '@/lib/supabase/server';
import { createBookingService } from '@/lib/bookingService';
import { debitWalletForBooking, getWallet } from '@/lib/transactionLogic';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import type { BookingRecord } from '@/lib/booking-engine';

interface ProcessBookingInput {
  routeId:        string;
  seatClass:      'ECONOMY' | 'BUSINESS' | 'FIRST';
  tripType:       'ONE_WAY' | 'ROUND_TRIP';
  luggageTier:    'NONE' | 'CABIN' | 'CHECKED' | 'EXTRA';
  passengerCount: number;
}

interface ProcessBookingResult {
  success:      boolean;
  error?:       string;
  booking?:     BookingRecord;
  requiresPay?: boolean;
}

/**
 * Server Action to orchestrate booking drafts, validate seat availability,
 * run price engine computations, and clear internal wallet balances.
 */
export async function processBookingAction(
  input: ProcessBookingInput
): Promise<ProcessBookingResult> {
  try {
    const supabase = await createClient();

    // Authenticate the user context session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: 'Authentication session expired. Please sign in again.' };
    }

    // Fetch live route manifest parameters with inventory locks
    const { data: route, error: routeError } = await supabase
      .from('routes')
      .select('*')
      .eq('id', input.routeId)
      .eq('active', true)
      .single();

    if (routeError || !route) {
      return { success: false, error: 'Selected travel route is no longer available.' };
    }

    if (route.available_seats < input.passengerCount) {
      return { success: false, error: `Insufficient inventory. Only ${route.available_seats} seats remaining.` };
    }

    // Calculate real-time fare expectations via the server pricing engine
    const { breakdown } = computeFare(
      {
        seatClass:      input.seatClass,
        tripType:       input.tripType,
        luggageTier:    input.luggageTier,
        vehicleModel:   route.vehicle_model,
        passengerCount: input.passengerCount,
      },
      DEFAULT_OVERRIDES
    );

    // Persist a dynamic database record matching our expectations
    const serviceRes = await createBookingService({
      userId:         user.id,
      routeId:        input.routeId,
      seatClass:      input.seatClass,
      tripType:       input.tripType,
      luggageTier:    input.luggageTier,
      passengerCount: input.passengerCount,
    });

    if (!serviceRes.success || !serviceRes.booking) {
      return { success: false, error: serviceRes.error ?? 'Failed to initialize booking record.' };
    }

    const booking = serviceRes.booking as BookingRecord;

    // Check available internal client balances
    const walletRes = await getWallet(user.id);
    if (walletRes.success && walletRes.wallet && walletRes.wallet.balanceKobo >= breakdown.totalKobo) {
      // Execute local transactional wallet deduction
      const debitRes = await debitWalletForBooking(user.id, booking.id, breakdown.totalKobo);
      if (!debitRes.success) {
        return { success: false, error: debitRes.error ?? 'Internal wallet transaction failed.' };
      }

      // Return local reconciliation outcome
      return {
        success: true,
        booking: {
          ...booking,
          booking_status: 'CONFIRMED',
          payment_status: 'PAID',
        },
        requiresPay: false,
      };
    }

    // Fall back to external payment gateways if local balance is insufficient
    return {
      success:     true,
      booking,
      requiresPay: true,
    };
  } catch (err) {
    console.error('[Action Core Exception]', err);
    return {
      success: false,
      error: 'An operational failure occurred while processing your reservation.',
    };
  }
}
