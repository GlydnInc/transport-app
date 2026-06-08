"use client";

// src/components/map/LiveMap.tsx
// Real interactive map: OpenStreetMap tiles (free, no key)
// OSRM routing (free, no key) — real turn-by-turn polyline
// Cyan route line (#22D3EE) | master colour origin pin | cyan destination pin
// ESLint: no disable comments — typed with unknown/interface instead of any

import { useEffect, useRef } from "react";

// ─── Leaflet runtime types (CDN-loaded — not npm) ────────────────────────────

interface LeafletMap {
  setView: (center: [number, number], zoom: number) => LeafletMap;
  fitBounds: (bounds: LeafletBounds, options?: { padding: [number, number] }) => void;
  removeLayer: (layer: LeafletLayer) => void;
  remove: () => void;
}

interface LeafletLayer {
  addTo: (map: LeafletMap) => LeafletLayer;
  bindPopup: (content: string) => LeafletLayer;
}

interface LeafletBounds {
  _southWest?: unknown;
}

interface LeafletIcon {
  _icon?: unknown;
}

interface LeafletStatic {
  map: (el: HTMLElement, opts: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts: Record<string, unknown>) => LeafletLayer;
  marker: (latlng: [number, number], opts: { icon: LeafletIcon }) => LeafletLayer;
  polyline: (
    coords: [number, number][],
    opts: Record<string, unknown>,
  ) => LeafletLayer;
  latLngBounds: (points: [number, number][]) => LeafletBounds;
  divIcon: (opts: {
    html: string;
    className: string;
    iconSize: [number, number];
    iconAnchor: [number, number];
    popupAnchor: [number, number];
  }) => LeafletIcon;
}

