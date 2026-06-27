// src/app/api/locations/search/route.ts
// A10 — GET ?q= → fuzzy-matched glydn_locations for autocomplete

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const supabase = createClient();

  const { data, error } = await (supabase as any)
    .from('glydn_locations')
    .select('id, name, short_name, location_type, state_code, lga_name, latitude, longitude')
    .eq('is_active', true)
    .textSearch('search_vector', q, { type: 'websearch', config: 'english' })
    .order('location_type', { ascending: true })
    .limit(10);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ results: data ?? [] });
}