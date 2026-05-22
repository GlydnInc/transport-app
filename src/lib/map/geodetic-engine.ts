interface Coordinate {
  latitude: number;
  longitude: number;
}

/**
 * Computes high-precision ellipsoidal distance between two coordinates using Vincenty's Inverse Formula.
 * Falls back safely to Haversine formula if the iterative calculation fails to converge.
 */
export function vincentyInverse(p1: Coordinate, p2: Coordinate): { distanceM: number } {
  const a = 6378137;           // WGS-84 semi-major axis
  const b = 6356752.314245;    // WGS-84 semi-minor axis
  const f = 1 / 298.257223563; // WGS-84 flattening

  const L = (p2.longitude - p1.longitude) * Math.PI / 180;
  const U1 = Math.atan((1 - f) * Math.tan(p1.latitude * Math.PI / 180));
  const U2 = Math.atan((1 - f) * Math.tan(p2.latitude * Math.PI / 180));

  const sinU1 = Math.sin(U1), cosU1 = Math.cos(U1);
  const sinU2 = Math.sin(U2), cosU2 = Math.cos(U2);

  let lambda = L;
  let lambdaP = 0;
  let iterLimit = 100;
  let sinSigma = 0, cosSigma = 0, sigma = 0, sinAlpha = 0, cosSqAlpha = 0, cos2SigmaM = 0;

  do {
    const sinLambda = Math.sin(lambda), cosLambda = Math.cos(lambda);
    sinSigma = Math.sqrt(
      (cosU2 * sinLambda) * (cosU2 * sinLambda) +
      (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda) * (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda)
    );
    
    if (sinSigma === 0) return { distanceM: 0 }; // Coincident points

    cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
    sigma = Math.atan2(sinSigma, cosSigma);
    sinAlpha = cosU1 * cosU2 * sinLambda / sinSigma;
    cosSqAlpha = 1 - sinAlpha * sinAlpha;
    cos2SigmaM = cosSigma - 2 * sinU1 * sinU2 / cosSqAlpha;
    
    if (isNaN(cos2SigmaM)) cos2SigmaM = 0; // Equatorial line fallback
    
    const C = f / 16 * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
    lambdaP = lambda;
    lambda = L + (1 - C) * f * sinAlpha * (
      sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM))
    );
  } while (Math.abs(lambda - lambdaP) > 1e-12 && --iterLimit > 0);

  // If calculation fails to converge, fall back gracefully to a spherical Haversine model
  if (iterLimit === 0) {
    const R = 6371e3; // Earth's mean radius in meters
    const dLat = (p2.latitude - p1.latitude) * Math.PI / 180;
    const dLon = (p2.longitude - p1.longitude) * Math.PI / 180;
    const aH = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
               Math.cos(p1.latitude * Math.PI / 180) * Math.cos(p2.latitude * Math.PI / 180) *
               Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const cH = 2 * Math.atan2(Math.sqrt(aH), Math.sqrt(1 - aH));
    return { distanceM: R * cH };
  }

  const uSq = cosSqAlpha * (a * a - b * b) / (b * b);
  const A = 1 + uSq / 16384 * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B = uSq / 1024 * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
  const deltaSigma = B * sinSigma * (cos2SigmaM + B / 4 * (
    cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
    B / 6 * cos2SigmaM * (-3 + 4 * sinSigma * sinSigma) * (-3 + 4 * cos2SigmaM * cos2SigmaM)
  ));

  const distanceM = b * A * (sigma - deltaSigma);
  return { distanceM };
}
