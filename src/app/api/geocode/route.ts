import { NextRequest, NextResponse } from 'next/server';

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? '';
const MAPTILER_GEOCODING = 'https://api.maptiler.com/geocoding';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q   = searchParams.get('q');
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  try {
    // Reverse geocode — current-location lookup
    if (lat && lng) {
      const resp = await fetch(
        `${MAPTILER_GEOCODING}/${lng},${lat}.json?key=${MAPTILER_KEY}&language=en`
      );
      if (!resp.ok) return NextResponse.json({ error: 'External engine error' }, { status: 502 });
      const data = await resp.json();
      return NextResponse.json({ results: (data.features ?? []).map(normalise) });
    }

    if (!q) return NextResponse.json({ error: 'Search query token missing' }, { status: 400 });

    // Forward geocode — address/place search, biased to Nigeria, no hard bound
    // (proximity bias keeps results near Lagos without excluding the rest of the country)
    const LAGOS_LNG = 3.3792;
    const LAGOS_LAT = 6.5244;
    const resp = await fetch(
      `${MAPTILER_GEOCODING}/${encodeURIComponent(q)}.json` +
      `?key=${MAPTILER_KEY}&language=en&country=ng&limit=10` +
      `&proximity=${LAGOS_LNG},${LAGOS_LAT}`
    );
    if (!resp.ok) return NextResponse.json({ error: 'External matching failed' }, { status: 502 });
    const data = await resp.json();
    return NextResponse.json({ results: (data.features ?? []).map(normalise) });
  } catch {
    return NextResponse.json({ error: 'Geocode runtime crash' }, { status: 500 });
  }
}

function normalise(f: any) {
  const [lng, lat] = f.center ?? [null, null];
  const ctx = f.context ?? [];
  return {
    // page.tsx LocationInput reads .place_name — must match (unchanged contract)
    place_name: f.place_name ?? f.text ?? '',
    lat,
    lng,
    confidence: typeof f.relevance === 'number' ? f.relevance : 0.5,
    source: 'maptiler',
    postcode: ctx.find((c: any) => c.id?.startsWith('postal_code'))?.text ?? null,
    city: ctx.find((c: any) => c.id?.startsWith('place') || c.id?.startsWith('municipality'))?.text ?? null,
    country: ctx.find((c: any) => c.id?.startsWith('country'))?.text ?? null,
  };
}