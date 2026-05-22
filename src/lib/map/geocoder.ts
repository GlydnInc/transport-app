import type { GeocodedPlace } from './types';
import { getCachedGeocode, cacheGeocode } from './offline-storage';

const COORD_PATTERNS = [
  /^(-?\\d+\\.?\\d*)[,\\s]+(-?\\d+\\.?\\d*)$/, 
  /^(\\d+\\.?\\d*)[NS][,\\s]+(\\d+\\.?\\d*)[EW]$/i, 
];

function parseCoordinates(input: string): GeocodedPlace | null {
  const trimmed = input.trim();
  const decMatch = trimmed.match(COORD_PATTERNS[0]);
  if (decMatch) {
    const lat = parseFloat(decMatch[1]);
    const lng = parseFloat(decMatch[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return buildCoordResult(lat, lng, `${lat}, ${lng}`);
    }
  }
  return null;
}

function isPostcode(input: string): boolean {
  return /^[A-Z0-9]{2,4}\s?[A-Z0-9]{2,3}$/i.test(input.trim());
}

function buildCoordResult(lat: number, lng: number, name: string): GeocodedPlace {
  return {
    display_name: name,
    lat,
    lng,
    confidence: 1.0,
    source: 'coordinate-parse',
    postcode: null,
    city: null,
    country: null,
    raw: {},
  };
}

async function nominatimSearch(query: string): Promise<GeocodedPlace[]> {
  const cached = await getCachedGeocode(query);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const payload = await res.json();
    const parsed: GeocodedPlace[] = payload.results ?? [];
    if (parsed.length > 0) {
      await cacheGeocode(query, parsed);
    }
    return parsed;
  } catch {
    return [];
  }
}

export async function geocodeQuery(input: string): Promise<GeocodedPlace[]> {
  if (!input || input.trim().length < 2) return [];
  const trimmed = input.trim();

  const coordResult = parseCoordinates(trimmed);
  if (coordResult) return [coordResult];

  if (isPostcode(trimmed)) {
    const postcodeResults = await nominatimSearch(`postcode ${trimmed}`);
    if (postcodeResults.length) return postcodeResults;
  }

  return nominatimSearch(trimmed);
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeocodedPlace | null> {
  const cacheKey = `reverse:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = await getCachedGeocode(cacheKey);
  if (cached && cached.length) return cached[0];

  try {
    const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
    if (!res.ok) return null;
    const payload = await res.json();
    const results = payload.results ?? [];
    if (results.length > 0) {
      await cacheGeocode(cacheKey, [results[0]]);
      return results[0];
    }
    return null;
  } catch {
    return null;
  }
}

export async function batchGeocode(queries: string[]): Promise<Record<string, GeocodedPlace | null>> {
  const results: Record<string, GeocodedPlace | null> = {};
  for (const q of queries) {
    const res = await geocodeQuery(q);
    results[q] = res.length ? res[0] : null;
    await new Promise((r) => setTimeout(r, 1000)); // Rate limit buffer
  }
  return results;
}