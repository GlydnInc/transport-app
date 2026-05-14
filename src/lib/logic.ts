/**
 * logic.ts
 * ETA Engine for Flight-Style Transport System
 *
 * Location: src/lib/logic.ts
 *
 * Handles:
 *  - Linear routes  → official bus stops only
 *  - Curvy routes   → street-to-street pickups with a final bus stop destination
 *  - Real-time traffic multipliers
 *  - Weather condition multipliers
 *  - Multi-stop ETA chains
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type RouteType = "LINEAR" | "CURVY";

export type TrafficLevel = "FREE" | "MODERATE" | "HEAVY" | "GRIDLOCK";

export type WeatherCondition =
  | "CLEAR"
  | "RAIN"
  | "HEAVY_RAIN"
  | "FOG"
  | "STORM"
  | "SNOW";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface BusStop {
  id: string;
  name: string;
  coordinates: Coordinates;
  /** Estimated dwell time in seconds (boarding/alighting) */
  dwellTimeSeconds: number;
}

export interface StreetPickup {
  address: string;
  coordinates: Coordinates;
  /** Walking distance in metres to the nearest road junction */
  walkMetresToJunction: number;
}

export interface RouteStop {
  type: "BUS_STOP" | "STREET_PICKUP";
  busStop?: BusStop;
  streetPickup?: StreetPickup;
  /** Arrival time ISO string — populated after ETA calculation */
  estimatedArrival?: string;
}

export interface ETARequest {
  routeType: RouteType;
  origin: Coordinates;
  destination: Coordinates;
  stops: RouteStop[];
  /** Average road speed in km/h before any multipliers */
  baseSpeedKmh?: number;
  traffic: TrafficLevel;
  weather: WeatherCondition;
  departureTime?: Date;
}

export interface StopETA {
  stopIndex: number;
  stopName: string;
  estimatedArrivalISO: string;
  cumulativeMinutes: number;
  segmentMinutes: number;
}

export interface ETAResult {
  routeType: RouteType;
  totalDistanceKm: number;
  baseDurationMinutes: number;
  adjustedDurationMinutes: number;
  trafficDelayMinutes: number;
  weatherDelayMinutes: number;
  estimatedArrivalISO: string;
  departureISO: string;
  stopETAs: StopETA[];
  confidence: "HIGH" | "MEDIUM" | "LOW";
  flightCode: string; /** Unique trip reference e.g. TS-LIN-4827 */
}

// ─────────────────────────────────────────────
// CONSTANTS & MULTIPLIERS
// ─────────────────────────────────────────────

const BASE_SPEED_KMH = 35; // urban default

/**
 * Traffic multipliers — how much longer a journey takes
 * compared to free-flow conditions.
 */
const TRAFFIC_MULTIPLIERS: Record<TrafficLevel, number> = {
  FREE: 1.0,
  MODERATE: 1.25,
  HEAVY: 1.6,
  GRIDLOCK: 2.4,
};

/**
 * Weather multipliers — stacked on top of traffic.
 */
const WEATHER_MULTIPLIERS: Record<WeatherCondition, number> = {
  CLEAR: 1.0,
  RAIN: 1.1,
  HEAVY_RAIN: 1.25,
  FOG: 1.3,
  STORM: 1.5,
  SNOW: 1.7,
};

/**
 * Confidence degrades as conditions worsen.
 */
const WEATHER_CONFIDENCE: Record<WeatherCondition, "HIGH" | "MEDIUM" | "LOW"> =
  {
    CLEAR: "HIGH",
    RAIN: "HIGH",
    HEAVY_RAIN: "MEDIUM",
    FOG: "MEDIUM",
    STORM: "LOW",
    SNOW: "LOW",
  };

/** Extra overhead per curvy pickup: GPS path calculation + driver re-routing */
const CURVY_PICKUP_OVERHEAD_SECONDS = 90;

/** Metres per degree of latitude (approximate) */
const METRES_PER_DEGREE_LAT = 111_320;

// ─────────────────────────────────────────────
// UTILITY: HAVERSINE DISTANCE
// ─────────────────────────────────────────────

