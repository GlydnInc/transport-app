// src/server/services/geoRoutingService.ts
"use server";

export interface LocationResult {
  id: string;
  displayName: string;
  latitude: number;
  longitude: number;
}

export interface RouteResult {
  distanceMeters: number;
  durationSeconds: number;
  path: [number, number][]; // [lng, lat] tuples for MapLibre GeoJSON
  koboDurationSurchargeRate: number; // ₦25/min off-peak, ₦27.5/min peak in kobo
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const OSRM_BASE = "https://router.project-osrm.org";

// Lagos bounding box bias for Nominatim results
const LAGOS_VIEWBOX = "2.6696,6.3553,4.3547,6.9970";

export async function lookupLocations(query: string): Promise<LocationResult[]> {
  if (!query || query.trim().length < 3) return [];

  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "8",
    viewbox: LAGOS_VIEWBOX,
    bounded: "0", // allow results outside bbox if nothing found within
    dedupe: "1",
    "accept-language": "en",
  });

  const res = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    headers: {
      "User-Agent": "GLYDN-Transport-App/1.0 (glydn.live)",
      "Accept": "application/json",
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) throw new Error(`Nominatim error: ${res.status}`);

  const data: Array<{
    place_id: number;
    osm_id: number;
    display_name: string;
    lat: string;
    lon: string;
    type: string;
    importance: number;
  }> = await res.json();

  return data.map((item) => ({
    id: `${item.osm_id}-${item.place_id}`,
    displayName: item.display_name,
    latitude: parseFloat(item.lat),
    longitude: parseFloat(item.lon),
  }));
}

export async function calculateRoute(
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number },
  isPeakHour: boolean = false
): Promise<RouteResult> {
  // OSRM expects lng,lat ordering
  const coords = `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`;

  const params = new URLSearchParams({
    overview: "full",
    geometries: "geojson",
    steps: "false",
    annotations: "false",
  });

  const res = await fetch(
    `${OSRM_BASE}/route/v1/driving/${coords}?${params.toString()}`,
    {
      headers: { "Accept": "application/json" },
      next: { revalidate: 0 }, // always fresh for routing
    }
  );

  if (!res.ok) throw new Error(`OSRM error: ${res.status}`);

  const data: {
    code: string;
    routes: Array<{
      distance: number;
      duration: number;
      geometry: {
        coordinates: [number, number][];
        type: string;
      };
    }>;
  } = await res.json();

  if (data.code !== "Ok" || !data.routes.length) {
    throw new Error("No route found between the specified locations.");
  }

  const route = data.routes[0];

  // Kobo pricing: ₦25/min off-peak = 2500 kobo, ₦27.5/min peak = 2750 kobo
  // Applied after 5-minute stationary threshold (see pricing engine docs)
  const koboDurationSurchargeRate = isPeakHour ? 2750 : 2500;

  return {
    distanceMeters: Math.round(route.distance),
    durationSeconds: Math.round(route.duration),
    path: route.geometry.coordinates as [number, number][],
    koboDurationSurchargeRate,
  };
}
