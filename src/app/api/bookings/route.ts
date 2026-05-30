// src/app/api/bookings/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  createBookingService,
  adminListBookings,
  type CreateBookingPayload,
} from '@/lib/bookingService';
import type { BookingRecord } from '@/lib/booking-engine';

export const dynamic = 'force-dynamic';

// ─── Internal: verify service role or admin claim ────────────────────────────

async function resolveRequestIdentity(req: NextRequest): Promise<{
  userId:    string | null;
  isAdmin:   boolean;
  isService: boolean;
}> {
  const serviceKey = req.headers.get('x-service-key');
  if (serviceKey && serviceKey === process.env.INTERNAL_SERVICE_KEY) {
    return { userId: null, isAdmin: false, isService: true };
  }

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { userId: null, isAdmin: false, isService: false };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  const isAdmin = (profile as { role?: string } | null)?.role === 'admin';
  return { userId: user.id, isAdmin, isService: false };
}

// ─── GET /api/bookings ────────────────────────────────────────────────────────
// Admin or service: paginated full list
// Rider: own bookings only

export async function GET(req: NextRequest) {
  try {
    const { userId, isAdmin, isService } = await resolveRequestIdentity(req);

    if (!userId && !isService)
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const limit    = Math.min(parseInt(searchParams.get('limit')  ?? '20', 10), 100);
    const offset   = Math.max(parseInt(searchParams.get('offset') ?? '0',  10), 0);
    const status   = searchParams.get('status') ?? undefined;
    const filterUserId = searchParams.get('user_id') ?? undefined;

    if (isAdmin || isService) {
      const result = await adminListBookings(
        limit,
        offset,
        status as BookingRecord['booking_status'] | undefined
      );
      if (!result.success)
        return NextResponse.json({ error: result.message || 'Failed to list bookings.' }, { status: 500 });

      return NextResponse.json(
        { bookings: result.data || [], limit, offset },
        { status: 200 }
      );
    }

    // Rider: scope strictly to own records
    const supabase = await createClient();
    let query = supabase
      .from('bookings')
      .select('*')
      .eq('user_id', filterUserId && isAdmin ? filterUserId : userId!)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq('booking_status', status);

    const { data, error } = await query;
    if (error)
      return NextResponse.json({ error: 'Failed to fetch bookings.' }, { status: 500 });

    return NextResponse.json(
      { bookings: (data ?? []) as BookingRecord[], limit, offset },
      { status: 200 }
    );
  } catch (err) {
    console.error('[GET /api/bookings]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

// ─── POST /api/bookings ───────────────────────────────────────────────────────
// Mobile / external client booking creation

export async function POST(req: NextRequest) {
  try {
    const { userId, isService } = await resolveRequestIdentity(req);

    if (!userId && !isService)
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const rawBody = await req.json().catch(() => null);
    if (!rawBody)
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });

    const body = rawBody as {
      userId?: string;
      routeId?: string;
      seatClass?: any;
      tripType?: any;
      luggageTier?: any;
      passengerCount?: number;
      [key: string]: any;
    };

    const body = rawBody as Partial<CreateBookingPayload> & { userId?: string };

    const {
      userId:        bodyUserId,
      routeId,
      seatClass,
      tripType,
      luggageTier,
      passengerCount,
    } = body;

    // Service role may supply userId in body for mobile clients
    const resolvedUserId = isService ? (bodyUserId ?? null) : userId;

    if (!resolvedUserId)
      return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
    if (!routeId?.trim())
      return NextResponse.json({ error: 'routeId is required.' }, { status: 400 });
    if (!seatClass || !tripType || !luggageTier)
      return NextResponse.json(
        { error: 'seatClass, tripType, and luggageTier are required.' },
        { status: 400 }
      );
    if (!Number.isInteger(passengerCount) || (passengerCount ?? 0) < 1)
      return NextResponse.json(
        { error: 'passengerCount must be a positive integer.' },
        { status: 400 }
      );

    const result = await createBookingService({
      userId:   resolvedUserId,
      routeId,
      seatClass,
      tripType,
      luggageTier,
      passengerCount: passengerCount!,
    });

    if (!result.success)
      return NextResponse.json({ error: result.error }, { status: 422 });

    return NextResponse.json(
      {
        booking:   result.booking,
        fareKobo:  result.fareKobo,
        breakdown: result.breakdown,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/bookings]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
