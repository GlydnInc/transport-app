import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { BookingRecord } from '@/lib/booking-engine';

export const dynamic = 'force-dynamic';

/**
 * GET handler to retrieve historical manifests linked to the authenticated user.
 */
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized user access.' }, { status: 401 });
    }

    // Parse specific query variables for clean pagination and sorting
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');

    let query = supabase
      .from('bookings')
      .select(`
        *,
        routes (
          origin,
          destination,
          departure_time,
          vehicle_model
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (statusFilter?.trim()) {
      query = query.eq('booking_status', statusFilter.trim().toUpperCase());
    }

    const { data: bookings, error: queryError } = await query;

    if (queryError) {
      console.error('[API Bookings Fetch Error]', queryError);
      return NextResponse.json({ error: 'Failed to retrieve history logs.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: bookings }, { status: 200 });
  } catch (err) {
    console.error('[API Bookings Exception]', err);
    return NextResponse.json({ error: 'Internal runtime server failure.' }, { status: 500 });
  }
}
