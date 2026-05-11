/**
 * notifications.ts — Notification Engine
 * Location: src/lib/notifications.ts
 *
 * Schedules and dispatches ride reminders:
 *   Rider:  6 hours, 2 hours, 30 minutes before departure
 *   Driver: 3 hours, 45 minutes before departure
 *
 * Production integration points:
 *   - Push: AWS SNS / Firebase FCM
 *   - SMS:  Twilio / AWS SNS SMS
 *   - Email: AWS SES / SendGrid
 */

// ─── Types ───────────────────────────────────

export type NotificationChannel = "PUSH" | "SMS" | "EMAIL" | "IN_APP";
export type NotificationStatus = "SCHEDULED" | "SENT" | "FAILED" | "CANCELLED";
export type RecipientRole = "RIDER" | "DRIVER";

export interface NotificationPayload {
  id: string;
  bookingRef: string;
  recipientId: string;
  recipientRole: RecipientRole;
  channel: NotificationChannel;
  title: string;
  body: string;
  /** Deep link to open in the app */
  actionUrl?: string;
  status: NotificationStatus;
  /** When this notification should fire (ISO string) */
  scheduledFor: string;
  sentAt?: string;
  failureReason?: string;
  /** Extra metadata for the client */
  metadata?: Record<string, string>;
}

export interface NotificationSchedule {
  bookingRef: string;
  riderId: string;
  driverId: string;
  departureISO: string;
  notifications: NotificationPayload[];
  generatedAt: string;
}

// ─── Schedule definitions ────────────────────

interface ScheduleRule {
  role: RecipientRole;
  minutesBefore: number;
  label: string;
  titleTemplate: (ref: string) => string;
  bodyTemplate: (ref: string, departureTime: string) => string;
}

const SCHEDULE_RULES: ScheduleRule[] = [
  // ── Rider ──
  {
    role: "RIDER",
    minutesBefore: 360, // 6 hours
    label: "6h reminder",
    titleTemplate: (ref) => `Your ride ${ref} is today`,
    bodyTemplate: (ref, time) =>
      `Heads up! Your TransportSystem ride (${ref}) departs at ${time}. ` +
      "Check your booking, pack your bags, and ensure your ID is ready.",
  },
  {
    role: "RIDER",
    minutesBefore: 120, // 2 hours
    label: "2h reminder",
    titleTemplate: (ref) => `2 hours until your ride ${ref}`,
    bodyTemplate: (ref, time) =>
      `Your ride (${ref}) departs at ${time}. Head to your pickup point soon. ` +
      "Tap to view live driver location.",
  },
  {
    role: "RIDER",
    minutesBefore: 30, // 30 minutes
    label: "30min reminder",
    titleTemplate: (ref) => `🚌 Your driver is on the way — ${ref}`,
    bodyTemplate: (ref, time) =>
      `${time} departure in 30 minutes. Your driver is en route. ` +
      "Please be at your pickup point. Tap to track live.",
  },
  // ── Driver ──
  {
    role: "DRIVER",
    minutesBefore: 180, // 3 hours
    label: "3h reminder",
    titleTemplate: (ref) => `Upcoming booking ${ref}`,
    bodyTemplate: (ref, time) =>
      `You have a pickup at ${time} (${ref}). ` +
      "Review passenger details and plan your route now.",
  },
  {
    role: "DRIVER",
    minutesBefore: 45, // 45 minutes
    label: "45min reminder",
    titleTemplate: (ref) => `⏰ Start your journey — ${ref}`,
    bodyTemplate: (ref, time) =>
      `Pickup at ${time} in 45 minutes (${ref}). ` +
      "Head to the pickup location now. Passengers have been notified.",
  },
];

// ─── Utilities ───────────────────────────────

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function subtractMinutes(isoString: string, minutes: number): Date {
  return new Date(new Date(isoString).getTime() - minutes * 60_000);
}

function genNotifId(): string {
  return "NTF-" + Math.random().toString(36).substring(2, 10).toUpperCase();
}

