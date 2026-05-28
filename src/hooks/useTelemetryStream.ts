"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { createClient, RealtimeChannel } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface TelemetryPacket {
  driver_id: string;
  vehicle_id: string;
  asset_id: string;
  latitude: number;
  longitude: number;
  bearing: number;
  speed: number;
  updated_at: string;
}

export type TelemetryMap = Map<string, TelemetryPacket>;

export type ConnectionMode = "realtime" | "polling" | "connecting" | "disconnected";

export interface TelemetryStreamState {
  vehicles: TelemetryMap;
  mode: ConnectionMode;
  lastSyncAt: Date | null;
  error: string | null;
}

interface UseTelemetryStreamOptions {
  /** If omitted, subscribes to ALL active vehicles globally */
  assetId?: string;
  /** Polling interval (ms) during WebSocket fallback. Default: 4000 */
  pollIntervalMs?: number;
  /** RAF flush interval (ms) — prevents frame drops. Default: 100 */
  batchIntervalMs?: number;
}

export function useTelemetryStream(
  options: UseTelemetryStreamOptions = {}
): TelemetryStreamState {
  const {
    assetId,
    pollIntervalMs = 4_000,
    batchIntervalMs = 100,
  } = options;

  const pendingRef = useRef<Map<string, TelemetryPacket>>(new Map());
  const committedRef = useRef<TelemetryMap>(new Map());
  const rafHandleRef = useRef<number | null>(null);
  const batchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const modeRef = useRef<ConnectionMode>("connecting");
  const mountedRef = useRef(true);

  const [state, setState] = useState<TelemetryStreamState>({
    vehicles: new Map(),
    mode: "connecting",
    lastSyncAt: null,
    error: null,
  });

  const scheduleBatchFlush = useCallback(() => {
    if (rafHandleRef.current !== null) return;

    rafHandleRef.current = requestAnimationFrame(() => {
      rafHandleRef.current = null;
      if (!mountedRef.current) return;
      if (pendingRef.current.size === 0) return;

      pendingRef.current.forEach((packet, key) => {
        committedRef.current.set(key, packet);
      });
      pendingRef.current.clear();

      const snapshot: TelemetryMap = new Map(committedRef.current);

      setState((prev) => ({
        ...prev,
        vehicles: snapshot,
        lastSyncAt: new Date(),
        error: null,
      }));
    });
  }, []);

  const ingestPacket = useCallback(
    (raw: unknown) => {
      const packet = raw as TelemetryPacket;
      if (
        typeof packet?.vehicle_id !== "string" ||
        typeof packet?.latitude !== "number" ||
        typeof packet?.longitude !== "number"
      ) {
        return;
      }
      pendingRef.current.set(packet.vehicle_id, packet);
      scheduleBatchFlush();
    },
    [scheduleBatchFlush]
  );

  const startPolling = useCallback(() => {
    if (pollTimerRef.current) return;

    modeRef.current = "polling";
    setState((prev) => ({ ...prev, mode: "polling" }));

    const poll = async () => {
      if (!mountedRef.current) return;
      try {
        let query = supabase
          .from("driver_telemetry")
          .select("driver_id,vehicle_id,asset_id,latitude,longitude,bearing,speed,updated_at")
          .order("updated_at", { ascending: false });

        if (assetId) {
          query = query.eq("asset_id", assetId);
        } else {
          const cutoff = new Date(Date.now() - 120_000).toISOString();
          query = query.gte("updated_at", cutoff);
        }

        const { data, error } = await query;
        if (error) throw error;

        const seen = new Set<string>();
        (data ?? []).forEach((row) => {
          if (!seen.has(row.vehicle_id)) {
            seen.add(row.vehicle_id);
            ingestPacket(row);
          }
        });
      } catch (err) {
        if (!mountedRef.current) return;
        setState((prev) => ({
          ...prev,
          error: err instanceof Error ? err.message : "Polling error",
        }));
      }
    };

    poll();
    pollTimerRef.current = setInterval(poll, pollIntervalMs);
  }, [assetId, pollIntervalMs, ingestPacket]);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const setupRealtime = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channelName = assetId ? `telemetry:asset:${assetId}` : "telemetry:global";

    const channel = supabase.channel(channelName, {
      config: { broadcast: { ack: false }, presence: { key: "" } },
    });

    channel
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "driver_telemetry",
          ...(assetId ? { filter: `asset_id=eq.${assetId}` } : {}),
        },
        (payload) => {
          ingestPacket(payload.new);
        }
      )
      .on("system", {}, (status) => {
        if (!mountedRef.current) return;

        if (status === "SUBSCRIBED") {
          modeRef.current = "realtime";
          stopPolling();
          setState((prev) => ({ ...prev, mode: "realtime", error: null }));
        }

        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          modeRef.current = "disconnected";
          setState((prev) => ({ ...prev, mode: "disconnected" }));
          startPolling();
          
          setTimeout(() => {
            if (mountedRef.current) setupRealtime();
          }, 8_000);
        }
      })
      .subscribe();

    channelRef.current = channel;
  }, [assetId, ingestPacket, startPolling, stopPolling]);

  useEffect(() => {
    mountedRef.current = true;

    batchTimerRef.current = setInterval(() => {
      if (pendingRef.current.size > 0) scheduleBatchFlush();
    }, batchIntervalMs);

    setupRealtime();

    return () => {
      mountedRef.current = false;

      if (rafHandleRef.current !== null) {
        cancelAnimationFrame(rafHandleRef.current);
      }
      if (batchTimerRef.current) {
        clearInterval(batchTimerRef.current);
      }
      stopPolling();
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [assetId]);

  return state;
}
