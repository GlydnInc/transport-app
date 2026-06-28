"use client";

// src/components/map/LiveMap.tsx
// Leaflet CDN — OSM tiles with CSS dark filter for night mode
// Option-B colour tokens throughout — no cyan, no accent hue

import { useEffect, useRef } from "react";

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
interface LeafletBounds { _southWest?: unknown; }
interface LeafletIcon { _icon?: unknown; }
interface LeafletStatic {
  map: (el: HTMLElement, opts: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts: Record<string, unknown>) => LeafletLayer;
  marker: (latlng: [number, number], opts: { icon: LeafletIcon }) => LeafletLayer;
  polyline: (coords: [number, number][], opts: Record<string, unknown>) => LeafletLayer;
  latLngBounds: (points: [number, number][]) => LeafletBounds;
  divIcon: (opts: { html: string; className: string; iconSize: [number, number]; iconAnchor: [number, number]; popupAnchor: [number, number]; }) => LeafletIcon;
}
declare global { interface Window { L: LeafletStatic; } }

export interface LiveMapProps {
  dark:              boolean;
  origin:            [number, number] | null;
  destination:       [number, number] | null;
  originLabel?:      string;
  destinationLabel?: string;
  height?:           number;
}
interface LayerRefs { origin?: LeafletLayer; dest?: LeafletLayer; route?: LeafletLayer; }
interface OsrmGeoJsonCoord extends Array<number> { 0: number; 1: number; }
interface OsrmRoute { geometry: { coordinates: OsrmGeoJsonCoord[] }; }
interface OsrmResponse { code: string; routes?: OsrmRoute[]; }

const LAGOS: [number, number] = [6.5244, 3.3792];

// Option-B pins — master (#f1f5f9 night / #020617 day) and dest (#64748b/#475569)
// Route line: #334155 (border token) — no accent hue
const ROUTE_COLOUR = "#334155";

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
    const script  = document.createElement("script");
    script.src    = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.js";
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
}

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
  } catch { return null; }
}

function makePin(L: LeafletStatic, colour: string): LeafletIcon {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
    <circle cx="14" cy="14" r="12" fill="${colour}" opacity="0.15"/>
    <circle cx="14" cy="14" r="7"  fill="${colour}"/>
    <circle cx="14" cy="14" r="3"  fill="#0f172a"/>
    <line   x1="14" y1="21" x2="14" y2="36" stroke="${colour}" stroke-width="1.5" opacity="0.4"/>
  </svg>`;
  return L.divIcon({ html: svg, className: "", iconSize: [28, 36], iconAnchor: [14, 36], popupAnchor: [0, -36] });
}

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

  // Option-B tokens
  const masterPin = dark ? "#f1f5f9" : "#020617";
  const destPin   = dark ? "#64748b" : "#475569";
  const bg        = dark ? "#0f172a" : "#f8fafc";

  useEffect(() => {
    if (!containerRef.current) return;
    let isMounted = true;

    loadLeaflet().then(() => {
      if (!isMounted || !containerRef.current || mapRef.current) return;
      const L   = window.L;
      const map = L.map(containerRef.current, {
        center: LAGOS, zoom: 13, zoomControl: true, attributionControl: true,
      });
      mapRef.current = map;

      // Dark mode: CartoDB Dark Matter (true dark tiles, no blue tint)
      // Light mode: CartoDB Positron (clean light tiles)
      const tileUrl = dark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

      L.tileLayer(tileUrl, {
        attribution: "GLYDNMAP",
        maxZoom: 19,
        subdomains: "abcd",
      }).addTo(map);
    });

    return () => {
      isMounted = false;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark]); // re-init on dark toggle so tile URL updates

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
      lrs.origin = L.marker(origin, { icon: makePin(L, masterPin) })
        .addTo(map).bindPopup(`<b>${originLabel}</b>`);
    }
    if (destination) {
      lrs.dest = L.marker(destination, { icon: makePin(L, destPin) })
        .addTo(map).bindPopup(`<b>${destinationLabel}</b>`);
    }

    if (origin && destination) {
      map.fitBounds(L.latLngBounds([origin, destination]), { padding: [40, 40] });
      fetchRoute(origin, destination).then(coords => {
        if (!coords || !mapRef.current) return;
        lrs.route = L.polyline(coords, {
          color:   ROUTE_COLOUR,
          weight:  3,
          opacity: 0.9,
          lineCap: "round",
        }).addTo(mapRef.current);
      });
    } else if (origin) {
      map.setView(origin, 15);
    } else if (destination) {
      map.setView(destination, 15);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin, destination, dark]);

  return (
    <>
      <style>{`
        .leaflet-container {
          background: ${bg};
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .leaflet-popup-content-wrapper {
          background: ${dark ? "#1e293b" : "#ffffff"};
          color: ${dark ? "#f1f5f9" : "#020617"};
          border: 1px solid ${dark ? "#334155" : "#e2e8f0"};
          border-radius: 4px;
          box-shadow: none;
          font-size: 11px;
          font-family: ui-monospace, monospace;
        }
        .leaflet-popup-tip { background: ${dark ? "#1e293b" : "#ffffff"}; }
        .leaflet-control-zoom a {
          background: ${dark ? "#1e293b" : "#ffffff"} !important;
          color: ${dark ? "#94a3b8" : "#020617"} !important;
          border-color: ${dark ? "#334155" : "#e2e8f0"} !important;
        }
        .leaflet-control-attribution {
          background: ${dark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.85)"} !important;
          color: ${dark ? "#475569" : "#94a3b8"} !important;
          font-size: 9px;
        }
        .leaflet-control-attribution a { color: ${dark ? "#64748b" : "#64748b"} !important; }
      `}</style>
      <div ref={containerRef} style={{ height, width: "100%", backgroundColor: bg }} />
    </>
  );
}