// src/lib/realtime/cruiserInbox.ts
"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useEffect, useRef, useState, useCallback } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

export type InboxEventType = "CONFIRMED" | "BOARDING_OPEN" | "COMPLETED" | "CANCELLED" | "REMINDER";

export interface InboxEventPayload {
  type: InboxEventType;
  booking_id: string;
  message?: string;
  occurred_at: string;
}

export interface TombstoneSummary {
  boarding_point: string;
  destination_label: string;
  total_fare_pence: number;
  completed_at: string;
}

export interface TombstonePayload {
  booking_id: string;
  summary: TombstoneSummary;
}

interface UseCruiserInboxOptions {
  cruiserId: string | null;
  onEvent?: (payload: InboxEventPayload) => void;
}

interface UseCruiserInboxReturn {
  activeBookingIds: string[];
  history: TombstonePayload[];
  lastEvent: InboxEventPayload | null;
  channel: RealtimeChannel | null;
}

export function useCruiserInbox(options: UseCruiserInboxOptions): UseCruiserInboxReturn {
  const { cruiserId, onEvent } = options;

  const [activeBookingIds, setActiveBookingIds] = useState<string[]>([]);
  const [history, setHistory] = useState<TombstonePayload[]>([]);
  const [lastEvent, setLastEvent] = useState<InboxEventPayload | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const supabaseRef = useRef(
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
    )
  );

  useEffect(() => {
    if (!cruiserId) return;

    const channelName = `glydn:cruiser:${cruiserId}`;
    const channel = (supabaseRef.current as any).channel(channelName, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "inbox_event" }, (msg: { payload: InboxEventPayload }) => {
        const payload = msg.payload;
        setLastEvent(payload);
        onEvent?.(payload);

        if (payload.type === "CONFIRMED" || payload.type === "BOARDING_OPEN") {
          setActiveBookingIds((prev) =>
            prev.includes(payload.booking_id) ? prev : [...prev, payload.booking_id]
          );
        }

        if (payload.type === "CANCELLED") {
          setActiveBookingIds((prev) => prev.filter((id) => id !== payload.booking_id));
        }
      })
      .on("broadcast", { event: "tombstone" }, (msg: { payload: TombstonePayload }) => {
        const payload = msg.payload;

        // Atomic swap: remove from active, insert into history in single state transition
        setActiveBookingIds((prev) => prev.filter((id) => id !== payload.booking_id));
        setHistory((prev) => [payload, ...prev.filter((h) => h.booking_id !== payload.booking_id)]);
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [cruiserId, onEvent]);

  return { activeBookingIds, history, lastEvent, channel: channelRef.current };
}