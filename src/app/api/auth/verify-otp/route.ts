/**
 * src/app/api/auth/verify-otp/route.ts
 * GLYDN MODULE 4 — Cryptographic OTP Verification Router
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // Bypasses standard user loops for absolute mutation authority
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface VerifyOtpPayload {
  userId: string;
  channel: 'email' | 'whatsapp';
  token: string; // The raw 6-digit cleartext string (e.g., "582910")
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { userId, channel, token } = await req.json() as VerifyOtpPayload;

    if (!userId || !channel || !token) {
      return NextResponse.json({ error: 'Missing token execution boundaries' }, { status: 422 });
    }

    // 1. Hash the incoming cleartext token to match the database signature storage layout
    const incomingHash = createHash('sha256').update(token).digest('hex');

    // 2. Extract the active unexpired target record from your optimized database index
    const { data: record, error: fetchError } = await supabaseAdmin
      .from('verification_tokens')
      .select('*')
      .eq('user_id', userId)
      .eq('channel', channel)
      .eq('is_verified', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !record) {
      return NextResponse.json({ error: 'Token expired, invalid, or already processed' }, { status: 400 });
    }

    // 3. Brute-Force Check: Check attempt overhead limits
    if (record.attempts_count >= 5) {
      // Invalidate token completely
      await supabaseAdmin
        .from('verification_tokens')
        .update({ is_verified: true })
        .eq('id', record.id);
        
      return NextResponse.json({ error: 'Security Lockout: Maximum validation attempts exceeded' }, { status: 429 });
    }

    // 4. Evaluation Handshake
    if (record.token_hash !== incomingHash) {
      // Increment processing attempts atomicity counter
      await supabaseAdmin
        .from('verification_tokens')
        .update({ attempts_count: record.attempts_count + 1 })
        .eq('id', record.id);

      return NextResponse.json({ error: 'Mismatched numeric credential payload signature' }, { status: 401 });
    }

    // 5. Success Mutation Loop: Atomically retire the token signature
    await supabaseAdmin
      .from('verification_tokens')
      .update({ is_verified: true })
      .eq('id', record.id);

    return NextResponse.json({ 
      success: true, 
      message: 'Cryptographic boundary identity confirmed' 
    }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Fatal Token Engine Breakdown' }, { status: 500 });
  }
}