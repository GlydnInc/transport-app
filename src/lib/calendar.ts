/**
 * calendar.ts — Calendar Invite Generator
 * Location: src/lib/calendar.ts
 *
 * Generates RFC 5545-compliant iCalendar (.ics) files.
 * Works on iOS, Android, Google Calendar, Outlook, and macOS Calendar.
 *
 * Usage:
 *   const ics = generateCalendarInvite({ ... });
 *   downloadICSFile(ics, "my-ride.ics");
 *   // or: generateCalendarUrl("google", { ... })
 */

// ─── Types ───────────────────────────────────

export interface CalendarEventParams {
  bookingRef: string;
  flightCode: string;
  originName: string;
  destinationName: string;
  /** ISO 8601 departure datetime */
  departureISO: string;
  /** ISO 8601 estimated arrival datetime */
  arrivalISO: string;
  /** Optional: physical pickup address */
  pickupAddress?: string;
  routeType: "LINEAR" | "CURVY";
  driverName?: string;
  totalFare?: string;
  notes?: string;
}

export type CalendarPlatform = "google" | "outlook" | "apple" | "ics";

// ─── Utilities ───────────────────────────────

/**
 * Converts an ISO 8601 string to iCalendar UTC format: YYYYMMDDTHHmmssZ
 */
function toICSDate(isoString: string): string {
  return new Date(isoString)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/**
 * Folds long lines per RFC 5545 (max 75 octets, continued with CRLF + space)
 */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  chunks.push(line.substring(0, 75));
  let i = 75;
  while (i < line.length) {
    chunks.push(" " + line.substring(i, i + 74));
    i += 74;
  }
  return chunks.join("\r\n");
}

/**
 * Escapes special characters in iCalendar text values.
 */
function escapeICS(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/**
 * Generates a UID for the calendar event.
 * In production, use the bookingRef as the stable UID.
 */
function generateUID(bookingRef: string): string {
  return `${bookingRef}@transportsystem.app`;
}

// ─── ICS Generator ───────────────────────────

/**
 * Generates a complete RFC 5545 iCalendar string.
 *
 * This string can be:
 *  1. Downloaded as a .ics file (all platforms)
 *  2. Opened directly on iOS / macOS to add to Calendar
 *  3. Attached to an email confirmation
 */
export function generateICSContent(params: CalendarEventParams): string {
  const {
    bookingRef,
    flightCode,
    originName,
    destinationName,
    departureISO,
    arrivalISO,
    pickupAddress,
    routeType,
    driverName,
    totalFare,
    notes,
  } = params;

  const summary = escapeICS(
    `${flightCode} — ${originName} → ${destinationName}`
  );
  const location = escapeICS(
    pickupAddress ?? `${originName} (Pickup Point)`
  );

  const descriptionLines = [
    `TransportSystem Booking`,
    `Ref: ${bookingRef}`,
    `Flight Code: ${flightCode}`,
    `Route Type: ${routeType === "LINEAR" ? "Linear (Bus Stops)" : "Curvy (Street Pickup)"}`,
    `From: ${originName}`,
    `To: ${destinationName}`,
    driverName ? `Driver: ${driverName}` : null,
    totalFare ? `Total Fare: ${totalFare}` : null,
    notes ? `Notes: ${notes}` : null,
    "",
    "Open the TransportSystem app to track your ride live.",
  ]
    .filter(Boolean)
    .join("\\n");

  const now = toICSDate(new Date().toISOString());
  const dtStart = toICSDate(departureISO);
  const dtEnd = toICSDate(arrivalISO);
  const uid = generateUID(bookingRef);

  // Build reminders (VALARM): 6h, 2h, 30min before (matches notification engine)
  const alarmMinutes = [360, 120, 30];
  const alarms = alarmMinutes
    .map(
      (mins) =>
        [
          "BEGIN:VALARM",
          "TRIGGER:-PT" + (mins >= 60 ? Math.floor(mins / 60) + "H" : mins + "M"),
          "ACTION:DISPLAY",
          foldLine(
            `DESCRIPTION:${escapeICS(`Reminder: ${flightCode} departs in ${mins >= 60 ? Math.floor(mins / 60) + "h" : mins + "min"}`)}`
          ),
          "END:VALARM",
        ].join("\r\n")
    )
    .join("\r\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TransportSystem//RideBooking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:TransportSystem Rides",
    "X-WR-TIMEZONE:UTC",
    "BEGIN:VEVENT",
    foldLine(`UID:${uid}`),
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    foldLine(`SUMMARY:${summary}`),
    foldLine(`LOCATION:${location}`),
    foldLine(`DESCRIPTION:${descriptionLines}`),
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    alarms,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

// ─── Download (browser) ───────────────────────

/**
 * Triggers a .ics file download in the browser.
 * Call this from a React onClick handler.
 */
export function downloadICSFile(
  icsContent: string,
  filename: string = "transport-ride.ics"
): void {
  if (typeof window === "undefined") return; // SSR guard

  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

// ─── Platform-specific URLs ───────────────────

/**
 * Generates a one-click "Add to Calendar" URL for Google Calendar or Outlook.
 * For Apple Calendar, use downloadICSFile() — iOS opens .ics natively.
 */
export function generateCalendarUrl(
  platform: "google" | "outlook",
  params: CalendarEventParams
): string {
  const {
    flightCode,
    originName,
    destinationName,
    departureISO,
    arrivalISO,
    pickupAddress,
  } = params;

  const title = encodeURIComponent(
    `${flightCode} — ${originName} → ${destinationName}`
  );
  const details = encodeURIComponent(
    `TransportSystem ride. Booking ref: ${params.bookingRef}`
  );
  const location = encodeURIComponent(
    pickupAddress ?? `${originName} Pickup`
  );

  if (platform === "google") {
    const start = departureISO.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const end = arrivalISO.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    return (
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${title}` +
      `&dates=${start}/${end}` +
      `&details=${details}` +
      `&location=${location}` +
      `&sf=true&output=xml`
    );
  }

  if (platform === "outlook") {
    return (
      `https://outlook.live.com/calendar/0/deeplink/compose?` +
      `subject=${title}` +
      `&startdt=${encodeURIComponent(departureISO)}` +
      `&enddt=${encodeURIComponent(arrivalISO)}` +
      `&body=${details}` +
      `&location=${location}`
    );
  }

  return "";
}

// ─── Helper: build params from booking data ───

export function buildCalendarParams(p: {
  bookingRef: string;
  flightCode: string;
  originName: string;
  destinationName: string;
  departureISO: string;
  estimatedArrivalISO: string;
  pickupAddress?: string;
  routeType: "LINEAR" | "CURVY";
  formattedTotal?: string;
}): CalendarEventParams {
  return {
    bookingRef: p.bookingRef,
    flightCode: p.flightCode,
    originName: p.originName,
    destinationName: p.destinationName,
    departureISO: p.departureISO,
    arrivalISO: p.estimatedArrivalISO,
    pickupAddress: p.pickupAddress,
    routeType: p.routeType,
    totalFare: p.formattedTotal,
  };
}