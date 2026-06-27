// src/app/api/bookings/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const STAFF_ROLES = ['super', 'lead', 'admin', 'staff'];

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: sessionError } = await supabase.auth.getUser();
    if (sessionError || !user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const requestedCruiserId = req.nextUrl.searchParams.get('cruiserId');

    const { data: profile } = await (supabase as any)
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    const isStaff = STAFF_ROLES.includes(profile?.role ?? '');
    const targetId = isStaff && requestedCruiserId ? requestedCruiserId : user.id;

    const { data, error } = await (supabase as any)
      .from('bookings')
      .select(`
        id,
        status,
        category,
        origin_label,
        destination_label,
        scheduled_departure_at,
        created_at,
        base_fare_pence,
        total_fare_pence,
        combined_surge_multiplier,
        service_tier,
        deficit_kobo,
        operator_id
      `)
      .eq('cruiser_id', targetId)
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