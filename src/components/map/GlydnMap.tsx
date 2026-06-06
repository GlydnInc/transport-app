"use client";
// src/components/map/GlydnMap.tsx
import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { createBrowserClient } from "@supabase/ssr";
import TrackingOverlay from "./TrackingOverlay";
import SafetyDrawer from "../safety/SafetyDrawer";
import type { GlydnLocation } from "@/lib/map/types";
import type { MapMode } from "@/lib/map/types";

// GlydnMap uses its own extended props — GlydnMapProps in types.ts is the
// public interface; map-rendering needs safety context not in the base type.
export interface GlydnMapRenderProps {
  mode:           MapMode;
  userId:         string;           // current user (passenger when mode=rider)
  userDisplayName: string;          // passenger display name for SOS
  tripId?:        string;
  operatorId?:    string;           // operator assigned to this Cruise
  partnerUserId?: string;           // driver id when mode=rider
  escortActive?:  boolean;
  onLocationUpdate?: (loc: GlydnLocation) => void;
  className?:     string;
}

interface TelemetryPayload {
  lat:      number;
  lng:      number;
  speed:    number;
  heading:  number;
  accuracy: number;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const lerpHeading = (a: number, b: number, t: number): number => {
  let diff = b - a;
  if (diff >  180) diff -= 360;
  if (diff < -180) diff += 360;
  return (a + diff * t + 360) % 360;
};

export default function GlydnMap({
  mode,
  userId,
  userDisplayName,
  tripId,
  operatorId,
  partnerUserId,
  escortActive,
  onLocationUpdate,
  className,
}: GlydnMapRenderProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const [mapInst, setMapInst]     = useState<maplibregl.Map | null>(null);
  const [connected, setConnected] = useState<boolean>(false);

  const targetRef  = useRef<TelemetryPayload | null>(null);
  const currentRef = useRef<TelemetryPayload | null>(null);
  const markerRef  = useRef<maplibregl.Marker | null>(null);

  const [metrics, setMetrics] = useState<TelemetryPayload>({
    lat: 6.5244, lng: 3.3792, speed: 0, heading: 0, accuracy: 0,
  });

  // Rider subscribes to driver channel via partnerUserId; driver owns own channel
  const broadcastChannel = partnerUserId
    ? `driver:${partnerUserId}`
    : `driver:${userId}`;

  // 1. Map init
  useEffect(() => {
    if (!mapContainer.current || mapInst) return;

    const map = new maplibregl.Map({
      container:          mapContainer.current,
      style:              `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
      center:             [3.3792, 6.5244],
      zoom:               14,
      attributionControl: false,
    });

    const el = document.createElement("div");
    el.className = "glydn-vehicle-marker";
    el.innerHTML = `
      <svg width="40" height="40" viewBox="0 0 48 48" fill="none"
           xmlns="http://www.w3.org/2000/svg"
           style="filter:drop-shadow(0px 4px 10px rgba(0,0,0,0.5))">
        <circle cx="24" cy="24" r="20" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
        <path d="M24 10 L33 32 L24 27 L15 32 Z" fill="#f59e0b"
              style="transform-origin:center"/>
      </svg>`;

    const marker = new maplibregl.Marker({ element: el, rotationAlignment: "map" })
      .setLngLat([3.3792, 6.5244])
      .addTo(map);

    markerRef.current = marker;
    map.on("load", () => setMapInst(map));

    return () => { marker.remove(); map.remove(); };
  }, [mapInst]);

  // 2. Realtime broadcast
  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    const channel = supabase.channel(broadcastChannel, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "location_update" }, (response) => {
        const payload = response.payload as TelemetryPayload;
        if (!payload || typeof payload.lat !== "number") return;
        targetRef.current = payload;

        if (onLocationUpdate) {
          onLocationUpdate({
            lat:       payload.lat,
            lng:       payload.lng,
            accuracy:  payload.accuracy,
            heading:   payload.heading,
            speed:     payload.speed,
            altitude:  null,
            source:    "gps",
            timestamp: Date.now(),
          });
        }
      })
      .subscribe((status) => setConnected(status === "SUBSCRIBED"));

    return () => { supabase.removeChannel(channel); };
  }, [broadcastChannel, onLocationUpdate]);

  // 3. rAF interpolation — 18% ease-out
  useEffect(() => {
    let animId: number;
    const loop = () => {
      if (targetRef.current) {
        if (!currentRef.current) {
          currentRef.current = { ...targetRef.current };
        } else {
          const c = currentRef.current;
          const t = targetRef.current;
          c.lat      = lerp(c.lat,      t.lat,      0.18);
          c.lng      = lerp(c.lng,      t.lng,      0.18);
          c.speed    = lerp(c.speed,    t.speed,    0.18);
          c.heading  = lerpHeading(c.heading, t.heading, 0.18);
          c.accuracy = lerp(c.accuracy, t.accuracy, 0.18);
        }
        if (markerRef.current) {
          markerRef.current.setLngLat([currentRef.current.lng, currentRef.current.lat]);
          const path = markerRef.current.getElement().querySelector("path");
          if (path) path.style.transform = `rotate(${currentRef.current.heading}deg)`;
        }
        setMetrics({ ...currentRef.current });
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // 4. Fly-to camera lock
  useEffect(() => {
    if (!mapInst || !targetRef.current) return;
    mapInst.flyTo({
      center: [targetRef.current.lng, targetRef.current.lat],
      essential: true, duration: 1200, zoom: 15,
    });
  }, [mapInst, metrics.lat, metrics.lng]);

  const showSafety = mode === "rider" || mode === "escort";

  return (
    <div className={`relative w-full h-full min-h-[600px] flex flex-col bg-[#0f172a] ${className ?? ""}`}>
      <div ref={mapContainer} className="flex-1 w-full h-full min-h-[600px]" />

      {/* Telemetry HUD */}
      <div className="absolute top-4 left-4 z-50 p-4 rounded-xl border border-slate-800 bg-[#090d16]/90 backdrop-blur-md font-mono text-xs w-64 select-none flex flex-col gap-2">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <span className={`h-2.5 w-2.5 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
          <span className="text-slate-300 font-bold uppercase tracking-wider">
            {connected ? "STREAM ACTIVE" : "DISCONNECTED"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-y-1 text-[11px]">
          <span className="text-slate-400">Velocity:</span>
          <span className="text-slate-300 text-right tabular-nums">{(metrics.speed * 3.6).toFixed(1)} km/h</span>
          <span className="text-slate-400">Bearing:</span>
          <span className="text-slate-300 text-right tabular-nums">{Math.round(metrics.heading)}°</span>
          <span className="text-slate-400">Accuracy:</span>
          <span className="text-slate-300 text-right tabular-nums">±{Math.round(metrics.accuracy)}m</span>
          {escortActive && (
            <>
              <span className="text-slate-400">Escort:</span>
              <span className="text-amber-400 text-right font-bold">ACTIVE</span>
            </>
          )}
        </div>
      </div>

      {mapInst && <TrackingOverlay mapInstance={mapInst} tripId={tripId} />}

      {showSafety && (
        <div className="absolute bottom-0 left-0 w-full z-10">
          <SafetyDrawer
            passengerId={userId}
            passengerName={userDisplayName}
            tripId={tripId ?? ""}
            operatorId={operatorId ?? ""}
          />
        </div>
      )}
    </div>
  );
}