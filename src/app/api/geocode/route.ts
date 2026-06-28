// src/app/api/geocode/route.ts
import { NextRequest, NextResponse } from 'next/server';

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? '';
const MAPTILER_GEOCODING = 'https://api.maptiler.com/geocoding';

interface LocalPlace {
  name: string;
  lat: number;
  lng: number;
  type: string;
}

// Curated Lagos Nigeria dataset — Overpass export, suburbs/towns/cities/quarters/
// neighbourhoods + named bus stations + ferry terminals. Benin Republic border
// villages and duplicate GNS hamlet records excluded.
const LOCAL_PLACES: LocalPlace[] = [
  { name: "Lagos", lat: 6.4550575, lng: 3.3941795, type: "city" },
  { name: "Ikeja", lat: 6.5974727, lng: 3.3432815, type: "city" },
  { name: "Ikorodu", lat: 6.6191233, lng: 3.5041271, type: "city" },
  { name: "Badagry", lat: 6.4167339, lng: 2.8846128, type: "city" },
  { name: "Victoria Island", lat: 6.4300279, lng: 3.4259904, type: "suburb" },
  { name: "Ikoyi", lat: 6.4523431, lng: 3.4280523, type: "town" },
  { name: "Eko Atlantic", lat: 6.4130527, lng: 3.4180455, type: "suburb" },
  { name: "Lekki Phase I", lat: 6.4413987, lng: 3.4704698, type: "suburb" },
  { name: "Lekki Phase II", lat: 6.4538491, lng: 3.5781822, type: "suburb" },
  { name: "Victoria Garden City", lat: 6.4644559, lng: 3.5524253, type: "neighbourhood" },
  { name: "Ajah", lat: 6.4694716, lng: 3.5623861, type: "suburb" },
  { name: "Okun-Ajah", lat: 6.4270724, lng: 3.5926861, type: "suburb" },
  { name: "Badore", lat: 6.5099252, lng: 3.6159537, type: "suburb" },
  { name: "Langbasa", lat: 6.5072516, lng: 3.5804701, type: "suburb" },
  { name: "Sangotedo", lat: 6.471022, lng: 3.635581, type: "suburb" },
  { name: "Ogombo", lat: 6.4503484, lng: 3.6137358, type: "suburb" },
  { name: "Lakowe", lat: 6.467313, lng: 3.7318468, type: "suburb" },
  { name: "Awoyaya", lat: 6.4697148, lng: 3.7045571, type: "suburb" },
  { name: "Eleko", lat: 6.4409234, lng: 3.8543393, type: "suburb" },
  { name: "Ibeju-Lekki", lat: 6.4706069, lng: 3.8082323, type: "suburb" },
  { name: "Ikota", lat: 6.4473305, lng: 3.5495785, type: "suburb" },
  { name: "Jakande", lat: 6.4344194, lng: 3.5080182, type: "suburb" },
  { name: "Maroko", lat: 6.4288783, lng: 3.4551385, type: "suburb" },
  { name: "Oniru", lat: 6.4363867, lng: 3.4182258, type: "suburb" },
  { name: "Maryland", lat: 6.5731894, lng: 3.3699482, type: "suburb" },
  { name: "Ilupeju", lat: 6.5550545, lng: 3.3592829, type: "suburb" },
  { name: "Gbagada", lat: 6.558073, lng: 3.3836208, type: "suburb" },
  { name: "Bariga", lat: 6.535, lng: 3.394722, type: "suburb" },
  { name: "Akoka", lat: 6.5268308, lng: 3.3867915, type: "suburb" },
  { name: "Somolu", lat: 6.5392228, lng: 3.3789578, type: "suburb" },
  { name: "Ebute-Metta", lat: 6.4862553, lng: 3.3856122, type: "suburb" },
  { name: "Iddo", lat: 6.4701718, lng: 3.3811132, type: "suburb" },
  { name: "Yaba", lat: 6.5095116, lng: 3.383897, type: "suburb" },
  { name: "Surulere", lat: 6.5024582, lng: 3.3590279, type: "suburb" },
  { name: "Ijora", lat: 6.4667006, lng: 3.3678244, type: "suburb" },
  { name: "Apapa", lat: 6.4469046, lng: 3.362237, type: "suburb" },
  { name: "Ajegunle", lat: 6.4481563, lng: 3.3335102, type: "suburb" },
  { name: "Kirikiri", lat: 6.4425757, lng: 3.3113695, type: "suburb" },
  { name: "Tarkwa", lat: 6.4022662, lng: 3.3938323, type: "suburb" },
  { name: "Mushin", lat: 6.5275837, lng: 3.3508701, type: "suburb" },
  { name: "Ijesha", lat: 6.5003659, lng: 3.3279727, type: "suburb" },
  { name: "Isolo", lat: 6.5285086, lng: 3.3187801, type: "suburb" },
  { name: "Ajao Estate", lat: 6.5457713, lng: 3.3234792, type: "neighbourhood" },
  { name: "Mafoluku", lat: 6.557441, lng: 3.3289611, type: "neighbourhood" },
  { name: "Oshodi", lat: 6.5565591, lng: 3.3512795, type: "suburb" },
  { name: "Ago Palace", lat: 6.5030378, lng: 3.3059629, type: "suburb" },
  { name: "Cele", lat: 6.5074022, lng: 3.3217586, type: "suburb" },
  { name: "Festac", lat: 6.4682727, lng: 3.2839374, type: "suburb" },
  { name: "Satellite Town", lat: 6.4497407, lng: 3.2558405, type: "town" },
  { name: "Okokomaiko", lat: 6.4748063, lng: 3.1905347, type: "neighbourhood" },
  { name: "Agege", lat: 6.6229165, lng: 3.3203386, type: "suburb" },
  { name: "Abule Egba", lat: 6.6478943, lng: 3.3046224, type: "suburb" },
  { name: "Alimosho", lat: 6.6113371, lng: 3.2952634, type: "suburb" },
  { name: "Idimu", lat: 6.5752564, lng: 3.2839038, type: "suburb" },
  { name: "Ikotun", lat: 6.5493778, lng: 3.2679981, type: "town" },
  { name: "Ogba", lat: 6.632608, lng: 3.3407753, type: "suburb" },
  { name: "Oregun", lat: 6.6010014, lng: 3.3644638, type: "suburb" },
  { name: "Magodo", lat: 6.6180809, lng: 3.3777821, type: "suburb" },
  { name: "Shangisha", lat: 6.6084232, lng: 3.3821361, type: "village" },
  { name: "Omole", lat: 6.6417812, lng: 3.3605076, type: "suburb" },
  { name: "Onigbongbo", lat: 6.5704386, lng: 3.3641428, type: "village" },
  { name: "Ogudu", lat: 6.5750008, lng: 3.3905268, type: "suburb" },
  { name: "Agiliti", lat: 6.6173622, lng: 3.3975281, type: "neighbourhood" },
  { name: "Owode Onirin", lat: 6.6085499, lng: 3.4148861, type: "neighbourhood" },
  { name: "Makoko", lat: 6.4958525, lng: 3.3923367, type: "suburb" },
  { name: "Oshosun", lat: 6.5909586, lng: 3.3762021, type: "suburb" },
  { name: "Orisigun", lat: 6.6008263, lng: 3.3912012, type: "suburb" },
  { name: "Aguda", lat: 6.634641, lng: 3.3540057, type: "suburb" },
  { name: "Olowoira", lat: 6.6299076, lng: 3.3724894, type: "suburb" },
  { name: "Ikate", lat: 6.4292788, lng: 3.4885399, type: "suburb" },
  { name: "Tinubu", lat: 6.5172639, lng: 3.3666241, type: "suburb" },
  { name: "Idumota", lat: 6.4629402, lng: 3.3866909, type: "bus_stop" },
  { name: "Imota", lat: 6.6636185, lng: 3.6694485, type: "village" },
  { name: "Igbogbo", lat: 6.5913074, lng: 3.5171269, type: "village" },
  { name: "Ijede", lat: 6.5655788, lng: 3.5918641, type: "village" },
  { name: "Agbowa", lat: 6.6432885, lng: 3.712314, type: "village" },
  { name: "Itoikin", lat: 6.6563234, lng: 3.7948733, type: "village" },
  { name: "Ojo", lat: 6.4643342, lng: 3.1902415, type: "suburb" },
  { name: "Iworo Ajido", lat: 6.4136127, lng: 3.007838, type: "village" },
  { name: "Ogba Bus Park", lat: 6.6325013, lng: 3.3417422, type: "bus_station" },
  { name: "Ikotun Terminal", lat: 6.548011, lng: 3.2677866, type: "bus_station" },
  { name: "Ikotun Bus Station", lat: 6.5493778, lng: 3.2679981, type: "bus_station" },
  { name: "Obalende Motor Park", lat: 6.4496353, lng: 3.4073759, type: "bus_station" },
  { name: "Igbogbo Bus Terminus", lat: 6.5891618, lng: 3.5185824, type: "bus_station" },
  { name: "Liberty Bus-Stop", lat: 6.6129532, lng: 3.2664893, type: "bus_station" },
  { name: "Mile 12 Bus Stop", lat: 6.6057316, lng: 3.3998072, type: "bus_stop" },
  { name: "Ikeja City Mall", lat: 6.6154055, lng: 3.3572665, type: "bus_stop" },
  { name: "BRT Ketu", lat: 6.5983761, lng: 3.3864292, type: "bus_stop" },
  { name: "BRT Palmgrove", lat: 6.5417787, lng: 3.3674144, type: "bus_stop" },
  { name: "BRT Obanikoro", lat: 6.5465534, lng: 3.367578, type: "bus_stop" },
  { name: "BRT Barracks", lat: 6.5059942, lng: 3.3645844, type: "bus_stop" },
  { name: "Fadeyi Bus Stop", lat: 6.5249219, lng: 3.3676887, type: "bus_stop" },
  { name: "Anthony Bus Stop", lat: 6.5589729, lng: 3.3669627, type: "bus_stop" },
  { name: "Marina/CMS Ferry Terminal", lat: 6.449149, lng: 3.3898032, type: "ferry_terminal" },
  { name: "Ebute Ero", lat: 6.4627403, lng: 3.3824785, type: "ferry_terminal" },
  { name: "Mile 2/NIWA", lat: 6.4590664, lng: 3.3077366, type: "ferry_terminal" },
  { name: "Ikorodu Terminal", lat: 6.6017283, lng: 3.4861459, type: "ferry_terminal" },
  { name: "Ijede Ferry Terminal", lat: 6.5596115, lng: 3.6004257, type: "ferry_terminal" },
  { name: "Baiyeku Ferry Terminal", lat: 6.5360487, lng: 3.5529637, type: "ferry_terminal" },
  { name: "Five Cowries/Falomo", lat: 6.4420945, lng: 3.4271794, type: "ferry_terminal" },
  { name: "Law School (VI)", lat: 6.4395559, lng: 3.4253303, type: "ferry_terminal" },
  { name: "Tarkwa Bay", lat: 6.4010617, lng: 3.3966119, type: "ferry_terminal" },
  { name: "Tin Can Island", lat: 6.4334868, lng: 3.3350936, type: "ferry_terminal" },
  { name: "Apapa Liverpool Jetty", lat: 6.4390651, lng: 3.3591741, type: "ferry_terminal" },
  { name: "Oworonsoki Jetty", lat: 6.5479311, lng: 3.4072016, type: "ferry_terminal" },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function localToResult(p: LocalPlace) {
  return {
    place_name: p.name,
    lat: p.lat,
    lng: p.lng,
    confidence: 0.9,
    source: "local",
    postcode: null,
    city: p.name,
    country: "Nigeria",
  };
}

function maptilerToResult(f: any) {
  const [lng, lat] = f.center ?? [null, null];
  const ctx = f.context ?? [];
  return {
    place_name: f.place_name ?? f.text ?? "",
    lat,
    lng,
    confidence: typeof f.relevance === "number" ? f.relevance : 0.5,
    source: "maptiler",
    postcode: ctx.find((c: any) => c.id?.startsWith("postal_code"))?.text ?? null,
    city: ctx.find((c: any) => c.id?.startsWith("place") || c.id?.startsWith("municipality"))?.text ?? null,
    country: ctx.find((c: any) => c.id?.startsWith("country"))?.text ?? null,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q");
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  try {
    // Reverse geocode — local nearest-match first, MapTiler fallback
    if (lat && lng) {
      const latNum = parseFloat(lat);
      const lngNum = parseFloat(lng);

      let nearest: LocalPlace | null = null;
      let nearestDist = Infinity;
      for (const p of LOCAL_PLACES) {
        const d = haversineKm(latNum, lngNum, p.lat, p.lng);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = p;
        }
      }

      if (nearest && nearestDist <= 5) {
        return NextResponse.json({ results: [localToResult(nearest)] });
      }

      const resp = await fetch(
        `${MAPTILER_GEOCODING}/${lng},${lat}.json?key=${MAPTILER_KEY}&language=en`
      );
      if (!resp.ok) return NextResponse.json({ error: "External engine error" }, { status: 502 });
      const data = await resp.json();
      return NextResponse.json({ results: (data.features ?? []).map(maptilerToResult) });
    }

    if (!q) return NextResponse.json({ error: "Search query token missing" }, { status: 400 });

    // Forward geocode — local substring match first
    const qLower = q.toLowerCase();
    const localMatches = LOCAL_PLACES
      .filter(p => p.name.toLowerCase().includes(qLower))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(qLower) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(qLower) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 10);

    if (localMatches.length > 0) {
      return NextResponse.json({ results: localMatches.map(localToResult) });
    }

    // MapTiler fallback — biased to Lagos proximity, Nigeria-scoped
    const LAGOS_LNG = 3.3792;
    const LAGOS_LAT = 6.5244;
    const resp = await fetch(
      `${MAPTILER_GEOCODING}/${encodeURIComponent(q)}.json` +
      `?key=${MAPTILER_KEY}&language=en&country=ng&limit=10` +
      `&proximity=${LAGOS_LNG},${LAGOS_LAT}`
    );
    if (!resp.ok) return NextResponse.json({ error: "External matching failed" }, { status: 502 });
    const data = await resp.json();
    return NextResponse.json({ results: (data.features ?? []).map(maptilerToResult) });
  } catch {
    return NextResponse.json({ error: "Geocode runtime crash" }, { status: 500 });
  }
}