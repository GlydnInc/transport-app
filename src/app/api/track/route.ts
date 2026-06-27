import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const ADMIN_ROLES = ['super', 'lead', 'admin', 'staff']; // matches admin/crm gate, not 'super_admin'

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized payload access' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const records = Array.isArray(body) ? body : [body];

    const rows = records.map((r) => ({
      user_id: user.id,
      cruise_id: r.cruise_id ?? null, // FIX: was trip_id
      lat: r.lat,
      lng: r.lng,
      accuracy: r.accuracy ?? 0,
      heading: r.heading ?? null,
      speed: r.speed ?? null,
      source: r.source ?? 'network',
    }));

    const { error: insertError } = await (supabase as any).from('location_history').insert(rows);
    if (insertError) throw insertError;

    return NextResponse.json({ success: true, count: rows.length });
  } catch (err) {
    return NextResponse.json({ error: 'Telemetry ingestion failed' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();

  // FIX: was using SUPABASE_SERVICE_ROLE_KEY inside a cookie-bound client.
  // Anon key + RLS handles authorization; role check below gates admin access.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  // FIX: was checking 'admin'/'super_admin' (invalid role); now matches real role set
  if (!profile || !ADMIN_ROLES.includes(profile.role)) {
    return NextResponse.json({ error: 'Forbidden administration access' }, { status: 403 });
  }

  const { searchParams } = req.nextUrl;
  const targetUserId = searchParams.get('user_id');
  if (!targetUserId) return NextResponse.json({ error: 'Target identifier missing' }, { status: 400 });

  const { data, error } = await (supabase as any)
    .from('location_history')
    .select('*')
    .eq('user_id', targetUserId)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ history: data });
}