// src/app/api/webhooks/whatsapp/route.ts
// Meta WhatsApp Cloud API inbound webhook handler
// Handles verification challenge + inbound message events

import { NextRequest, NextResponse } from 'next/server';

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN ?? 'glydn_wa_verify';

// Meta calls GET to verify the webhook endpoint
export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const mode      = searchParams.get('hub.mode');
  const token     = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new NextResponse(challenge ?? '', { status: 200 });
  }
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

// Meta sends POST for inbound messages and status updates
export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad payload' }, { status: 400 }); }

  const entry    = body?.entry?.[0];
  const changes  = entry?.changes?.[0];
  const value    = changes?.value;
  const messages = value?.messages;

  if (Array.isArray(messages)) {
    for (const msg of messages) {
      // Inbound message handling — log for now, extend for replies
      console.info('[whatsapp-inbound]', {
        from:    msg.from,
        type:    msg.type,
        text:    msg.text?.body ?? null,
        msgId:   msg.id,
        at:      msg.timestamp,
      });
      // Future: route to support ticket or Cliqque message thread
    }
  }

  // Status updates (delivered, read, failed) — acknowledge silently
  return NextResponse.json({ received: true });
}