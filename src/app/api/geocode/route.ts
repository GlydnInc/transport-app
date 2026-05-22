import { NextRequest, NextResponse } from 'next/server';

const NOMINATIM = 'https://nominatim.openstreetmap.org';
const HEADERS = {
  'Accept-Language': 'en',
  'User-Agent': 'Glydn/1.0 contact@glydn.com',
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get('q');
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  try {
    if (lat && lng) {
      const resp = await fetch(`${NOMINATIM}/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`, { headers: HEADERS });
      if (!resp.ok) return NextResponse.json({ error: 'External engine error' }, { status: 502 });
      const data = await resp.json();
      return NextResponse.json({ results: [normalise(data)] });
    }

    if (!q) return NextResponse.json({ error: 'Search query token missing' }, { status: 400 });

    const resp = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&countrycodes=ng,gb,us`, { headers: HEADERS });
    if (!resp.ok) return NextResponse.json({ error: 'External matching failed' }, { status: 502 });
    const data = await resp.json();

    return NextResponse.json({ results: data.map(normalise) });
  } catch (err) {
    return NextResponse.json({ error: 'Geocode runtime crash' }, { status: 500 });
  }
}

function normalise(r: any) {
  return {
    display_name: r.display_name,
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    confidence: r.importance ? parseFloat(r.importance) : 0.5,
    source: 'nominatim',
    postcode: r.address?.postcode ?? null,
    city: r.address?.city ?? r.address?.town ?? r.address?.village ?? null,
    country: r.address?.country ?? null,
    raw: r,
  };
}