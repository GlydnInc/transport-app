// src/app/api/bookings/checkin/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { processPassengerCheckin } from '@/lib/checkin/passenger-checkin';

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await (supabase as any).auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { dispatch_id, coordinates } = body as {
    dispatch_id: string;
    coordinates?: { lat: number; lng: number };
  };

  if (!dispatch_id) {
    return NextResponse.json({ error: 'dispatch_id required' }, { status: 400 });
  }

  const result = await processPassengerCheckin({
    dispatch_id,
    cruiser_id: user.id,
    coordinates,
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error, outside_geofence: result.outside_geofence }, { status: 422 });
  }

  return NextResponse.json({ success: true, checked_in_at: result.checked_in_at });
}