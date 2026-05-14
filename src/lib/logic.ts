/**
 * logic.ts
 * ETA Engine for Flight-Style Transport System
 *
 * Location: src/lib/logic.ts
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type RouteType = "LINEAR" | "CURVY";
export type TrafficLevel = "FREE" | "MODERATE" | "HEAVY" | "GRIDLOCK";
export type WeatherCondition = "CLEAR" | "RAIN" | "HEAVY_RAIN" | "FOG" | "STORM" | "SNOW";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface BusStop {
  id: string;
  name: string;
  coordinates: Coordinates;
  dwellTimeSeconds: number;
}

export interface StreetPickup {
  address: string;
  coordinates: Coordinates;
  walkMetresToJunction: number;
}

export interface RouteStop {
  type: "BUS_STOP" | "STREET_PICKUP";
  busStop?: BusStop;
  streetPickup?: StreetPickup;
  estimatedArrival?: string;
}

export interface ETARequest {
  routeType: RouteType;
  origin: Coordinates;
  destination: Coordinates;
  stops: RouteStop[];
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
  flightCode: string;
}

// ─────────────────────────────────────────────
// CONSTANTS & MULTIPLIERS
// ─────────────────────────────────────────────

const BASE_SPEED_KMH = 35;

const TRAFFIC_MULTIPLIERS: Record<TrafficLevel, number> = {
  FREE: 1.0,
  MODERATE: 1.25,
  HEAVY: 1.6,
  GRIDLOCK: 2.4,
};

const WEATHER_MULTIPLIERS: Record<WeatherCondition, number> = {
  CLEAR: 1.0,
  RAIN: 1.1,
  HEAVY_RAIN: 1.25,
  FOG: 1.3,
  STORM: 1.5,
  SNOW: 1.7,
};

const WEATHER_CONFIDENCE: Record<WeatherCondition, "HIGH" | "MEDIUM" | "LOW"> = {
  CLEAR: "HIGH",
  RAIN: "HIGH",
  HEAVY_RAIN: "MEDIUM",
  FOG: "MEDIUM",
  STORM: "LOW",
  SNOW: "LOW",
};

const CURVY_PICKUP_OVERHEAD_SECONDS = 90;

// ─────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  if (!a?.lat || !b?.lat || !a?.lng || !b?.lng) return 0;
  const R = 6371; 
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const chord =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
}

function curvyPickupExtraKm(stop: RouteStop): number {
  if (stop.type !== "STREET_PICKUP" || !stop.streetPickup) return 0;
  return (stop.streetPickup.walkMetresToJunction * 2) / 1000;
}

function generateFlightCode(routeType: RouteType): string {
  const prefix = routeType === "LINEAR" ? "LIN" : "CRV";
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TS-${prefix}-${num}`;
}

function segmentMinutes(
  distanceKm: number,
  traffic: TrafficLevel,
  weather: WeatherCondition,
  routeType: RouteType,
  pickupOverheadSeconds: number = 0
): number {
  const rawMinutes = (distanceKm / BASE_SPEED_KMH) * 60;
  const adjusted = rawMinutes * TRAFFIC_MULTIPLIERS[traffic] * WEATHER_MULTIPLIERS[weather];
  const overheadMinutes = pickupOverheadSeconds / 60;
  const curvyPenalty = routeType === "CURVY" ? rawMinutes * 0.08 : 0;
  return adjusted + overheadMinutes + curvyPenalty;
}

// ─────────────────────────────────────────────
// MAIN CALCULATION
// ─────────────────────────────────────────────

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

  if (routeType === "LINEAR") {
    const invalid = stops.find((s) => s.type === "STREET_PICKUP");
    if (invalid) throw new Error("LINEAR routes only allow BUS_STOP waypoints.");
  }

  const waypoints: Coordinates[] = [
    origin,
    ...(stops || []).map((s) =>
      s.type === "BUS_STOP" ? s.busStop!.coordinates : s.streetPickup!.coordinates
    ),
    destination,
  ];

  let totalDistanceKm = 0;
  const segmentDistances: number[] = [];

  for (let i = 0; i < waypoints.length - 1; i++) {
    const base = haversineDistanceKm(waypoints[i], waypoints[i + 1]);
    const stop = stops[i]; 
    const extra = stop ? curvyPickupExtraKm(stop) : 0;
    const segDist = base + extra;
    segmentDistances.push(segDist);
    totalDistanceKm += segDist;
  }

  let cumulativeMinutes = 0;
  const stopETAs: StopETA[] = [];

  for (let i = 0; i < segmentDistances.length; i++) {
    const stop = stops[i];
    let overheadSeconds = 0;

    if (stop) {
      if (stop.type === "BUS_STOP" && stop.busStop) {
        overheadSeconds = stop.busStop.dwellTimeSeconds;
      } else if (stop.type === "STREET_PICKUP") {
        overheadSeconds = CURVY_PICKUP_OVERHEAD_SECONDS;
      }
    }

    const segMins = segmentMinutes(segmentDistances[i], traffic, weather, routeType, overheadSeconds);
    cumulativeMinutes += segMins;

    if (stop) {
      const arrivalDate = new Date(departureTime.getTime() + cumulativeMinutes * 60_000);
      const stopName = stop.type === "BUS_STOP" ? stop.busStop!.name : stop.streetPickup!.address;

      stopETAs.push({
        stopIndex: i,
        stopName,
        estimatedArrivalISO: arrivalDate.toISOString(),
        cumulativeMinutes: Math.round(cumulativeMinutes),
        segmentMinutes: Math.round(segMins),
      });
    }
  }

  const baseDurationMinutes = (totalDistanceKm / BASE_SPEED_KMH) * 60;
  const arrivalDate = new Date(departureTime.getTime() + cumulativeMinutes * 60_000);

  return {
    routeType,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    baseDurationMinutes: Math.round(baseDurationMinutes),
    adjustedDurationMinutes: Math.round(cumulativeMinutes),
    trafficDelayMinutes: Math.round(baseDurationMinutes * (TRAFFIC_MULTIPLIERS[traffic] - 1)),
    weatherDelayMinutes: Math.round(baseDurationMinutes * (WEATHER_MULTIPLIERS[weather] - 1)),
    estimatedArrivalISO: arrivalDate.toISOString(),
    departureISO: departureTime.toISOString(),
    stopETAs,
    confidence: traffic === "GRIDLOCK" ? "LOW" : WEATHER_CONFIDENCE[weather],
    flightCode: generateFlightCode(routeType),
  };
}

export function formatETA(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h === 0 ? `${m}m` : `${h}h ${m}m`;
}

export async function fetchLiveTraffic(): Promise<TrafficLevel> {
  const levels: TrafficLevel[] = ["FREE", "MODERATE", "HEAVY"];
  return levels[Math.floor(Math.random() * levels.length)];
}

export async function fetchWeatherCondition(): Promise<WeatherCondition> {
  return "CLEAR";
}