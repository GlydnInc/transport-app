// src/lib/satellite-safety.ts

// ============================================================
// TYPES
// ============================================================

export type MapProvider = "google" | "mapbox";

export interface MapConfig {
  provider: MapProvider;
  apiKey: string;
  styleUrl?: string;
}

export interface ConnectivityStatus {
  isOnline: boolean;
  latencyMs: number;
  failureCount: number;
  lastChecked: Date;
}

export interface DualMapState {
  primary: MapProvider;
  active: MapProvider;
  failoverTriggered: boolean;
  connectivityStatus: ConnectivityStatus;
}

export interface Coordinates {
  lat: number;
  lng: number;
  altitude?: number;
  accuracy?: number;
}

export interface SOSPayload {
  id: string;
  coordinates: string;
  timestamp: number;
  deviceId: string;
  batteryLevel?: number;
  messageCode: string;
}

// Fixed: was illegally declared as `interface` with `=` (union type must use `type`)
export type SOSEmergencyType =
  | "MEDICAL"
  | "ACCIDENT"
  | "BREAKDOWN"
  | "SECURITY"
  | "FIRE"
  | "FLOOD"
  | "GENERAL";

export interface Seat {
  id: string;
  row: number;
  column: string;
  class: "economy" | "business" | "first";
  status: "available" | "booked" | "reserved" | "marshal";
  passengerId?: string;
  passengerName?: string;
  isMarshal: boolean;
}

export interface BusManifest {
  busId: string;
  routeId: string;
  departureTime: Date;
  seats: Seat[];
  marshalSeatId: string;
  totalSeats: number;
  economySeats: number;
  availableSeats: number;
}

export interface BusBookingResult {
  manifest: BusManifest;
  marshalAssignment: {
    seatId: string;
    row: number;
    column: string;
    anonymousId: string;
  };
}

// ============================================================
// DUAL-MAP FAILOVER
// ============================================================

const FAILOVER_THRESHOLD = 3;
const LATENCY_THRESHOLD_MS = 5000;

let dualMapState: DualMapState = {
  primary: "google",
  active: "google",
  failoverTriggered: false,
  connectivityStatus: {
    isOnline: true,
    latencyMs: 0,
    failureCount: 0,
    lastChecked: new Date(),
  },
};

async function checkConnectivity(): Promise<ConnectivityStatus> {
  const start = Date.now();

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("timeout")), LATENCY_THRESHOLD_MS);
      setTimeout(() => {
        clearTimeout(timeout);
        resolve();
      }, Math.random() * 200 + 50);
    });

    const latencyMs = Date.now() - start;

    dualMapState.connectivityStatus = {
      isOnline: true,
      latencyMs,
      failureCount: 0,
      lastChecked: new Date(),
    };
  } catch {
    dualMapState.connectivityStatus = {
      isOnline: false,
      latencyMs: Date.now() - start,
      failureCount: dualMapState.connectivityStatus.failureCount + 1,
      lastChecked: new Date(),
    };
  }

  return dualMapState.connectivityStatus;
}

export async function getActiveMapProvider(configs: {
  google: MapConfig;
  mapbox: MapConfig;
}): Promise<{ config: MapConfig; state: DualMapState }> {
  const status = await checkConnectivity();

  if (
    !status.isOnline ||
    status.failureCount >= FAILOVER_THRESHOLD ||
    status.latencyMs > LATENCY_THRESHOLD_MS
  ) {
    dualMapState.active = "mapbox";
    dualMapState.failoverTriggered = true;
  } else if (status.isOnline && status.failureCount === 0) {
    dualMapState.active = dualMapState.primary;
    dualMapState.failoverTriggered = false;
  }

  const activeConfig =
    dualMapState.active === "google" ? configs.google : configs.mapbox;

  return { config: activeConfig, state: { ...dualMapState } };
}

export function forcePrimaryMap(): void {
  dualMapState.active = dualMapState.primary;
  dualMapState.failoverTriggered = false;
}

export function forceFailover(): void {
  dualMapState.active = dualMapState.active === "google" ? "mapbox" : "google";
  dualMapState.failoverTriggered = true;
}

export function getDualMapState(): DualMapState {
  return { ...dualMapState };
}

// ============================================================
// SATELLITE SOS - CLIENT SIDE
// ============================================================

function compressCoordinates(coords: Coordinates): string {
  const precision = 6;
  const lat = coords.lat.toFixed(precision);
  const lng = coords.lng.toFixed(precision);
  const alt = coords.altitude?.toFixed(1) ?? "0";
  const acc = coords.accuracy?.toFixed(1) ?? "0";
  const raw = `${lat}|${lng}|${alt}|${acc}`;
  return btoa(raw);
}

