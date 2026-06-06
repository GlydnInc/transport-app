/**
 * src/app/api/safety/escort/session/route.ts
 * GLYDN MODULE 3 — Escort Session Lifecycle API
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient }        from '@supabase/ssr';
import { cookies }                   from 'next/headers';

function makeSupabase() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          try { toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); }
          catch { /* Route handler read-only context */ }
        },
      },
    }
  );
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabase = makeSupabase();
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const body: {
    tripId?:       string | null;
    mode:          'audio' | 'video' | 'instinct' | string;
    resolvedMode?: 'audio' | 'video';
  } = await req.json();

  const { data, error } = await supabase
    .from('escort_sessions')
    .insert({
      user_id:       user.id,
      trip_id:       body.tripId ?? null,
      status:        'recording',
      mode:          body.mode,
      resolved_mode: body.resolvedMode ?? (body.mode === 'instinct' ? null : body.mode),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ session: data }, { status: 201 });
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const supabase = makeSupabase();
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const body: {
    sessionId: string;
    status:    string;
    endedAt?:  string;
  } = await req.json();

  const { data, error } = await supabase
    .from('escort_sessions')
    .update({
      status:     body.status,
      ended_at:   body.endedAt ?? new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', body.sessionId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ session: data });
}

export async function GET(): Promise<NextResponse> {
  const supabase = makeSupabase();
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const { data, error } = await supabase
    .from('escort_sessions')
    .select(`
      *,
      escort_clips ( id, media_type, duration_seconds, size_bytes, analysis_flags, uploaded_at )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ sessions: data });
}