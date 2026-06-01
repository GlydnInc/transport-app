// src/app/api/bookings/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Auth guard updated to secure getUser validation to prevent token tampering
    const { data: { user }, error: sessionError } = await supabase.auth.getUser();
    if (sessionError || !user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const passengerId = req.nextUrl.searchParams.get('passengerId');

    // Passengers can only fetch their own bookings; admins may query any
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    const isAdmin = profile?.role === 'admin';
    const targetId = isAdmin && passengerId ? passengerId : user.id;

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        id,
        status,
        category,
        origin_address,
        destination_address,
        scheduled_at,
        created_at,
        gross_escrow_kobo,
        base_fare,
        surge_bps,
        is_peak,
        dispatch_mode,
        payment_status,
        driver_id
      `)
      .eq('passenger_id', targetId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ bookings: data ?? [] });
  } catch (err) {
    console.error('[API Bookings GET Endpoint Error]', err);
    return NextResponse.json({ error: 'Internal system error encountered.' }, { status: 500 });
  }
}