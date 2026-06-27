// src/app/api/operator/checkin/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { processOperatorCheckinStep, OperatorCheckinStep } from '@/lib/checkin/operator-checkin';

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await (supabase as any).auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { dispatch_id, step, soc_pct, coordinates, headcount, notes } = body as {
    dispatch_id: string;
    step: OperatorCheckinStep;
    soc_pct?: number;
    coordinates?: { lat: number; lng: number };
    headcount?: number;
    notes?: string;
  };

  if (!dispatch_id || !step) {
    return NextResponse.json({ error: 'dispatch_id and step required' }, { status: 400 });
  }

  const result = await processOperatorCheckinStep({
    dispatch_id,
    operator_id: user.id,
    step,
    soc_pct,
    coordinates,
    headcount,
    notes,
  });

  if (!result.success) {
    return NextResponse.json(
      { error: result.error, blocked_reason: result.blocked_reason, step: result.step },
      { status: result.blocked_reason ? 422 : 400 }
    );
  }

  return NextResponse.json({
    success: true,
    step: result.step,
    departure_clearance_granted: result.departure_clearance_granted,
  });
}