/**
 * safety.ts — Live Location Sharing & Panic Button
 * Location: src/lib/safety.ts
 *
 * Handles:
 *  - Live GPS location broadcasting (polling model — swap for WebSocket in prod)
 *  - Trusted contacts who receive a share link
 *  - Panic button: triggers alert, notifies contacts, logs incident
 *  - Ride deviation detection (driver goes off-route)
 */

export type SafetyStatus =
  | "INACTIVE"
  | "SHARING"          // Location is being shared
  | "PANIC_TRIGGERED"  // Rider pressed panic button
  | "INCIDENT_FILED";  // Alert acknowledged, incident logged

export interface Coordinates {
  lat: number;
  lng: number;
  accuracyMetres?: number;
  /** ISO timestamp of this reading */
  capturedAt: string;
}

export interface TrustedContact {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  /** Whether they receive automatic ride-start notifications */
  autoNotify: boolean;
}

export interface LiveShareSession {
  sessionId: string;
  rideBookingRef: string;
  riderId: string;
  status: SafetyStatus;
  /** Public share URL — generated token, no auth required to view */
  shareUrl: string;
  trustedContacts: TrustedContact[];
  locationHistory: Coordinates[];
  /** Current live position */
  currentLocation: Coordinates | null;
  startedAt: string;
  /** ISO string — null if session is still active */
  endedAt: string | null;
  /** Populated when panic is triggered */
  panicLog: PanicEvent[];
}

export interface PanicEvent {
  eventId: string;
  triggeredAt: string;
  location: Coordinates | null;
  message: string;
  contactsNotified: string[]; // contact IDs
  acknowledgedAt?: string;
}

export interface DeviationAlert {
  detected: boolean;
  deviationMetres: number;
  message: string;
  detectedAt: string;
}

// ─── Constants ───────────────────────────────

/** How far off-route (metres) before triggering a deviation alert */
const DEVIATION_THRESHOLD_METRES = 400;

/** Maximum location history to keep in memory */
const MAX_LOCATION_HISTORY = 200;

// ─── Utilities ───────────────────────────────

function generateSessionId(): string {
  return "SFY-" + Math.random().toString(36).substring(2, 11).toUpperCase();
}

function generateShareToken(): string {
  return Math.random().toString(36).substring(2, 18);
}

/** Haversine distance in metres between two coordinates */
export function distanceMetres(a: Coordinates, b: Coordinates): number {
  const R = 6_371_000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

// ─── Start a live share session ──────────────

export function startLiveShareSession(p: {
  riderId: string;
  bookingRef: string;
  trustedContacts: TrustedContact[];
  appBaseUrl?: string;
}): LiveShareSession {
  const sessionId = generateSessionId();
  const token = generateShareToken();
  const base = p.appBaseUrl ?? "https://transport.example.com";

  return {
    sessionId,
    rideBookingRef: p.bookingRef,
    riderId: p.riderId,
    status: "SHARING",
    shareUrl: `${base}/track/${token}`,
    trustedContacts: p.trustedContacts,
    locationHistory: [],
    currentLocation: null,
    startedAt: new Date().toISOString(),
    endedAt: null,
    panicLog: [],
  };
}

// ─── Update location ─────────────────────────

export function updateLocation(
  session: LiveShareSession,
  coords: Omit<Coordinates, "capturedAt">
): LiveShareSession {
  if (session.status === "INACTIVE" || session.endedAt) return session;

  const newCoords: Coordinates = { ...coords, capturedAt: new Date().toISOString() };
  const history = [
    ...session.locationHistory.slice(-MAX_LOCATION_HISTORY + 1),
    newCoords,
  ];

  return { ...session, currentLocation: newCoords, locationHistory: history };
}

// ─── End session ─────────────────────────────

export function endLiveShareSession(session: LiveShareSession): LiveShareSession {
  return {
    ...session,
    status: "INACTIVE",
    endedAt: new Date().toISOString(),
  };
}

// ─── Panic button ────────────────────────────

export interface PanicResult {
  session: LiveShareSession;
  event: PanicEvent;
  /** SMS messages that should be dispatched (production: send via Twilio/AWS SNS) */
  smsPayloads: SmsPayload[];
}

export interface SmsPayload {
  to: string;
  body: string;
}

export function triggerPanic(
  session: LiveShareSession,
  riderName: string
): PanicResult {
  const now = new Date().toISOString();
  const location = session.currentLocation;

  const locationText = location
    ? `Last known location: https://maps.google.com/?q=${location.lat},${location.lng}`
    : "Location unavailable.";

  const smsPayloads: SmsPayload[] = session.trustedContacts.map((c) => ({
    to: c.phoneNumber,
    body:
      `🚨 SAFETY ALERT — ${riderName} has triggered the panic button on TransportSystem. ` +
      `Booking: ${session.rideBookingRef}. ${locationText} ` +
      `Track live: ${session.shareUrl}`,
  }));

  const event: PanicEvent = {
    eventId: "PNK-" + Date.now(),
    triggeredAt: now,
    location,
    message: `Panic triggered by ${riderName} during booking ${session.rideBookingRef}.`,
    contactsNotified: session.trustedContacts.map((c) => c.id),
  };

  const updatedSession: LiveShareSession = {
    ...session,
    status: "PANIC_TRIGGERED",
    panicLog: [...session.panicLog, event],
  };

  return { session: updatedSession, event, smsPayloads };
}

export function acknowledgePanic(
  session: LiveShareSession,
  eventId: string
): LiveShareSession {
  return {
    ...session,
    status: "INCIDENT_FILED",
    panicLog: session.panicLog.map((e) =>
      e.eventId === eventId ? { ...e, acknowledgedAt: new Date().toISOString() } : e
    ),
  };
}

// ─── Route deviation detection ───────────────

/**
 * Checks whether the driver has deviated significantly from the
 * expected route by comparing current position to the nearest
 * planned waypoint.
 *
 * Production: replace plannedWaypoints with decoded polyline from map API.
 */
export function detectRouteDeviation(
  currentLocation: Coordinates,
  plannedWaypoints: Coordinates[]
): DeviationAlert {
  if (plannedWaypoints.length === 0) {
    return {
      detected: false,
      deviationMetres: 0,
      message: "No route waypoints to compare against.",
      detectedAt: new Date().toISOString(),
    };
  }

  const minDist = Math.min(
    ...plannedWaypoints.map((wp) => distanceMetres(currentLocation, wp))
  );

  return {
    detected: minDist > DEVIATION_THRESHOLD_METRES,
    deviationMetres: Math.round(minDist),
    message:
      minDist > DEVIATION_THRESHOLD_METRES
        ? `⚠️ Driver is ${Math.round(minDist)}m off-route. Expected within ${DEVIATION_THRESHOLD_METRES}m.`
        : "On route.",
    detectedAt: new Date().toISOString(),
  };
}

// ─── Live share message (for sending to contacts) ──

export function buildShareMessage(
  session: LiveShareSession,
  riderName: string,
  bookingRef: string
): string {
  return (
    `${riderName} is on a TransportSystem ride (ref: ${bookingRef}). ` +
    `Track them live here: ${session.shareUrl} — this link expires when the ride ends.`
  );
}