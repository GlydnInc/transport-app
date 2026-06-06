// src/app/api/notify/route.ts
// GLYDN Unified Notification Gateway
// Channels: email (Resend primary → Brevo fallback) | whatsapp (Meta Cloud API) | in-app (Supabase)

import { NextRequest, NextResponse } from 'next/server';
import { createClient }              from '@supabase/supabase-js';
import { sendEmail }                 from '@/lib/notifications/email';
import { sendWhatsApp }              from '@/lib/notifications/whatsapp';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export type NotifyChannel = 'email' | 'whatsapp' | 'inapp' | 'all';

export interface NotifyRequest {
  userId:      string;
  channel:     NotifyChannel;
  email?:      string;
  subject?:    string;
  html?:       string;
  phone?:      string;
  message?:    string;
  inAppTitle?: string;
  inAppBody?:  string;
  eventType:   string;
  refId?:      string;
}

async function sendInApp(
  userId: string,
  title:  string,
  body:   string,
  refId?: string,
): Promise<boolean> {
  const { error } = await supabaseAdmin.from('notifications').insert({
    user_id:    userId,
    title,
    body,
    ref_id:     refId ?? null,
    read:       false,
    created_at: new Date().toISOString(),
  });
  return !error;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const authHeader    = req.headers.get('Authorization') ?? '';
  const isServiceCall = authHeader === `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`;

  if (!isServiceCall) {
    const anonClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await anonClient.auth.getUser(token);
    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
    }
  }

  let body: NotifyRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { userId, channel, email, subject, html, phone, message,
          inAppTitle, inAppBody, eventType, refId } = body;

  if (!userId || !channel || !eventType) {
    return NextResponse.json(
      { error: 'userId, channel, and eventType are required.' },
      { status: 422 },
    );
  }

  const results: Record<string, boolean> = {};
  const sendMail = channel === 'email'    || channel === 'all';
  const sendWA   = channel === 'whatsapp' || channel === 'all';
  const sendIA   = channel === 'inapp'    || channel === 'all';

  if (sendMail) {
    if (!email || !subject || !html) {
      results.email = false;
    } else {
      const r = await sendEmail({ to: email, subject, html });
      results.email = r.success;
    }
  }

  if (sendWA) {
    if (!phone || !message) {
      results.whatsapp = false;
    } else {
      const r = await sendWhatsApp({ to: phone, message });
      results.whatsapp = r.success;
    }
  }

  if (sendIA) {
    if (!inAppTitle || !inAppBody) {
      results.inapp = false;
    } else {
      results.inapp = await sendInApp(userId, inAppTitle, inAppBody, refId);
    }
  }

  // Audit log — fire-and-forget; void prevents PromiseLike type error
  void supabaseAdmin.from('notifications').insert({
    user_id:    userId,
    title:      `[AUDIT] ${eventType}`,
    body:       JSON.stringify(results),
    ref_id:     refId ?? null,
    read:       true,
    created_at: new Date().toISOString(),
  });

  const allSent = Object.values(results).every(Boolean);
  return NextResponse.json({ results }, { status: allSent ? 200 : 207 });
}