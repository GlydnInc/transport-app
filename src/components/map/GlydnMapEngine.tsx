// src/components/maps/GlydnMapEngine.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  lookupLocations,
  calculateRoute,
  type LocationResult,
  type RouteResult,
} from "@/server/services/geoRoutingService";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface PinState {
  location: LocationResult | null;
  query: string;
  suggestions: LocationResult[];
  loading: boolean;
  open: boolean;
}

type PinKey = "origin" | "destination";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const LAGOS_CENTER: [number, number] = [3.3792, 6.5244]; // [lng, lat]
const INITIAL_ZOOM = 12;

// Day/Night palette – zero pure-white in night mode
const PALETTE = {
  day: {
    routeLine: "#f59e0b",    // amber-500
    routeLineHalo: "#78350f", // amber-900
    pinOrigin: "#f59e0b",
    pinDestination: "#fbbf24", // amber-400
    searchBg: "rgba(255,255,255,0.97)",
    searchText: "#1e293b",
    searchBorder: "#f59e0b",
    suggestionHover: "#fef3c7",
  },
  night: {
    routeLine: "#f59e0b",       // amber-500 accent retained
    routeLineHalo: "#0f172a",   // slate-900
    pinOrigin: "#f59e0b",
    pinDestination: "#fbbf24",
    searchBg: "#090D16",        // obsidian base
    searchText: "#cbd5e1",      // slate-300 – no white
    searchBorder: "#334155",    // slate-700
    suggestionHover: "#1e293b", // slate-800
  },
} as const;

const ROUTE_SOURCE_ID = "glydn-route";
const ROUTE_LAYER_ID = "glydn-route-line";
const ROUTE_HALO_LAYER_ID = "glydn-route-halo";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function useDarkMode(): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return dark;
}

function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