/**
 * Returns the great-circle distance in kilometres between two coordinates.
 * Accurate enough for city-level routing without an external map SDK.
 */
export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371; // Earth radius in km
  if (!a?.lat || !b?.lat || !a?.lng || !b?.lng) return 0;
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const chord =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

// ─────────────────────────────────────────────
// UTILITY: CURVY ROUTE OVERHEAD
// ─────────────────────────────────────────────

/**
 * For curvy routes, extra distance is added per street pickup
 * because the driver deviates from the arterial road.
 */
function curvyPickupExtraKm(stop: RouteStop): number {
  if (stop.type !== "STREET_PICKUP" || !stop.streetPickup) return 0;
  // Two traversals: driver detours in + detours back to main road
  return (stop.streetPickup.walkMetresToJunction * 2) / 1000;
}

// ─────────────────────────────────────────────
// UTILITY: GENERATE FLIGHT CODE
// ─────────────────────────────────────────────

function generateFlightCode(routeType: RouteType): string {
  const prefix = routeType === "LINEAR" ? "LIN" : "CRV";
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TS-${prefix}-${num}`;
}

// ─────────────────────────────────────────────
// CORE: CALCULATE SEGMENT DURATION
// ─────────────────────────────────────────────

/**
 * Returns travel time in MINUTES for a single segment.
 * Applies traffic + weather multipliers and route-type overheads.
 */
function segmentMinutes(
  distanceKm: number,
  traffic: TrafficLevel,
  weather: WeatherCondition,
  routeType: RouteType,
  pickupOverheadSeconds: number = 0
): number {
  const speedKmh = BASE_SPEED_KMH;
  const rawMinutes = (distanceKm / speedKmh) * 60;
  const adjusted =
    rawMinutes * TRAFFIC_MULTIPLIERS[traffic] * WEATHER_MULTIPLIERS[weather];
  const overheadMinutes = pickupOverheadSeconds / 60;
  const curvyPenalty =
    routeType === "CURVY" ? rawMinutes * 0.08 : 0; // 8% path-smoothing penalty
  return adjusted + overheadMinutes + curvyPenalty;
}

// ─────────────────────────────────────────────
// MAIN: CALCULATE ETA
// ─────────────────────────────────────────────

/**
 * Primary ETA calculation function.
 *
 * LINEAR mode:
 *   - Only BUS_STOP type stops are valid.
 *   - Each stop contributes dwellTime + travel to next stop.
 *
 * CURVY mode:
 *   - STREET_PICKUP stops add detour distance + 90 s overhead.
 *   - Final stop must be a BUS_STOP (terminal destination).
 */
export function calculateETA(request: ETARequest): ETAResult {
  const {
    routeType,
    origin,
    destination,
    stops,
    traffic,
    weather,
    departureTime = new Date(),
  } = request;

  // ── Validate stops for LINEAR mode ──────────
  if (routeType === "LINEAR") {
    const invalid = stops.find((s) => s.type === "STREET_PICKUP");
    if (invalid) {
      throw new Error(
        "LINEAR routes only allow BUS_STOP waypoints. " +
          "Use CURVY route type for street-to-street pickups."
      );
    }
  }

  // ── Build waypoint chain ─────────────────────
  // Full path: origin → stop[0] → stop[1] → ... → destination
  const waypoints: Coordinates[] = [
    origin,
    ...(stops || []).map((s) => ...
      s.type === "BUS_STOP"
        ? s.busStop!.coordinates
        : s.streetPickup!.coordinates
    ),
    destination,
  ];

  // ── Calculate distances ─────────────────────
  let totalDistanceKm = 0;
  const segmentDistances: number[] = [];

  for (let i = 0; i < waypoints.length - 1; i++) {
    const base = haversineDistanceKm(waypoints[i], waypoints[i + 1]);
    const stop = stops[i]; // stop index matches segment after origin
    const extra = stop ? curvyPickupExtraKm(stop) : 0;
    const segDist = base + extra;
    segmentDistances.push(segDist);
    totalDistanceKm += segDist;
  }

  // ── Calculate durations ─────────────────────
  let cumulativeMinutes = 0;
  const stopETAs: StopETA[] = [];

  for (let i = 0; i < segmentDistances.length; i++) {
    // Overhead for this segment's destination stop
    const stop = stops[i];
    let overheadSeconds = 0;

    if (stop) {
      if (stop.type === "BUS_STOP" && stop.busStop) {
        overheadSeconds = stop.busStop.dwellTimeSeconds;
      } else if (stop.type === "STREET_PICKUP") {
        overheadSeconds = CURVY_PICKUP_OVERHEAD_SECONDS;
      }
    }

    const segMins = segmentMinutes(
      segmentDistances[i],
      traffic,
      weather,
      routeType,
      overheadSeconds
    );

    cumulativeMinutes += segMins;

    // Only record ETAs for intermediate stops (not the final destination segment)
    if (stop) {
      const arrivalDate = new Date(
        departureTime.getTime() + cumulativeMinutes * 60_000
      );
      const stopName =
        stop.type === "BUS_STOP"
          ? stop.busStop!.name
          : stop.streetPickup!.address;

      stopETAs.push({
        stopIndex: i,
        stopName,
        estimatedArrivalISO: arrivalDate.toISOString(),
        cumulativeMinutes: Math.round(cumulativeMinutes),
        segmentMinutes: Math.round(segMins),
      });
    }
  }

  // ── Totals ──────────────────────────────────
  const baseDurationMinutes =
    (totalDistanceKm / BASE_SPEED_KMH) * 60;
  const adjustedDurationMinutes = cumulativeMinutes;

  const trafficDelay =
    baseDurationMinutes * (TRAFFIC_MULTIPLIERS[traffic] - 1);
  const weatherDelay =
    baseDurationMinutes * (WEATHER_MULTIPLIERS[weather] - 1);

  const arrivalDate = new Date(
    departureTime.getTime() + adjustedDurationMinutes * 60_000
  );

  const confidence =
    traffic === "GRIDLOCK" ? "LOW" : WEATHER_CONFIDENCE[weather];

  return {
    routeType,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    baseDurationMinutes: Math.round(baseDurationMinutes),
    adjustedDurationMinutes: Math.round(adjustedDurationMinutes),
    trafficDelayMinutes: Math.round(trafficDelay),
    weatherDelayMinutes: Math.round(weatherDelay),
    estimatedArrivalISO: arrivalDate.toISOString(),
    departureISO: departureTime.toISOString(),
    stopETAs,
    confidence,
    flightCode: generateFlightCode(routeType),
  };
}

// ─────────────────────────────────────────────
// UTILITY: FORMAT ETA FOR DISPLAY
// ─────────────────────────────────────────────

export function formatETA(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

// ─────────────────────────────────────────────
// UTILITY: LIVE TRAFFIC SIMULATION
// (Replace with a real API call e.g. Google Maps or HERE Maps)
// ─────────────────────────────────────────────

/**
 * Simulates fetching live traffic data.
 * In production: call an external traffic API here.
 */
export async function fetchLiveTraffic(
  _origin: Coordinates,
  _destination: Coordinates
): Promise<TrafficLevel> {
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 200));
  const levels: TrafficLevel[] = ["FREE", "MODERATE", "HEAVY", "GRIDLOCK"];
  const hour = new Date().getHours();
  // Peak hours: 7–9, 17–19
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    return Math.random() > 0.4 ? "HEAVY" : "MODERATE";
  }
  return levels[Math.floor(Math.random() * 2)]; // FREE or MODERATE off-peak
}

/**
 * Simulates fetching weather conditions.
 * In production: call OpenWeatherMap or AWS Weather API.
 */
export async function fetchWeatherCondition(
  _coordinates: Coordinates
): Promise<WeatherCondition> {
  await new Promise((r) => setTimeout(r, 150));
  const conditions: WeatherCondition[] = [
    "CLEAR",
    "CLEAR",
    "CLEAR",
    "RAIN",
    "HEAVY_RAIN",
    "FOG",
  ];
  return conditions[Math.floor(Math.random() * conditions.length)];
}