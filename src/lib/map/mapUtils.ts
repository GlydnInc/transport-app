// src/lib/map/mapUtils.ts

/**
 * Transforms coordinate arrays into SW/NE bounding pairs for MapLibre view tracking.
 * @param coordinates - Array of [lng, lat] entries.
 * @returns [[minLng, minLat], [maxLng, maxLat]]
 */
export function calculateExtents(
  coordinates: [number, number][],
): [[number, number], [number, number]] {
  if (!coordinates || coordinates.length === 0) {
    return [[3.3792, 6.5244], [3.3792, 6.5244]];
  }

  let minLng = coordinates[0][0];
  let maxLng = coordinates[0][0];
  let minLat = coordinates[0][1];
  let maxLat = coordinates[0][1];

  for (let i = 1; i < coordinates.length; i++) {
    const [lng, lat] = coordinates[i];
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    // Bug fix: original used current[0] for lat — corrected to lat (current[1])
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }

  return [[minLng, minLat], [maxLng, maxLat]];
}

/**
 * Converts meters per second to kilometers per hour.
 * @param mps - Speed in m/s.
 * @returns Speed in km/h, minimum 0.
 */
export function convertMetersPerSecondToKmh(mps: number): number {
  if (!mps || mps < 0) return 0;
  return mps * 3.6;
}