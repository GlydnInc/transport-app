// src/lib/sms/sms-service.ts
// Step 24/S10 — provider-agnostic, no Termii dependency
// Flag: SMS_ENABLED (default false)

export interface SmsResult {
  success: boolean;
  provider: 'NONE' | 'TERMII' | 'TWILIO' | 'AWS_SNS';
  message_id?: string;
  error?: string;
}

export interface SendSmsInput {
  to: string;        // E.164 format, e.g. +234...
  message: string;
  reference?: string;
}

const SMS_ENABLED = process.env.SMS_ENABLED === 'true';

// Single entrypoint. Reminder-scheduler and any future caller depend
// only on this signature — never on a specific vendor SDK.
export async function sendSms(input: SendSmsInput): Promise<SmsResult> {
  if (!SMS_ENABLED) {
    console.log('[sms-service] SMS_ENABLED=false, no-op:', input.to, input.reference ?? '');
    return { success: true, provider: 'NONE' };
  }

  // No provider wired yet. Flip SMS_ENABLED=true only after a provider
  // branch is implemented below (Termii/Twilio/SNS) — do not enable blind.
  return {
    success: false,
    provider: 'NONE',
    error: 'SMS_ENABLED=true but no provider implementation wired.',
  };
}