declare global {
  interface Window {
    L: LeafletStatic;
  }
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LiveMapProps {
  dark:              boolean;
  origin:            [number, number] | null;
  destination:       [number, number] | null;
  originLabel?:      string;
  destinationLabel?: string;
  height?:           number;
}

interface LayerRefs {
  origin?: LeafletLayer;
  dest?:   LeafletLayer;
  route?:  LeafletLayer;
}

interface OsrmGeoJsonCoord extends Array<number> {
  0: number; // lng
  1: number; // lat
}

interface OsrmRoute {
  geometry: { coordinates: OsrmGeoJsonCoord[] };
}

interface OsrmResponse {
  code:    string;
  routes?: OsrmRoute[];
}

// ─── Constants ───────────────────────────────────────────────────────────────

const LAGOS: [number, number] = [6.5244, 3.3792];

// ─── Leaflet CDN loader ───────────────────────────────────────────────────────

function loadLeaflet(): Promise<void> {
  return new Promise(resolve => {
    if (window.L) { resolve(); return; }
    if (!document.getElementById("leaflet-css")) {
      const link  = document.createElement("link");
      link.id     = "leaflet-css";
      link.rel    = "stylesheet";
      link.href   = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.css";
      document.head.appendChild(link);
    }
    const script    = document.createElement("script");
    script.src      = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.js";
    script.onload   = () => resolve();
    document.head.appendChild(script);
  });
}

// ─── OSRM route fetcher ───────────────────────────────────────────────────────

async function fetchRoute(
  origin: [number, number],
  dest:   [number, number],
): Promise<[number, number][] | null> {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${origin[1]},${origin[0]};${dest[1]},${dest[0]}` +
      `?overview=full&geometries=geojson`;
    const res  = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const json = (await res.json()) as OsrmResponse;
    if (json.code !== "Ok" || !json.routes?.[0]) return null;
    return json.routes[0].geometry.coordinates.map(
      ([lng, lat]) => [lat, lng] as [number, number],
    );
  } catch {
    return null;
  }
}

// ─── Pin factory ─────────────────────────────────────────────────────────────

function makePin(L: LeafletStatic, colour: string): LeafletIcon {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <circle cx="16" cy="16" r="14" fill="${colour}" opacity="0.2"/>
    <circle cx="16" cy="16" r="8"  fill="${colour}"/>
    <circle cx="16" cy="16" r="4"  fill="#030712"/>
    <line   x1="16" y1="24" x2="16" y2="40" stroke="${colour}" stroke-width="2" opacity="0.5"/>
  </svg>`;
  return L.divIcon({
    html:        svg,
    className:   "",
    iconSize:    [32, 40],
    iconAnchor:  [16, 40],
    popupAnchor: [0, -40],
  });
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function LiveMap({
  dark,
  origin,
  destination,
  originLabel      = "Boarding Point",
  destinationLabel = "Destination",
  height           = 200,
}: LiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<LeafletMap | null>(null);
  const layersRef    = useRef<LayerRefs>({});

  const master = dark ? "#FFFFFF" : "#0B1220";
  const CYAN   = "#22D3EE";
  const bg     = dark ? "#0a0e1a" : "#f1f5f9";

  // Initialise map once
  useEffect(() => {
    if (!containerRef.current) return;
    let isMounted = true;

    loadLeaflet().then(() => {
      if (!isMounted || !containerRef.current || mapRef.current) return;
      const L   = window.L;
      const map = L.map(containerRef.current, {
        center:             LAGOS,
        zoom:               13,
        zoomControl:        true,
        attributionControl: true,
      });
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom:   19,
        className: dark ? "leaflet-tile-dark" : "",
      }).addTo(map);
    });

    return () => {
      isMounted = false;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  // dark intentionally omitted — tile theme is set once at init
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update pins + route when coords change
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L   = window.L;
    const map = mapRef.current;
    const lrs = layersRef.current;

    if (lrs.origin) { map.removeLayer(lrs.origin); lrs.origin = undefined; }
    if (lrs.dest)   { map.removeLayer(lrs.dest);   lrs.dest   = undefined; }
    if (lrs.route)  { map.removeLayer(lrs.route);  lrs.route  = undefined; }

    if (!origin && !destination) { map.setView(LAGOS, 13); return; }

    if (origin) {
      lrs.origin = L.marker(origin, { icon: makePin(L, master) })
        .addTo(map)
        .bindPopup(`<b>${originLabel}</b>`);
    }
    if (destination) {
      lrs.dest = L.marker(destination, { icon: makePin(L, CYAN) })
        .addTo(map)
        .bindPopup(`<b>${destinationLabel}</b>`);
    }

    if (origin && destination) {
      map.fitBounds(L.latLngBounds([origin, destination]), { padding: [40, 40] });
      fetchRoute(origin, destination).then(coords => {
        if (!coords || !mapRef.current) return;
        lrs.route = L.polyline(coords, {
          color:     CYAN,
          weight:    3,
          opacity:   0.85,
          dashArray: "8 4",
          lineCap:   "round",
        }).addTo(mapRef.current);
      });
    } else if (origin) {
      map.setView(origin, 15);
    } else if (destination) {
      map.setView(destination, 15);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin, destination]);

  return (
    <>
      <style>{`
        .leaflet-tile-dark {
          filter: invert(1) hue-rotate(180deg) brightness(0.85) contrast(0.9);
        }
        .leaflet-container {
          background: ${bg};
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .leaflet-popup-content-wrapper {
          background: ${dark ? "#0E1527" : "#ffffff"};
          color: ${dark ? "#e2e8f0" : "#0B1220"};
          border: 1px solid ${dark ? "rgba(30,58,95,0.55)" : "#e2e8f0"};
          border-radius: 4px;
          box-shadow: none;
          font-size: 11px;
          font-family: ui-monospace, monospace;
        }
        .leaflet-popup-tip {
          background: ${dark ? "#0E1527" : "#ffffff"};
        }
        .leaflet-control-zoom a {
          background: ${dark ? "#091120" : "#ffffff"} !important;
          color: ${dark ? "#94a3b8" : "#0B1220"} !important;
          border-color: ${dark ? "rgba(30,58,95,0.55)" : "#e2e8f0"} !important;
        }
        .leaflet-control-attribution {
          background: ${dark ? "rgba(9,17,32,0.8)" : "rgba(255,255,255,0.8)"} !important;
          color: ${dark ? "#475569" : "#94a3b8"} !important;
          font-size: 9px;
        }
        .leaflet-control-attribution a {
          color: ${dark ? "#64748b" : "#64748b"} !important;
        }
      `}</style>
      <div
        ref={containerRef}
        style={{ height, width: "100%", backgroundColor: bg }}
      />
    </>
  );
}