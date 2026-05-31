"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { GeodesicEngine, type SmoothedTelemetry } from "@/lib/kalman-gps";
import {
  enqueueOfflineTelemetry,
  drainOfflineQueue,
  getOfflineQueueLength,
} from "@/lib/offline-storage";
import { createBrowserClient } from "@supabase/ssr";

export type TrackerStatus = "idle" | "acquiring" | "active" | "offline" | "error";

export interface TrackerState {
  status: TrackerStatus;
  telemetry: SmoothedTelemetry | null;
  offlineQueueDepth: number;
  error: string | null;
  distanceTravelled: number;
  sessionSeconds: number;
}

interface DriverTrackerProps {
  driverId: string;
  tripId: string | null;
  intervalMs?: number;
  minDeltaMeters?: number;
  onTelemetry?: (t: SmoothedTelemetry) => void;
  onStatusChange?: (s: TrackerStatus) => void;
}

export function useDriverTracker({
  driverId,
  tripId,
  intervalMs = 2000,
  minDeltaMeters = 5,
  onTelemetry,
  onStatusChange,
}: DriverTrackerProps) {
  const [state, setState] = useState<TrackerState>({
    status: "idle",
    telemetry: null,
    offlineQueueDepth: 0,
    error: null,
    distanceTravelled: 0,
    sessionSeconds: 0,
  });

  const channelRef = useRef<RealtimeChannel | null>(null);
  const engineRef = useRef(new GeodesicEngine());
  const watchIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<{ lat: number; lng: number } | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const drainIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clockIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const distanceRef = useRef(0);
  const isOnlineRef = useRef(typeof navigator !== "undefined" ? navigator.onLine : true);

  const setStatus = useCallback(
    (s: TrackerStatus) => {
      setState((prev) => ({ ...prev, status: s }));
      onStatusChange?.(s);
    },
    [onStatusChange]
  );

  const openChannel = useCallback(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const ch = supabase.channel(`driver:${driverId}`, {
      config: { broadcast: { self: false } },
    });
    ch.subscribe();
    channelRef.current = ch;
  }, [driverId]);

  const broadcast = useCallback(async (t: SmoothedTelemetry) => {
    if (!channelRef.current) return;
    await channelRef.current.send({
      type: "broadcast",
      event: "location_update",
      payload: t,
    });
  }, []);

  const startDrainLoop = useCallback(() => {
    drainIntervalRef.current = setInterval(async () => {
      if (!isOnlineRef.current) return;
      try {
        const queue = await drainOfflineQueue();
        if (queue.length === 0) return;
        for (const point of queue) {
          await broadcast(point);
        }
        setState((prev) => ({ ...prev, offlineQueueDepth: 0 }));
      } catch {
        // Retry on next frame loop
      }
    }, 5000);
  }, [broadcast]);

  const handlePosition = useCallback(
    async (pos: GeolocationPosition) => {
      const t = engineRef.current.smooth(pos, { driverId, tripId });

      if (lastPositionRef.current) {
        const delta = GeodesicEngine.distanceMeters(lastPositionRef.current, t);
        if (delta < minDeltaMeters) return;
        distanceRef.current += delta;
      }
      lastPositionRef.current = { lat: t.lat, lng: t.lng };

      setState((prev) => ({
        ...prev,
        telemetry: t,
        distanceTravelled: distanceRef.current,
      }));
      onTelemetry?.(t);

      if (isOnlineRef.current) {
        await broadcast(t);
      } else {
        await enqueueOfflineTelemetry(t);
        const depth = await getOfflineQueueLength();
        setState((prev) => ({ ...prev, offlineQueueDepth: depth }));
      }
    },
    [driverId, tripId, minDeltaMeters, broadcast, onTelemetry]
  );

  const handleError = useCallback(
    (err: GeolocationPositionError) => {
      setState((prev) => ({ ...prev, error: err.message }));
      setStatus("error");
    },
    [setStatus]
  );

  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState((prev) => ({ ...prev, error: "Geolocation not supported" }));
      setStatus("error");
      return;
    }
    setStatus("acquiring");
    sessionStartRef.current = Date.now();
    engineRef.current.reset();
    distanceRef.current = 0;
    openChannel();
    startDrainLoop();

    clockIntervalRef.current = setInterval(() => {
      if (!sessionStartRef.current) return;
      setState((prev) => ({
        ...prev,
        sessionSeconds: Math.floor((Date.now() - sessionStartRef.current!) / 1000),
      }));
    }, 1000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setStatus("active");
        handlePosition(pos);
      },
      handleError,
      {
        enableHighAccuracy: true,
        maximumAge: intervalMs,
        timeout: 10000,
      }
    );
  }, [openChannel, startDrainLoop, handlePosition, handleError, setStatus, intervalMs]);

  const stop = useCallback(async () => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (drainIntervalRef.current) clearInterval(drainIntervalRef.current);
    if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    if (channelRef.current) {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      await supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    setStatus("idle");
  }, [setStatus]);

  useEffect(() => {
    const goOnline = () => {
      isOnlineRef.current = true;
      if (state.status === "offline") setStatus("active");
    };
    const goOffline = () => {
      isOnlineRef.current = false;
      if (state.status === "active") setStatus("offline");
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [state.status, setStatus]);

  useEffect(() => () => { stop(); }, [stop]);

  return { state, start, stop };
}

export interface DriverTrackerHandle {
  state: TrackerState;
  start: () => void;
  stop: () => Promise<void>;
}

interface DriverTrackerComponentProps extends DriverTrackerProps {
  children: (handle: DriverTrackerHandle) => React.ReactNode;
}

export default function DriverTracker({ children, ...props }: DriverTrackerComponentProps) {
  const handle = useDriverTracker(props);
  return <>{children(handle)}</>;
}