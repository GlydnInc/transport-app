// src/lib/map/mapUtils.js

/**
 * Transforms coordinate arrays into formatted bounding structures for MapLibre view tracking.
 * @param {Array<[number, number]>} coordinates - Array of [lng, lat] entries.
 * @returns {Array<[number, number]>} Balanced bounding limits.
 */
export function calculateExtents(coordinates) {
  if (!coordinates || coordinates.length === 0) {
    return [[3.3792, 6.5244], [3.3792, 6.5244]];
  }
  
  let minLng = coordinates[0][0];
  let maxLng = coordinates[0][0];
  let minLat = coordinates[0][1];
  let maxLat = coordinates[0][1];

  for (let i = 1; i < coordinates.length; i++) {
    const current = coordinates[i];
    if (current[0] < minLng) minLng = current[0];
    if (current[0] > maxLng) maxLng = current[0];
    if (current[0] < minLat) minLat = current[0];
    if (current[0] > maxLat) maxLat = current[0];
  }

  return [[minLng, minLat], [maxLng, maxLat]];
}

/**
 * Formats speed measurements strictly from meters per second to kilometers per hour.
 * @param {number} mps - Meters per second entry.
 * @returns {number} Real-world velocity scalar.
 */
export function convertMetersPerSecondToKmh(mps) {
  if (!mps || mps < 0) return 0;
  return mps * 3.6;
}