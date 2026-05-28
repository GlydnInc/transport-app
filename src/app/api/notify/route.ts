/**
 * src/app/api/notify/route.ts
 * GLYDN MODULE 4 — Unified Zero-Overhead Notification Gateway
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Admin client to bypass RLS for systemic logging
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface NotificationPayload {
  channel: 'whatsapp' | 'email_transactional' | 'email_bulk';
  recipient: string;   // Phone number or Email address
  message: string;
  name?: string;       // Dynamic templates
  trackingUrl?: string;// Safety mapping integrations
  panicId: string;     // Audit alignment key
  subject?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Authenticate Requesting User Scope via Bearer Signature
  const supabaseTokenClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing token signature' }, { status: 401 });
  }

  const accessToken = authHeader.substring(7);
  const { data: { user }, error: authError } = await supabaseTokenClient.auth.getUser(accessToken);

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });
  }

  // 2. Parse and Validate Incoming Payload Components
  let payload: NotificationPayload;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed payload structure' }, { status: 400 });
  }

  const { channel, recipient, message, name, trackingUrl, panicId, subject } = payload;
  if (!channel || !recipient || !message || !panicId) {
    return NextResponse.json({ error: 'Missing mandatory payload properties' }, { status: 422 });
  }

  let success = false;
  let providerError: string | null = null;

  // 3. Channel Distribution Logic Matrix
  switch (channel) {
    // -------------------------------------------------------------------------
    // SELF-HOSTED WHATSAPP GATEWAY (Bypasses Meta Transaction Fees)
    // -------------------------------------------------------------------------
    case 'whatsapp': {
      const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL;
      const instance = process.env.WHATSAPP_INSTANCE_NAME;
      const token = process.env.WHATSAPP_INSTANCE_TOKEN;

      if (!gatewayUrl || !instance) {
        providerError = 'WhatsApp automation engine endpoints unconfigured';
        break;
      }

      // Enforce clean international number formatting (e.g., 234...)
      let cleanPhone = recipient.replace(/\D/g, '');
      if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
        cleanPhone = '234' + cleanPhone.substring(1);
      }

      try {
        const waResponse = await fetch(`${gatewayUrl}/message/sendText/${instance}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': token || '',
          },
          body: JSON.stringify({
            number: cleanPhone,
            options: { delay: 1500, presence: 'composing' },
            textMessage: { text: message }
          }),
          signal: AbortSignal.timeout(6000)
        });

        success = waResponse.ok;
        if (!success) providerError = `WhatsApp Node response status: ${waResponse.status}`;
      } catch (err) {
        // Fallback flag triggered: Catch network drops smoothly
        providerError = err instanceof Error ? err.message : 'Local proxy timeout';
      }
      break;
    }

    // -------------------------------------------------------------------------
    // CRITICAL TRANSACTIONAL EMAIL (Resend 100/Day Boundary Guard)
    // -------------------------------------------------------------------------
    case 'email_transactional': {
      const resendKey = process.env.RESEND_API_KEY;
      if (!resendKey) {
        providerError = 'Resend service core omitted';
        break;
      }

      // Preserve your dark-mode safety alert styling template
      const htmlBody = trackingUrl ? `
        <!DOCTYPE html>
        <html>
        <head>
          <meta name="color-scheme" content="light dark">
          <style>
            @media (prefers-color-scheme: dark) {
              .body { background-color: #020617 !important; }
              .card { background-color: #090d16 !important; border: 1px solid #1e293b !important; }
              .tx { color: #f8fafc !important; }
            }
          </style>
        </head>
        <body class="body" style="font-family:sans-serif; background-color:#f8fafc; padding:24px;">
          <div class="card" style="max-width:540px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:4px; overflow:hidden;">
            <div style="background:#dc2626; padding:24px; text-align:center; color:#fff; font-weight:900;">GLYDN EMERGENCY DISPATCH</div>
            <div style="padding:32px 24px;">
              <p class="tx" style="color:#020617; font-weight:700;">Attention ${name || 'Emergency Contact'},</p>
              <p style="color:#64748b; font-size:14px; line-height:1.6;">${message}</p>
              <div style="margin:32px 0; text-align:center;">
                <a href="${trackingUrl}" target="_blank" style="background:#020617; color:#fff; padding:12px 24px; text-decoration:none; font-weight:700; border-radius:2px; display:inline-block;">Open Live Tracking Vector</a>
              </div>
            </div>
          </div>
        </body>
        </html>` : `<p>${message}</p>`;

      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL ?? 'support@glydn.live',
            to: [recipient],
            subject: subject || '🚨 GLYDN Safety Verification Matrix',
            html: htmlBody,
          }),
        });
        success = res.ok;
        if (!success) providerError = `Resend Engine Code: ${res.status}`;
      } catch (err) {
        providerError = err instanceof Error ? err.message : 'Resend endpoint unreachable';
      }
      break;
    }

    // -------------------------------------------------------------------------
    // BULK ASSIGNMENTS & VERIFICATIONS (Brevo 300/Day Boundary Guard)
    // -------------------------------------------------------------------------
    case 'email_bulk': {
      const brevoKey = process.env.BREVO_API_KEY;
      if (!brevoKey) {
        providerError = 'Brevo outbound key missing';
        break;
      }

      try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            sender: { 
              name: process.env.BREVO_FROM_NAME || 'GLYDN', 
              email: process.env.BREVO_FROM_EMAIL || 'support@glydn.live' 
            },
            to: [{ email: recipient }],
            subject: subject || 'GLYDN Platform Update',
            htmlContent: `<html><body><p>${message}</p></body></html>`,
          }),
        });
        success = res.ok;
        if (!success) providerError = `Brevo Code: ${res.status}`;
      } catch (err) {
        providerError = err instanceof Error ? err.message : 'Brevo processing failure';
      }
      break;
    }

    default:
      return NextResponse.json({ error: 'Unsupported messaging pipe configuration' }, { status: 400 });
  }

  // 4. Commit State and Invariants to the Notifications Audit Table
  await supabaseAdmin.from('notification_log').insert({
    user_id: user.id,
    panic_id: panicId,
    channel,
    recipient,
    success,
    error_msg: providerError,
  });

  return NextResponse.json({ sent: success }, { status: success ? 200 : 502 });
}