// ─── Generate schedule ───────────────────────

/**
 * Generates all notification payloads for a booking.
 * Filters out any notifications that are already in the past.
 *
 * Production: persist these to a DynamoDB table and process
 * them with an EventBridge Scheduler or Lambda cron.
 */
export function generateNotificationSchedule(p: {
  bookingRef: string;
  riderId: string;
  driverId: string;
  departureISO: string;
  channels?: NotificationChannel[];
  appBaseUrl?: string;
}): NotificationSchedule {
  const channels = p.channels ?? ["PUSH", "IN_APP"];
  const departureTime = formatTime(p.departureISO);
  const now = new Date();
  const base = p.appBaseUrl ?? "https://transport.example.com";

  const notifications: NotificationPayload[] = [];

  for (const rule of SCHEDULE_RULES) {
    const recipientId =
      rule.role === "RIDER" ? p.riderId : p.driverId;
    const scheduledFor = subtractMinutes(p.departureISO, rule.minutesBefore);

    // Skip if the notification time has already passed
    if (scheduledFor <= now) continue;

    for (const channel of channels) {
      notifications.push({
        id: genNotifId(),
        bookingRef: p.bookingRef,
        recipientId,
        recipientRole: rule.role,
        channel,
        title: rule.titleTemplate(p.bookingRef),
        body: rule.bodyTemplate(p.bookingRef, departureTime),
        actionUrl: `${base}/dashboard?booking=${p.bookingRef}`,
        status: "SCHEDULED",
        scheduledFor: scheduledFor.toISOString(),
        metadata: {
          label: rule.label,
          minutesBefore: String(rule.minutesBefore),
        },
      });
    }
  }

  return {
    bookingRef: p.bookingRef,
    riderId: p.riderId,
    driverId: p.driverId,
    departureISO: p.departureISO,
    notifications,
    generatedAt: now.toISOString(),
  };
}

// ─── Mark sent / failed ───────────────────────

export function markNotificationSent(n: NotificationPayload): NotificationPayload {
  return { ...n, status: "SENT", sentAt: new Date().toISOString() };
}

export function markNotificationFailed(
  n: NotificationPayload,
  reason: string
): NotificationPayload {
  return { ...n, status: "FAILED", failureReason: reason };
}

export function cancelNotification(n: NotificationPayload): NotificationPayload {
  return { ...n, status: "CANCELLED" };
}

// ─── Filter helpers ───────────────────────────

export function getPendingNotifications(
  schedule: NotificationSchedule
): NotificationPayload[] {
  const now = new Date();
  return schedule.notifications.filter(
    (n) => n.status === "SCHEDULED" && new Date(n.scheduledFor) <= now
  );
}

export function getScheduledSummary(
  schedule: NotificationSchedule
): { role: RecipientRole; label: string; scheduledFor: string; channels: NotificationChannel[] }[] {
  const unique = new Map<string, { role: RecipientRole; label: string; scheduledFor: string; channels: NotificationChannel[] }>();

  for (const n of schedule.notifications) {
    const key = `${n.recipientRole}-${n.metadata?.label}`;
    if (!unique.has(key)) {
      unique.set(key, {
        role: n.recipientRole,
        label: n.metadata?.label ?? "",
        scheduledFor: n.scheduledFor,
        channels: [n.channel],
      });
    } else {
      unique.get(key)!.channels.push(n.channel);
    }
  }

  return Array.from(unique.values()).sort(
    (a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
  );
}

// ─── In-app notification store (client-side) ─

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  actionUrl?: string;
  read: boolean;
  receivedAt: string;
}

export function createInAppNotification(
  payload: NotificationPayload
): InAppNotification {
  return {
    id: payload.id,
    title: payload.title,
    body: payload.body,
    actionUrl: payload.actionUrl,
    read: false,
    receivedAt: new Date().toISOString(),
  };
}

export function markInAppRead(n: InAppNotification): InAppNotification {
  return { ...n, read: true };
}