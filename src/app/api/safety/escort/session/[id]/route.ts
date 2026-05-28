/**
 * src/app/api/safety/escort/session/[id]/route.ts
 * GLYDN MODULE 3 & 4 — Dynamic Session Endpoint Controller
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient }              from '@supabase/supabase-js';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  const sessionId = params.id;
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session identification identifier' }, { status: 400 });
  }

  // == HIGHLIGHTED UPDATE: Replaced Cookie Route Client with Header-Based Bearer Auth ==
  // This ensures background sync service workers can authenticate without browser cookie access
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing token signature' }, { status: 401 });
  }

  const accessToken = authHeader.substring(7);
  const { data: { user }, error: authErr } = await supabase.auth.getUser(accessToken);
  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized transaction context boundary' }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed request structure' }, { status: 400 });
  }

  if (!body.status) {
    return NextResponse.json({ error: 'Missing required state status update value' }, { status: 422 });
  }

  // Update transaction target mapping explicitly bounded by the active token session identity scope
  const { data, error } = await supabase
    .from('escort_sessions')
    .update({
      status:     body.status,
      ended_at:   body.status === 'resolved' || body.status === 'expired' ? (body.endedAt ?? new Date().toISOString()) : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ session: data }, { status: 200 });
}