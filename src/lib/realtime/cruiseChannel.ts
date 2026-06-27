// src/lib/realtime/cruiseChannel.ts
"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useEffect, useRef, useState, useCallback } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

// Canonical cruise lifecycle — SCHEDULED added to cover pre-boarding state used by DispatchView
export type CruiseStatus = "SCHEDULED" | "BOARDING" | "EN_ROUTE" | "ARRIVED" | "COMPLETED" | "CANCELLED";

export interface CruiseTelemetryPayload {
  lat: number;
  lng: number;
  heading: number | null;
  speed_kph: number | null;
  recorded_at: string;
}

export interface CruiseEtaPayload {
  eta_minutes: number;
  distance_remaining_km: number;
}

export interface CruiseStatusPayload {
  status: CruiseStatus;
  booking_id: string;
  changed_at: string;
}

interface UseCruiseChannelOptions {
  bookingId: string | null;
  onTelemetry?: (payload: CruiseTelemetryPayload) => void;
  onEta?: (payload: CruiseEtaPayload) => void;
  onStatusChange?: (payload: CruiseStatusPayload) => void;
}

interface UseCruiseChannelReturn {
  status: CruiseStatus | null;
  telemetry: CruiseTelemetryPayload | null;
  eta: CruiseEtaPayload | null;
  channel: RealtimeChannel | null;
  publishTelemetry: (payload: CruiseTelemetryPayload) => Promise<void>;
  publishEta: (payload: CruiseEtaPayload) => Promise<void>;
  publishStatus: (payload: Omit<CruiseStatusPayload, "booking_id">) => Promise<void>;
}

export function useCruiseChannel(options: UseCruiseChannelOptions): UseCruiseChannelReturn {
  const { bookingId, onTelemetry, onEta, onStatusChange } = options;

  const [status, setStatus] = useState<CruiseStatus | null>(null);
  const [telemetry, setTelemetry] = useState<CruiseTelemetryPayload | null>(null);
  const [eta, setEta] = useState<CruiseEtaPayload | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const supabaseRef = useRef(
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
    )
  );

  useEffect(() => {
    if (!bookingId) return;

    const channelName = `glydn:cruise:${bookingId}`;
    const channel = (supabaseRef.current as any).channel(channelName, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "telemetry" }, (msg: { payload: CruiseTelemetryPayload }) => {
        setTelemetry(msg.payload);
        onTelemetry?.(msg.payload);
      })
      .on("broadcast", { event: "eta" }, (msg: { payload: CruiseEtaPayload }) => {
        setEta(msg.payload);
        onEta?.(msg.payload);
      })
      .on("broadcast", { event: "status" }, (msg: { payload: CruiseStatusPayload }) => {
        setStatus(msg.payload.status);
        onStatusChange?.(msg.payload);

        if (msg.payload.status === "COMPLETED" || msg.payload.status === "CANCELLED") {
          channel.unsubscribe();
          channelRef.current = null;
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [bookingId, onTelemetry, onEta, onStatusChange]);

  const publishTelemetry = useCallback(async (payload: CruiseTelemetryPayload) => {
    if (!channelRef.current) return;
    await channelRef.current.send({ type: "broadcast", event: "telemetry", payload });
  }, []);

  const publishEta = useCallback(async (payload: CruiseEtaPayload) => {
    if (!channelRef.current) return;
    await channelRef.current.send({ type: "broadcast", event: "eta", payload });
  }, []);

  const publishStatus = useCallback(
    async (payload: Omit<CruiseStatusPayload, "booking_id">) => {
      if (!channelRef.current || !bookingId) return;
      const fullPayload: CruiseStatusPayload = { ...payload, booking_id: bookingId };
      await channelRef.current.send({ type: "broadcast", event: "status", payload: fullPayload });
    },
    [bookingId]
  );

  return {
    status,
    telemetry,
    eta,
    channel: channelRef.current,
    publishTelemetry,
    publishEta,
    publishStatus,
  };
}