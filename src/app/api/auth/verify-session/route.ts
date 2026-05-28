import { NextRequest, NextResponse } from 'next/server';

interface AuthVerificationRoutePayload {
  userId: string;
  clientPlatform: 'web' | 'mobile';
  isRegistrationFlow: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const { userId, clientPlatform, isRegistrationFlow } = await req.json() as AuthVerificationRoutePayload;

    // Rule 1: Registration is strictly tied to standard email authorization paths
    if (isRegistrationFlow) {
      return NextResponse.json({ 
        requiredVerificationChannel: 'email_only',
        reason: 'Initial platform registration identity check'
      });
    }

    // Rule 2: Web portal entry requires dual factor safety checkpoints
    if (clientPlatform === 'web') {
      return NextResponse.json({ 
        requiredVerificationChannel: 'dual_factor_verification', // Triggers email AND whatsapp OTP dispatches
        reason: 'Web entry security constraint enforced'
      });
    }

    // Rule 3: Mobile application handling for non-persistent sessions
    if (clientPlatform === 'mobile') {
      return NextResponse.json({ 
        requiredVerificationChannel: 'email_only',
        reason: 'Mobile logout recovery fallback route'
      });
    }

    return NextResponse.json({ error: 'Unrecognized entry terminal client context' }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}