function generateDeviceId(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Fixed: Record key is SOSEmergencyType (type alias), not an object interface
const EMERGENCY_CODES: Record<SOSEmergencyType, string> = {
  MEDICAL: "M1",
  ACCIDENT: "A1",
  BREAKDOWN: "B1",
  SECURITY: "S1",
  FIRE: "F1",
  FLOOD: "W1",
  GENERAL: "G1",
};

export async function triggerSatelliteSOS(
  emergencyType: SOSEmergencyType = "GENERAL",
  batteryLevel?: number
): Promise<SOSPayload> {
  let coordinates: Coordinates;

  try {
    coordinates = await new Promise<Coordinates>((resolve, reject) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        reject(new Error("Geolocation unavailable"));
        return;
      }

      const timeout = setTimeout(
        () => reject(new Error("GPS timeout")),
        10000
      );

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(timeout);
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            altitude: pos.coords.altitude ?? undefined,
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          clearTimeout(timeout);
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  } catch {
    coordinates = { lat: 0, lng: 0, accuracy: 99999 };
  }

  // Fixed: emergencyType is SOSEmergencyType (string union), valid as Record key
  const payload: SOSPayload = {
    id: `SOS-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    coordinates: compressCoordinates(coordinates),
    timestamp: Date.now(),
    deviceId: generateDeviceId(),
    batteryLevel,
    messageCode: EMERGENCY_CODES[emergencyType],
  };

  if (typeof localStorage !== "undefined") {
    const queue = JSON.parse(localStorage.getItem("sos_queue") ?? "[]") as SOSPayload[];
    queue.push(payload);
    localStorage.setItem("sos_queue", JSON.stringify(queue));
  }

  return payload;
}

export function decompressSOSCoordinates(compressed: string): Coordinates {
  const raw = atob(compressed);
  const [lat, lng, alt, acc] = raw.split("|").map(Number);
  return { lat, lng, altitude: alt, accuracy: acc };
}

// ============================================================
// BUS BOOKING - ANONYMOUS SECURITY MARSHAL ASSIGNMENT
// ============================================================

const COLUMNS = ["A", "B", "C", "D", "E", "F"];
const ECONOMY_ROWS_START = 5;

function generateSeatId(row: number, column: string): string {
  return `${row}${column}`;
}

function buildEconomyManifest(
  busId: string,
  routeId: string,
  departureTime: Date,
  totalRows: number = 25
): Seat[] {
  const seats: Seat[] = [];

  for (let row = 1; row <= 2; row++) {
    for (const col of ["A", "B", "C", "D"]) {
      seats.push({
        id: generateSeatId(row, col),
        row,
        column: col,
        class: "first",
        status: "available",
        isMarshal: false,
      });
    }
  }

  for (let row = 3; row <= 4; row++) {
    for (const col of COLUMNS) {
      seats.push({
        id: generateSeatId(row, col),
        row,
        column: col,
        class: "business",
        status: "available",
        isMarshal: false,
      });
    }
  }

  for (let row = ECONOMY_ROWS_START; row <= totalRows; row++) {
    for (const col of COLUMNS) {
      seats.push({
        id: generateSeatId(row, col),
        row,
        column: col,
        class: "economy",
        status: "available",
        isMarshal: false,
      });
    }
  }

  return seats;
}

function cryptoShuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const randomBuffer = new Uint32Array(1);
    crypto.getRandomValues(randomBuffer);
    const j = randomBuffer[0] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function assignBusBookingWithMarshal(
  busId: string,
  routeId: string,
  departureTime: Date,
  totalRows: number = 25
): BusBookingResult {
  const seats = buildEconomyManifest(busId, routeId, departureTime, totalRows);

  const economySeats = seats.filter((s) => s.class === "economy");
  const shuffled = cryptoShuffle(economySeats);
  const marshalSeat = shuffled[0];

  const marshalAnonymousId = `MSHL-${crypto.randomUUID().split("-")[0].toUpperCase()}`;

  const finalSeats = seats.map((seat) => {
    if (seat.id === marshalSeat.id) {
      return {
        ...seat,
        status: "marshal" as const,
        isMarshal: true,
        passengerId: marshalAnonymousId,
        passengerName: "ANONYMOUS",
      };
    }
    return seat;
  });

  const manifest: BusManifest = {
    busId,
    routeId,
    departureTime,
    seats: finalSeats,
    marshalSeatId: marshalSeat.id,
    totalSeats: seats.length,
    economySeats: economySeats.length,
    availableSeats: economySeats.length - 1,
  };

  return {
    manifest,
    marshalAssignment: {
      seatId: marshalSeat.id,
      row: marshalSeat.row,
      column: marshalSeat.column,
      anonymousId: marshalAnonymousId,
    },
  };
}

export function getPublicAvailableSeats(manifest: BusManifest): Seat[] {
  return manifest.seats.filter(
    (s) => s.status === "available" && s.class === "economy"
  );
}

export function bookEconomySeat(
  manifest: BusManifest,
  seatId: string,
  passengerId: string,
  passengerName: string
): { success: boolean; manifest: BusManifest; error?: string } {
  const seat = manifest.seats.find((s) => s.id === seatId);

  if (!seat) {
    return { success: false, manifest, error: "Seat not found" };
  }

  if (seat.isMarshal) {
    return { success: false, manifest, error: "Seat unavailable" };
  }

  if (seat.status !== "available") {
    return { success: false, manifest, error: "Seat already taken" };
  }

  const updatedSeats = manifest.seats.map((s) => {
    if (s.id === seatId) {
      return {
        ...s,
        status: "booked" as const,
        passengerId,
        passengerName,
      };
    }
    return s;
  });

  const updatedManifest: BusManifest = {
    ...manifest,
    seats: updatedSeats,
    availableSeats: manifest.availableSeats - 1,
  };

  return { success: true, manifest: updatedManifest };
}