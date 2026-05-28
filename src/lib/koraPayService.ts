// src/lib/koraPayService.ts
import * as crypto from "crypto";

export function verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined, secretKey: string): boolean {
  if (!signatureHeader) return false;

  const computedHash = crypto
    .createHmac("sha256", secretKey)
    .update(rawBody)
    .digest("hex");

  const bufferComputed = Buffer.from(computedHash, "utf8");
  const bufferHeader = Buffer.from(signatureHeader, "utf8");

  if (bufferComputed.length !== bufferHeader.length) return false;
  return crypto.timingSafeEqual(bufferComputed, bufferHeader);
}

export function nairaToKobo(nairaAmount: number): number {
  return Math.round(nairaAmount * 100);
}

export async function holdBookingEscrow(supabaseClient: any, payload: {
  bookingId: string;
  riderId: string;
  fareEscrowKobo: number;
  bufferEscrowKobo: number;
}): Promise<string> {
  const { data, error } = await supabaseClient.rpc("hold_booking_escrow", {
    p_booking_id: payload.bookingId,
    p_rider_id: payload.riderId,
    p_fare_escrow_kobo: payload.fareEscrowKobo,
    p_buffer_escrow_kobo: payload.bufferEscrowKobo
  });

  if (error) throw new Error(`SUPABASE_ESCROW_HOLD_EXCEPTION: ${error.message}`);
  return data as string;
}

export async function releaseBookingEscrow(supabaseClient: any, payload: {
  bookingId: string;
  driverId: string;
  netDriverKobo: number;
  platformKobo: number;
  refundBufferToRider: number;
  riderId: string;
}): Promise<void> {
  const { error } = await supabaseClient.rpc("release_booking_escrow", {
    p_booking_id: payload.bookingId,
    p_driver_id: payload.driverId,
    p_net_driver_kobo: payload.netDriverKobo,
    p_platform_kobo: payload.platformKobo,
    p_refund_buffer_to_rider: payload.refundBufferToRider,
    p_rider_id: payload.riderId
  });

  if (error) throw new Error(`SUPABASE_ESCROW_RELEASE_EXCEPTION: ${error.message}`);
}

export async function initiateOperatorWithdrawal(supabaseClient: any, koraClient: any, payload: {
  driverId: string;
  amountKobo: number;
  bankCode: string;
  accountNumber: string;
  reference: string;
}): Promise<void> {
  const feeKobo = Math.round(payload.amountKobo * 0.015); // Fixed 1.5% Disbursal Processing Surcharge

  // Establish preliminary transaction lock bounds on driver wallet balances
  const { error: debitError } = await supabaseClient.rpc("debit_driver_wallet_for_withdrawal", {
    p_driver_id: payload.driverId,
    p_amount_kobo: payload.amountKobo,
    p_fee_kobo: feeKobo,
    p_reference: payload.reference
  });

  if (debitError) throw new Error(`WITHDRAWAL_LOCK_DENIED: ${debitError.message}`);

  try {
    const response = await koraClient.post("/v1/transactions/disburse", {
      reference: payload.reference,
      destination_bank_code: payload.bankCode,
      destination_account_number: payload.accountNumber,
      amount: (payload.amountKobo) / 100,
      currency: "NGN"
    });

    if (response.data?.status !== "success" && response.data?.status !== "processing") {
      throw new Error(`KORAPAY_GATEWAY_REJECTION: ${response.data?.message}`);
    }
  } catch (apiError: any) {
    // Reverse the balance lock instantly if external networks throw faults
    await supabaseClient.rpc("reverse_driver_withdrawal_debit", {
      p_reference: payload.reference,
      p_driver_id: payload.driverId,
      p_total_returned_kobo: payload.amountKobo + feeKobo
    });

    throw new Error(`FINTECH_DISBURSAL_ABORTED: ${apiError.message}`);
  }
}

export async function handleWebhookEvent(supabaseClient: any, event: { event: string; data: any }): Promise<void> {
  switch (event.event) {
    case "charge.success":
      const koboAmount = nairaToKobo(event.data.amount);
      const { error: creditError } = await supabaseClient.rpc("credit_rider_wallet", {
        p_reference: event.data.reference,
        p_amount_kobo: koboAmount
      });
      if (creditError) throw new Error(`WEBHOOK_WALLET_CREDIT_FAILED: ${creditError.message}`);
      break;

    case "transfer.failed":
      // Revert driver funds to prevent accounting discrepancies
      const totalToReturn = nairaToKobo(event.data.amount) + nairaToKobo(event.data.fee || 0);
      await supabaseClient.rpc("reverse_driver_withdrawal_debit", {
        p_reference: event.data.reference,
        p_driver_id: event.data.metadata?.driver_id,
        p_total_returned_kobo: totalToReturn
      });
      break;

    default:
      // Operational logging hook for asynchronous tracing definitions
      break;
  }
}
