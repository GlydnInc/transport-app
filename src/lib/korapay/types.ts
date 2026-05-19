export interface KoraPayChargeRequest {
  reference: string;
  amount: number; // in kobo
  currency: 'NGN';
  customer: {
    email: string;
    name: string;
  };
  notification_url: string;
  redirect_url: string;
  narration: string;
  metadata?: Record<string, string>;
}

export interface KoraPayChargeResponse {
  status: boolean;
  message: string;
  data: {
    reference: string;
    checkout_url: string;
    status: string;
  };
}

export type KoraWebhookEvent =
  | 'charge.success'
  | 'charge.failed'
  | 'transfer.success'
  | 'transfer.failed';

export interface KoraWebhookPayload {
  event: KoraWebhookEvent;
  data: {
    reference: string;
    status: 'success' | 'failed' | 'pending';
    amount: number;
    currency: string;
    customer: {
      email: string;
      name: string;
    };
    metadata?: Record<string, string>;
  };
}
