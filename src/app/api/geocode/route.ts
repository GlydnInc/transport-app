// src/app/api/geocode/route.ts
import { NextRequest, NextResponse } from 'next/server';

const NOMINATIM = 'https://nominatim.openstreetmap.org';
const HEADERS = {
  'Accept-Language': 'en',
  'User-Agent': 'Glydn/1.0 contact@glydn.live',
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q   = searchParams.get('q');
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  try {
    if (lat && lng) {
      const resp = await fetch(
        `${NOMINATIM}/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
        { headers: HEADERS },
      );
      if (!resp.ok) return NextResponse.json({ error: 'External engine error' }, { status: 502 });
      const data = await resp.json();
      return NextResponse.json({ results: [normalise(data)] });
    }

    if (!q) return NextResponse.json({ error: 'Search query token missing' }, { status: 400 });

    // Bias toward Lagos (Nigeria) with viewbox to prioritise local results
    const resp = await fetch(
      `${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1` +
      `&countrycodes=ng&limit=8&viewbox=2.6,7.1,4.4,5.9&bounded=0`,
      { headers: HEADERS },
    );
    if (!resp.ok) return NextResponse.json({ error: 'External matching failed' }, { status: 502 });
    const data: any[] = await resp.json();
    return NextResponse.json({ results: data.map(normalise) });
  } catch {
    return NextResponse.json({ error: 'Geocode runtime crash' }, { status: 500 });
  }
}

function normalise(r: any) {
  return {
    // page.tsx LocationInput reads .place_name — must match
    place_name:  r.display_name,
    lat:         parseFloat(r.lat),
    lng:         parseFloat(r.lon),
    confidence:  r.importance ? parseFloat(r.importance) : 0.5,
    source:      'nominatim',
    postcode:    r.address?.postcode    ?? null,
    city:        r.address?.city ?? r.address?.town ?? r.address?.village ?? null,
    country:     r.address?.country     ?? null,
  };
}