/**
 * calendar.ts — Calendar Invite Generator
 * Location: src/lib/calendar.ts
 *
 * Generates RFC 5545-compliant iCalendar (.ics) files and one-click
 * Google/Outlook calendar URLs. No OAuth required.
 *
 * CRUISER VALARM sequence (7 alerts):
 *   7D  — Journey: Cruise in 7 days
 *   5D  — Journey: Cruise in 5 days
 *   3D  — Journey: Cruise in 3 days
 *   24H — Journey + check-in notice: Cruise tomorrow (check-in opens in 12H)
 *   12H — Combined: Cruise in 12H + check-in window now open
 *   6H  — Combined: Cruise in 6H + check-in window still open
 *   3H  — Check-in only: Check-in closes in 1H — complete now
 *
 * OPERATOR VALARM sequence (4 alerts):
 *   8D / 4D / 2D / 24H — Journey only
 *
 * Check-in: SHARE class only. Opens 6H before, closes 2H before departure.
 * Done exclusively on the GLYDN app.
 */

// ─── Types ───────────────────────────────────

export type CalendarParticipantRole = "CRUISER" | "OPERATOR";

export interface CalendarEventParams {
  bookingRef: string;
  cruiseCode: string;
  originName: string;
  destinationName: string;
  /** ISO 8601 departure datetime (UTC) */
  departureISO: string;
  /** ISO 8601 estimated arrival datetime (UTC) */
  arrivalISO: string;
  /** Optional: physical boarding point address */
  boardingAddress?: string;
  /** Operator/driver name if assigned */
  operatorName?: string;
  /** Formatted total fare string e.g. "₦4,500.00" */
  totalFare?: string;
  notes?: string;
  /** Determines VALARM cadence and check-in alerts */
  role: CalendarParticipantRole;
}

export type CalendarPlatform = "google" | "outlook" | "apple" | "ics";

// ─── Utilities ───────────────────────────────

/** Converts ISO 8601 string to iCalendar UTC format: YYYYMMDDTHHmmssZ */
function toICSDate(isoString: string): string {
  return new Date(isoString)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** RFC 5545 line folding: max 75 octets, continued with CRLF + space */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [line.substring(0, 75)];
  let i = 75;
  while (i < line.length) {
    chunks.push(" " + line.substring(i, i + 74));
    i += 74;
  }
  return chunks.join("\r\n");
}