function createPinElement(color: string, label: string): HTMLElement {
  const el = document.createElement("div");
  el.style.cssText = `
    width:32px;height:40px;cursor:pointer;position:relative;
  `;
  el.innerHTML = `
    <svg viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 10.627 14 24 16 24s16-13.373 16-24C32 7.163 24.837 0 16 0z"
            fill="${color}" />
      <circle cx="16" cy="16" r="6" fill="#090D16" />
      <text x="16" y="20" text-anchor="middle" font-size="8" font-family="monospace"
            fill="${color}" font-weight="700">${label}</text>
    </svg>
  `;
  return el;
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function GlydnMapEngine() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const originMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const isDark = useDarkMode();
  const theme = isDark ? PALETTE.night : PALETTE.day;

  const [origin, setOrigin] = useState<PinState>({
    location: null,
    query: "",
    suggestions: [],
    loading: false,
    open: false,
  });
  const [destination, setDestination] = useState<PinState>({
    location: null,
    query: "",
    suggestions: [],
    loading: false,
    open: false,
  });
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // Map initialisation
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: `https://api.maptiler.com/maps/${isDark ? "dataviz-dark" : "streets"}/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY ?? ""}`,
      center: LAGOS_CENTER,
      zoom: INITIAL_ZOOM,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      "bottom-right"
    );
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    map.on("load", () => {
      // Route source – empty initially
      map.addSource(ROUTE_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      // Halo layer (wider, darker, underneath)
      map.addLayer({
        id: ROUTE_HALO_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": theme.routeLineHalo,
          "line-width": 8,
          "line-opacity": 0.6,
        },
      });

      // Primary route line
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": theme.routeLine,
          "line-width": 4,
          "line-opacity": 1,
        },
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------------------------------------------------------------
  // Update route line colours when theme changes
  // -------------------------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (map.getLayer(ROUTE_LAYER_ID)) {
      map.setPaintProperty(ROUTE_LAYER_ID, "line-color", theme.routeLine);
    }
    if (map.getLayer(ROUTE_HALO_LAYER_ID)) {
      map.setPaintProperty(ROUTE_HALO_LAYER_ID, "line-color", theme.routeLineHalo);
    }
  }, [isDark, theme]);

  // -------------------------------------------------------------------------
  // Fetch suggestions (debounced)
  // -------------------------------------------------------------------------
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchSuggestions = useCallback(
    debounce((...args: unknown[]) => {
      const key = args[0] as PinKey;
      const query = args[1] as string;
      const setter = key === "origin" ? setOrigin : setDestination;
      if (query.length < 3) {
        setter((p) => ({ ...p, suggestions: [], loading: false }));
        return;
      }
      setter((p) => ({ ...p, loading: true }));
      lookupLocations(query)
        .then((results) => {
          setter((p) => ({ ...p, suggestions: results, loading: false, open: true }));
        })
        .catch(() => {
          setter((p) => ({ ...p, suggestions: [], loading: false }));
        });
    }, 350),
    []
  );

  // -------------------------------------------------------------------------
  // Select suggestion
  // -------------------------------------------------------------------------
  function selectSuggestion(key: PinKey, loc: LocationResult) {
    const setter = key === "origin" ? setOrigin : setDestination;
    setter({ location: loc, query: loc.displayName, suggestions: [], loading: false, open: false });

    // Place or move marker
    const map = mapRef.current;
    if (!map) return;

    if (key === "origin") {
      originMarkerRef.current?.remove();
      originMarkerRef.current = new maplibregl.Marker({
        element: createPinElement(theme.pinOrigin, "A"),
      })
        .setLngLat([loc.longitude, loc.latitude])
        .addTo(map);
    } else {
      destMarkerRef.current?.remove();
      destMarkerRef.current = new maplibregl.Marker({
        element: createPinElement(theme.pinDestination, "B"),
      })
        .setLngLat([loc.longitude, loc.latitude])
        .addTo(map);
    }
  }

  // -------------------------------------------------------------------------
  // Compute + draw route whenever both pins are set
  // -------------------------------------------------------------------------
  useEffect(() => {
    const originLoc = origin.location;
    const destLoc = destination.location;
    if (!originLoc || !destLoc) return;

    const map = mapRef.current;
    if (!map) return;

    setRouteError(null);
    setRouteLoading(true);

    const now = new Date();
    const hour = now.getHours();
    // Peak: 6-9am, 4-8pm
    const isPeak = (hour >= 6 && hour < 9) || (hour >= 16 && hour < 20);

    calculateRoute(
      { latitude: originLoc.latitude, longitude: originLoc.longitude },
      { latitude: destLoc.latitude, longitude: destLoc.longitude },
      isPeak
    )
      .then((result) => {
        setRoute(result);
        setRouteLoading(false);

        // Inject GeoJSON path into map source
        if (!map.getSource(ROUTE_SOURCE_ID)) return;
        (map.getSource(ROUTE_SOURCE_ID) as maplibregl.GeoJSONSource).setData({
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: result.path,
              },
            },
          ],
        });

        // Fit map bounds to route with padding
        const bounds = result.path.reduce(
          (b, coord) => b.extend(coord as [number, number]),
          new maplibregl.LngLatBounds(
            result.path[0] as [number, number],
            result.path[0] as [number, number]
          )
        );
        map.fitBounds(bounds, { padding: 80, maxZoom: 16 });
      })
      .catch((err: Error) => {
        setRouteError(err.message);
        setRouteLoading(false);
      });
  }, [origin.location, destination.location]);

  // -------------------------------------------------------------------------
  // Formatted route stats
  // -------------------------------------------------------------------------
  const distanceKm = route ? (route.distanceMeters / 1000).toFixed(1) : null;
  const durationMin = route ? Math.ceil(route.durationSeconds / 60) : null;

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  const overlayBg = theme.searchBg;
  const overlayText = theme.searchText;
  const overlayBorder = theme.searchBorder;
  const suggestionHover = theme.suggestionHover;

  return (
    <div className="relative w-full h-full min-h-[500px]" style={{ fontFamily: "monospace" }}>
      {/* Map canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

      {/* Search overlay */}
      <div
        className="absolute top-4 left-4 right-4 z-10 flex flex-col gap-2 max-w-md mx-auto"
      >
        {/* Origin input */}
        <SearchField
          pinKey="origin"
          placeholder="Pickup location…"
          value={origin.query}
          suggestions={origin.suggestions}
          loading={origin.loading}
          open={origin.open}
          overlayBg={overlayBg}
          overlayText={overlayText}
          overlayBorder={overlayBorder}
          suggestionHover={suggestionHover}
          accentColor={theme.pinOrigin}
          onChange={(q) => {
            setOrigin((p) => ({ ...p, query: q, open: q.length >= 3 }));
            fetchSuggestions("origin", q);
          }}
          onSelect={(loc) => selectSuggestion("origin", loc)}
          onClose={() => setOrigin((p) => ({ ...p, open: false }))}
        />

        {/* Destination input */}
        <SearchField
          pinKey="destination"
          placeholder="Drop-off location…"
          value={destination.query}
          suggestions={destination.suggestions}
          loading={destination.loading}
          open={destination.open}
          overlayBg={overlayBg}
          overlayText={overlayText}
          overlayBorder={overlayBorder}
          suggestionHover={suggestionHover}
          accentColor={theme.pinDestination}
          onChange={(q) => {
            setDestination((p) => ({ ...p, query: q, open: q.length >= 3 }));
            fetchSuggestions("destination", q);
          }}
          onSelect={(loc) => selectSuggestion("destination", loc)}
          onClose={() => setDestination((p) => ({ ...p, open: false }))}
        />

        {/* Route stats pill */}
        {routeLoading && (
          <div
            className="rounded-md px-4 py-2 text-xs text-center"
            style={{ background: overlayBg, color: overlayText, border: `1px solid ${overlayBorder}` }}
          >
            Calculating route…
          </div>
        )}
        {routeError && (
          <div
            className="rounded-md px-4 py-2 text-xs text-center"
            style={{ background: overlayBg, color: "#ef4444", border: "1px solid #ef4444" }}
          >
            {routeError}
          </div>
        )}
        {!routeLoading && !routeError && route && distanceKm && durationMin && (
          <div
            className="rounded-md px-4 py-2 text-xs flex justify-between items-center"
            style={{ background: overlayBg, color: overlayText, border: `1px solid ${overlayBorder}` }}
          >
            <span style={{ color: theme.routeLine, fontWeight: 700 }}>
              {distanceKm} km
            </span>
            <span>~{durationMin} min</span>
            <span style={{ color: theme.routeLine }}>
              ₦{(route.koboDurationSurchargeRate / 100).toFixed(2)}/min surcharge
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SearchField sub-component
// ---------------------------------------------------------------------------
interface SearchFieldProps {
  pinKey: PinKey;
  placeholder: string;
  value: string;
  suggestions: LocationResult[];
  loading: boolean;
  open: boolean;
  overlayBg: string;
  overlayText: string;
  overlayBorder: string;
  suggestionHover: string;
  accentColor: string;
  onChange: (q: string) => void;
  onSelect: (loc: LocationResult) => void;
  onClose: () => void;
}

function SearchField({
  pinKey,
  placeholder,
  value,
  suggestions,
  loading,
  open,
  overlayBg,
  overlayText,
  overlayBorder,
  suggestionHover,
  accentColor,
  onChange,
  onSelect,
  onClose,
}: SearchFieldProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative">
      <div
        className="flex items-center rounded-md px-3 py-2 gap-2"
        style={{
          background: overlayBg,
          border: `1px solid ${overlayBorder}`,
          boxShadow: "0 2px 12px rgba(0,0,0,0.25)",
        }}
      >
        {/* Pin label badge */}
        <span
          className="text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: accentColor, color: "#090D16" }}
        >
          {pinKey === "origin" ? "A" : "B"}
        </span>
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-sm font-mono"
          style={{ color: overlayText }}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTimeout(onClose, 150)}
        />
        {loading && (
          <span className="text-xs opacity-50" style={{ color: overlayText }}>
            …
          </span>
        )}
      </div>

      {/* Suggestions dropdown */}
      {open && suggestions.length > 0 && (
        <ul
          className="absolute left-0 right-0 mt-1 rounded-md overflow-hidden z-20"
          style={{
            background: overlayBg,
            border: `1px solid ${overlayBorder}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
            maxHeight: "220px",
            overflowY: "auto",
          }}
        >
          {suggestions.map((loc) => (
            <li
              key={loc.id}
              className="px-3 py-2 text-xs cursor-pointer font-mono truncate"
              style={{
                color: overlayText,
                background: hovered === loc.id ? suggestionHover : "transparent",
                borderBottom: `1px solid ${overlayBorder}20`,
              }}
              onMouseEnter={() => setHovered(loc.id)}
              onMouseLeave={() => setHovered(null)}
              onMouseDown={() => onSelect(loc)}
            >
              <span style={{ color: accentColor }} className="mr-2">•</span>
              {loc.displayName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}