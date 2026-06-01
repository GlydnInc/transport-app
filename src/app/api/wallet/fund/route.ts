// src/app/api/wallet/fund/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { initiateKoraCharge, generateReference } from '@/lib/korapay/client';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { userId: string; userEmail: string; displayName: string; amountNaira: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { userId, userEmail, displayName, amountNaira } = body;

  // Confirm requesting user matches session
  if (userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!amountNaira || amountNaira < 100 || amountNaira > 5_000_000) {
    return NextResponse.json(
      { error: 'Amount must be between ₦100 and ₦5,000,000.' },
      { status: 422 }
    );
  }

  const amountKobo = Math.round(amountNaira * 100);
  const reference  = generateReference(userId);
  const appUrl     = process.env.NEXT_PUBLIC_APP_URL ?? 'https://glydn.com';

  try {
    const koraRes = await initiateKoraCharge({
      reference,
      amount:   amountKobo,
      currency: 'NGN',
      customer: {
        email: userEmail,
        name:  displayName,
      },
      notification_url: `${appUrl}/api/webhooks/korapay`,
      redirect_url:      `${appUrl}/dashboard/wallet/success?ref=${reference}`,
      narration:        `Glydn wallet top-up — ${reference}`,
      metadata: {
        user_id: userId,
        type:    'WALLET_TOPUP',
        reference,
      },
    });

    if (!koraRes.status || !koraRes.data?.checkout_url) {
      return NextResponse.json(
        { error: 'Payment gateway returned an invalid response.' },
        { status: 502 }
      );
    }

    // Log pending transaction
    await (supabase as any).from('transactions').insert({
      user_id:     userId,
      amount_kobo: amountKobo,
      type:        'CREDIT',
      status:      'PENDING',
      reference,
    });

    return NextResponse.json({ checkoutUrl: koraRes.data.checkout_url });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message ?? 'Payment gateway error.' },
      { status: 500 }
    );
  }
}