/** Escapes special characters in iCalendar text values */
function escapeICS(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/** Stable UID per booking — uses GLYDN domain */
function generateUID(bookingRef: string): string {
  return `${bookingRef}@glydn.live`;
}

/** Builds a single VALARM block string */
function buildAlarm(trigger: string, description: string): string {
  return [
    "BEGIN:VALARM",
    `TRIGGER:${trigger}`,
    "ACTION:DISPLAY",
    foldLine(`DESCRIPTION:${escapeICS(description)}`),
    "END:VALARM",
  ].join("\r\n");
}

// ─── VALARM builders ─────────────────────────

/**
 * Cruiser VALARM sequence — 7 alerts.
 * 7D/5D/3D: journey only.
 * 24H: journey + check-in advance notice (opens in 12H).
 * 12H: combined journey + check-in open.
 * 6H: combined journey + check-in still open.
 * 3H: check-in urgency only (closes in 1H).
 */
function buildCruiserAlarms(cruiseCode: string): string {
  const alarms: string[] = [
    // 7 days before
    buildAlarm(
      "-P7D",
      `${cruiseCode} · Your cruise departs in 7 days. Review your details on the GLYDN app.`
    ),
    // 5 days before
    buildAlarm(
      "-P5D",
      `${cruiseCode} · Your cruise departs in 5 days. Confirm your boarding point.`
    ),
    // 3 days before
    buildAlarm(
      "-P3D",
      `${cruiseCode} · Your cruise departs in 3 days. Prepare for departure.`
    ),
    // 24H before — journey + check-in advance notice
    buildAlarm(
      "-PT24H",
      `${cruiseCode} · Cruise tomorrow. Check-in opens in 12 hours — complete it early on the GLYDN app.`
    ),
    // 12H before — combined: journey + check-in now open
    buildAlarm(
      "-PT12H",
      `${cruiseCode} · Cruise in 12 hours. Check-in is now open — complete it on the GLYDN app before it closes at 2H to departure.`
    ),
    // 6H before — combined: journey + check-in still open
    buildAlarm(
      "-PT6H",
      `${cruiseCode} · Cruise in 6 hours. Check-in window is still open — don't delay. Closes 2 hours before departure.`
    ),
    // 3H before — check-in urgency only (closes in 1H)
    buildAlarm(
      "-PT3H",
      `${cruiseCode} · Check-in closes in 1 hour. Complete it now on the GLYDN app or your seat may be reassigned.`
    ),
  ];

  return alarms.join("\r\n");
}

/**
 * Operator VALARM sequence — 4 alerts, journey only.
 * 8D / 4D / 2D / 24H.
 */
function buildOperatorAlarms(cruiseCode: string): string {
  const alarms: string[] = [
    buildAlarm(
      "-P8D",
      `${cruiseCode} · Cruise dispatch in 8 days. Review your manifest on the GLYDN app.`
    ),
    buildAlarm(
      "-P4D",
      `${cruiseCode} · Cruise dispatch in 4 days. Confirm vehicle and boarding point readiness.`
    ),
    buildAlarm(
      "-P2D",
      `${cruiseCode} · Cruise dispatch in 2 days. Complete any outstanding pre-departure checks.`
    ),
    buildAlarm(
      "-PT24H",
      `${cruiseCode} · Cruise dispatch tomorrow. Final manifest review recommended.`
    ),
  ];

  return alarms.join("\r\n");
}

// ─── ICS Generator ───────────────────────────

/**
 * Generates a complete RFC 5545 iCalendar string.
 * Can be downloaded as .ics, opened on iOS/macOS, or attached to email.
 */
export function generateICSContent(params: CalendarEventParams): string {
  const {
    bookingRef,
    cruiseCode,
    originName,
    destinationName,
    departureISO,
    arrivalISO,
    boardingAddress,
    operatorName,
    totalFare,
    notes,
    role,
  } = params;

  const summary = escapeICS(`${cruiseCode} — ${originName} → ${destinationName}`);
  const location = escapeICS(boardingAddress ?? `${originName} (Boarding Point)`);

  const descriptionLines = [
    `GLYDN Booking`,
    `Ref: ${bookingRef}`,
    `Cruise Code: ${cruiseCode}`,
    `From: ${originName}`,
    `To: ${destinationName}`,
    operatorName ? `Operator: ${operatorName}` : null,
    totalFare ? `Total Fare: ${totalFare}` : null,
    notes ? `Notes: ${notes}` : null,
    "",
    "Open the GLYDN app to track your cruise live.",
  ]
    .filter(Boolean)
    .join("\\n");

  const now = toICSDate(new Date().toISOString());
  const dtStart = toICSDate(departureISO);
  const dtEnd = toICSDate(arrivalISO);
  const uid = generateUID(bookingRef);

  const alarms =
    role === "CRUISER"
      ? buildCruiserAlarms(cruiseCode)
      : buildOperatorAlarms(cruiseCode);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GLYDN//CruiseBooking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:GLYDN Cruises",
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

// ─── Browser download ─────────────────────────

/**
 * Triggers a .ics file download in the browser.
 * Call from a React onClick handler.
 */
export function downloadICSFile(
  icsContent: string,
  filename: string = "glydn-cruise.ics"
): void {
  if (typeof window === "undefined") return; // SSR guard

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

// ─── One-click calendar URLs (no OAuth) ──────

/**
 * Generates a one-click "Add to Calendar" URL for Google or Outlook.
 * No OAuth, no account connection — opens a pre-filled event in the browser.
 * For Apple Calendar: use downloadICSFile() — iOS opens .ics natively.
 */
export function generateCalendarUrl(
  platform: "google" | "outlook",
  params: CalendarEventParams
): string {
  const {
    cruiseCode,
    originName,
    destinationName,
    departureISO,
    arrivalISO,
    boardingAddress,
    bookingRef,
  } = params;

  const title = encodeURIComponent(
    `${cruiseCode} — ${originName} → ${destinationName}`
  );
  const details = encodeURIComponent(
    `GLYDN cruise. Booking ref: ${bookingRef}`
  );
  const location = encodeURIComponent(
    boardingAddress ?? `${originName} Boarding Point`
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

// ─── Param builder ────────────────────────────

/** Builds CalendarEventParams from raw booking data */
export function buildCalendarParams(p: {
  bookingRef: string;
  cruiseCode: string;
  originName: string;
  destinationName: string;
  departureISO: string;
  estimatedArrivalISO: string;
  boardingAddress?: string;
  formattedTotal?: string;
  operatorName?: string;
  notes?: string;
  role: CalendarParticipantRole;
}): CalendarEventParams {
  return {
    bookingRef: p.bookingRef,
    cruiseCode: p.cruiseCode,
    originName: p.originName,
    destinationName: p.destinationName,
    departureISO: p.departureISO,
    arrivalISO: p.estimatedArrivalISO,
    boardingAddress: p.boardingAddress,
    operatorName: p.operatorName,
    totalFare: p.formattedTotal,
    notes: p.notes,
    role: p.role,
  };
}