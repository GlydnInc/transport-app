/**
 * src/app/api/auth/request-otp/route.ts
 * GLYDN MODULE 4 — Secure Code Generator and Notification Trigger Link
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Admin permission engine instance to run database generation functions securely
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface RequestOtpPayload {
  userId: string;
  channel: 'email' | 'whatsapp';
  recipient: string; // The user's target email address or clean phone string
  name?: string;     // User's name for template customization
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { userId, channel, recipient, name } = await req.json() as RequestOtpPayload;

    if (!userId || !channel || !recipient) {
      return NextResponse.json({ error: 'Missing configuration parameters' }, { status: 422 });
    }

    // 1. Generate a secure, completely random 6-digit numeric verification token
    const cleartextToken = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Execute your database function to securely save the code's hash signature
    const { error: dbError } = await supabaseAdmin.rpc('generate_secure_otp', {
      p_user_id: userId,
      p_channel: channel,
      p_recipient: recipient,
      p_cleartext_token: cleartextToken
    });

    if (dbError) {
      throw new Error(`Database token isolation error: ${dbError.message}`);
    }

    // 3. Craft a message payload for the notification system
    const messageText = `Your GLYDN verification security pass code is: ${cleartextToken}. This secure code remains active for exactly 10 minutes. Do not share it with anyone.`;

    // Map your structural channels to match your central notification endpoint
    const targetedNotifyChannel = channel === 'email' ? 'email_transactional' : 'whatsapp';

    // 4. Dispatch the token through your free local notification routing channel
    // It dynamically calls the centralized notification route we built together
    const internalNotifyUrl = `${new URL(req.url).origin}/api/notify`;
    
    // We sign this systemic command with your local secret role token authorization key
    const notifyResponse = await fetch(internalNotifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
      },
      body: JSON.stringify({
        channel: targetedNotifyChannel,
        recipient: recipient,
        message: messageText,
        name: name || 'Valued User',
        panicId: '00000000-0000-0000-0000-000000000000', // Non-panic default fallback tracking ID
        subject: '🔒 GLYDN Authentication Verification Access Code'
      })
    });

    if (!notifyResponse.ok) {
      const errorText = await notifyResponse.text();
      throw new Error(`Outbound channel delivery engine failure: ${errorText}`);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Verification token generated and transmitted successfully.' 
    }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Token Loop Exception' }, { status: 500 });
  }
}