// src/lib/realtime/operatorChannel.ts
"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useEffect, useRef, useCallback } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  useCruiseChannel,
  type CruiseTelemetryPayload,
  type CruiseStatusPayload,
} from "@/lib/realtime/cruiseChannel";

// ─── Manifest broadcast event ────────────────────────────────────────────────
// Emitted on the operator's personal channel when any of their manifests
// change (lock, publish, close, cancel). Consumers re-fetch manifests on
// receipt — payload is intentionally thin to avoid stale embedded data.
export interface ManifestEventPayload {
  manifest_id: string;
  cruise_id: string;
  status: string;
  changed_at: string;
}

// ─── Hook options ─────────────────────────────────────────────────────────────
interface UseOperatorChannelOptions {
  /** Supabase auth uid of the authenticated operator. Null while loading. */
  operatorId: string | null;
  /**
   * Array of booking ids currently in an active CruiseStatus
   * (SCHEDULED | BOARDING | EN_ROUTE | ARRIVED).
   * Sourced from a separate bookings query in the consuming page —
   * NOT derived from manifests.
   */
  activeBookingIds: string[];
  /** Called when a manifest broadcast event arrives on the operator channel. */
  onManifestEvent?: (payload: ManifestEventPayload) => void;
  /**
   * Called when a cruise status broadcast arrives for any active booking.
   * bookingId is passed as the first argument so callers can key live state
   * maps without needing to parse the payload.
   */
  onCruiseStatus?: (bookingId: string, payload: CruiseStatusPayload) => void;
  /**
   * Called when a cruise telemetry broadcast arrives for any active booking.
   */
  onCruiseTelemetry?: (bookingId: string, payload: CruiseTelemetryPayload) => void;
}

// ─── Internal per-booking watcher ─────────────────────────────────────────────
// Mounts one useCruiseChannel instance per active booking id.
// Rendered via a stable wrapper so the hook rules are satisfied.
interface BookingWatcherProps {
  bookingId: string;
  onCruiseStatus?: (bookingId: string, payload: CruiseStatusPayload) => void;
  onCruiseTelemetry?: (bookingId: string, payload: CruiseTelemetryPayload) => void;
}

function useBookingWatcher({
  bookingId,
  onCruiseStatus,
  onCruiseTelemetry,
}: BookingWatcherProps) {
  const handleStatus = useCallback(
    (payload: CruiseStatusPayload) => {
      onCruiseStatus?.(bookingId, payload);
    },
    [bookingId, onCruiseStatus],
  );

  const handleTelemetry = useCallback(
    (payload: CruiseTelemetryPayload) => {
      onCruiseTelemetry?.(bookingId, payload);
    },
    [bookingId, onCruiseTelemetry],
  );

  useCruiseChannel({
    bookingId,
    onStatusChange: handleStatus,
    onTelemetry: handleTelemetry,
  });
}

// ─── Main hook ────────────────────────────────────────────────────────────────
export function useOperatorChannel(options: UseOperatorChannelOptions): void {
  const { operatorId, activeBookingIds, onManifestEvent, onCruiseStatus, onCruiseTelemetry } =
    options;

  const supabaseRef = useRef(
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    ),
  );

  const onManifestEventRef = useRef(onManifestEvent);
  onManifestEventRef.current = onManifestEvent;

  // ── Operator-level broadcast channel (manifest events) ────────────────────
  // One channel per operator, keyed to their uid. Receives ManifestEventPayload
  // broadcasts emitted by server-side processes when manifest state changes.
  useEffect(() => {
    if (!operatorId) return;

    const channelName = `glydn:operator:${operatorId}`;
    const channel: RealtimeChannel = (supabaseRef.current as any).channel(channelName, {
      config: { broadcast: { self: false } },
    });

    channel
      .on(
        "broadcast",
        { event: "manifest" },
        (msg: { payload: ManifestEventPayload }) => {
          onManifestEventRef.current?.(msg.payload);
        },
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [operatorId]);

  // ── Per-booking cruise channels ───────────────────────────────────────────
  // One useCruiseChannel subscription per activeBookingId.
  // React rules prevent calling hooks in a loop, so we maintain a ref-map of
  // channels and manage subscriptions imperatively when activeBookingIds changes.
  const cruiseChannelsRef = useRef<Map<string, RealtimeChannel>>(new Map());
  const onCruiseStatusRef = useRef(onCruiseStatus);
  const onCruiseTelemetryRef = useRef(onCruiseTelemetry);
  onCruiseStatusRef.current = onCruiseStatus;
  onCruiseTelemetryRef.current = onCruiseTelemetry;

  useEffect(() => {
    if (!operatorId) return;

    const supabase = supabaseRef.current;
    const existing = cruiseChannelsRef.current;
    const incoming = new Set(activeBookingIds);

    // Unsubscribe channels for bookings that are no longer active
    for (const [bid, ch] of existing.entries()) {
      if (!incoming.has(bid)) {
        ch.unsubscribe();
        existing.delete(bid);
      }
    }

    // Subscribe channels for newly active bookings
    for (const bid of incoming) {
      if (existing.has(bid)) continue;

      const channelName = `glydn:cruise:${bid}`;
      const ch: RealtimeChannel = (supabase as any).channel(channelName, {
        config: { broadcast: { self: false } },
      });

      ch
        .on(
          "broadcast",
          { event: "telemetry" },
          (msg: { payload: CruiseTelemetryPayload }) => {
            onCruiseTelemetryRef.current?.(bid, msg.payload);
          },
        )
        .on(
          "broadcast",
          { event: "status" },
          (msg: { payload: CruiseStatusPayload }) => {
            onCruiseStatusRef.current?.(bid, msg.payload);
            // Auto-unsubscribe on terminal states — mirrors cruiseChannel.ts spec
            if (
              msg.payload.status === "COMPLETED" ||
              msg.payload.status === "CANCELLED"
            ) {
              ch.unsubscribe();
              existing.delete(bid);
            }
          },
        )
        .subscribe();

      existing.set(bid, ch);
    }

    // No cleanup return here — teardown is handled by the next effect run
    // (diff above) and the final unmount below.
  }, [operatorId, activeBookingIds]);

  // ── Unmount: tear down all cruise channels ────────────────────────────────
  useEffect(() => {
    return () => {
      for (const ch of cruiseChannelsRef.current.values()) {
        ch.unsubscribe();
      }
      cruiseChannelsRef.current.clear();
    };
  }, []);
}

// ─── Named export for per-booking watcher (available for isolated use) ────────
export { useBookingWatcher };