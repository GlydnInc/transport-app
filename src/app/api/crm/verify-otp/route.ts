// src/app/api/crm/verify-otp/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const OTP_EXPIRY_MS  = 10_000; // 10-second window (LOCKED spec)
const MAX_ATTEMPTS   = 3;

export async function POST(req: NextRequest): Promise<NextResponse> {
  const cookieStore = cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    },
  );

  let body: { email?: string; otp?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { email, otp } = body;

  if (!email || !otp) {
    return NextResponse.json({ error: 'email and otp are required.' }, { status: 400 });
  }

  // Load pending token row
  const { data: tokenRow, error: fetchErr } = await (supabase as any)
    .from('verification_tokens')
    .select('id, token, expires_at, attempts, locked')
    .eq('user_id', (
      await (supabase as any)
        .from('profiles')
        .select('id')
        .eq('email', email.trim().toLowerCase())
        .single()
    ).data?.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (fetchErr || !tokenRow) {
    return NextResponse.json({ error: 'No pending verification found.' }, { status: 404 });
  }

  // Lockout check
  if (tokenRow.locked) {
    return NextResponse.json({ error: 'Account locked. Contact a LEAD or SUPER operator.' }, { status: 403 });
  }

  // Expiry check
  if (Date.now() > new Date(tokenRow.expires_at).getTime()) {
    return NextResponse.json({ error: 'OTP expired. Request a new code.' }, { status: 410 });
  }

  // Wrong OTP — increment attempts
  if (tokenRow.token !== otp.trim()) {
    const newAttempts = (tokenRow.attempts ?? 0) + 1;
    const shouldLock  = newAttempts >= MAX_ATTEMPTS;

    await (supabase as any)
      .from('verification_tokens')
      .update({ attempts: newAttempts, locked: shouldLock })
      .eq('id', tokenRow.id);

    if (shouldLock) {
      return NextResponse.json({ error: 'Too many failed attempts. Account locked.' }, { status: 403 });
    }

    return NextResponse.json(
      { error: `Invalid OTP. ${MAX_ATTEMPTS - newAttempts} attempt(s) remaining.` },
      { status: 401 },
    );
  }

  // Valid — consume token, establish session
  await (supabase as any)
    .from('verification_tokens')
    .update({ used: true })
    .eq('id', tokenRow.id);

  return NextResponse.json({ success: true }, { status: 200 });
}