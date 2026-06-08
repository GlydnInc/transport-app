"use client";

// src/components/map/BookingMap.tsx
// Real-time MapLibre GL map for booking panel.
// MapTiler dataviz-dark/light style. Geocode markers + direction line.
// NEVER #F2990A. Boarding = slate marker. Destination = cyan marker.

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

interface BookingMapProps {
  dark:          boolean;
  boardingLat?:  number;
  boardingLng?:  number;
  destLat?:      number;
  destLng?:      number;
  boardingLabel: string;
  destLabel:     string;
}

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? "";

// Lagos center default
const DEFAULT_CENTER: [number, number] = [3.3792, 6.5244];
const DEFAULT_ZOOM = 12;

// Slug for direction route source/layer
const ROUTE_SOURCE = "glydn-route";
const ROUTE_LAYER  = "glydn-route-line";

export default function BookingMap({
  dark,
  boardingLat, boardingLng,
  destLat, destLng,
  boardingLabel, destLabel,
}: BookingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<maplibregl.Map | null>(null);
  const boardMarker  = useRef<maplibregl.Marker | null>(null);
  const destMarker   = useRef<maplibregl.Marker | null>(null);

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const styleUrl = dark
      ? `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${MAPTILER_KEY}`
      : `https://api.maptiler.com/maps/dataviz/style.json?key=${MAPTILER_KEY}`;

    const map = new maplibregl.Map({
      container:          containerRef.current,
      style:              styleUrl,
      center:             DEFAULT_CENTER,
      zoom:               DEFAULT_ZOOM,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    map.addControl(new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
    }), "top-right");
    map.addControl(new maplibregl.ScaleControl(), "bottom-left");

    map.on("load", () => {
      // Route line source (empty initially)
      map.addSource(ROUTE_SOURCE, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id:     ROUTE_LAYER,
        type:   "line",
        source: ROUTE_SOURCE,
        paint: {
          "line-color":   "#22D3EE",
          "line-width":   3,
          "line-opacity": 0.85,
          "line-dasharray": [2, 1],
        },
      });
    });

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap style when dark mode changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const styleUrl = dark
      ? `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${MAPTILER_KEY}`
      : `https://api.maptiler.com/maps/dataviz/style.json?key=${MAPTILER_KEY}`;
    map.setStyle(styleUrl);
  }, [dark]);

  // Helper: create SVG marker element
  function makeDotEl(color: string): HTMLElement {
    const el = document.createElement("div");
    el.style.cssText = `width:14px;height:14px;cursor:pointer;`;
    el.innerHTML = `<svg viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7" cy="7" r="6" fill="${color}" opacity="0.9"/>
      <circle cx="7" cy="7" r="3" fill="#030712"/>
      <circle cx="7" cy="7" r="11" fill="${color}" opacity="0.2"/>
    </svg>`;
    return el;
  }

  // Update boarding marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (boardMarker.current) { boardMarker.current.remove(); boardMarker.current = null; }

    if (boardingLat !== undefined && boardingLng !== undefined) {
      const el = makeDotEl(dark ? "#cbd5e1" : "#0b1220");
      const popup = new maplibregl.Popup({ offset: 16, closeButton: false })
        .setText(boardingLabel || "Boarding Point");
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([boardingLng, boardingLat])
        .setPopup(popup)
        .addTo(map);
      boardMarker.current = marker;
      map.flyTo({ center: [boardingLng, boardingLat], zoom: 13, duration: 800 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardingLat, boardingLng, boardingLabel]);

  // Update destination marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (destMarker.current) { destMarker.current.remove(); destMarker.current = null; }

    if (destLat !== undefined && destLng !== undefined) {
      const el = makeDotEl("#22D3EE");
      const popup = new maplibregl.Popup({ offset: 16, closeButton: false })
        .setText(destLabel || "Destination");
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([destLng, destLat])
        .setPopup(popup)
        .addTo(map);
      destMarker.current = marker;
    }

    // Draw straight line when both points known; full routing API can be wired later
    if (boardingLat !== undefined && boardingLng !== undefined &&
        destLat     !== undefined && destLng     !== undefined) {
      const map2 = mapRef.current;
      if (!map2 || !map2.getSource(ROUTE_SOURCE)) return;

      (map2.getSource(ROUTE_SOURCE) as maplibregl.GeoJSONSource).setData({
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: [
              [boardingLng, boardingLat],
              [destLng,     destLat],
            ],
          },
        }],
      });

      // Fit both markers in view
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend([boardingLng, boardingLat]);
      bounds.extend([destLng,     destLat]);
      map2.fitBounds(bounds, { padding: 48, duration: 1000 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destLat, destLng, destLabel, boardingLat, boardingLng]);

  return (
    <div className="relative w-full rounded-sm border overflow-hidden"
      style={{ height: "220px", borderColor: dark ? "#1e3a5f" : "#e2e8f0" }}>
      <div ref={containerRef} className="w-full h-full"/>
      {/* Telemetry tag */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 pointer-events-none z-10">
        <span className="font-mono text-[8px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-sm border"
          style={{
            color:           "#22D3EE",
            borderColor:     "rgba(34,211,238,0.3)",
            backgroundColor: dark ? "rgba(10,14,26,0.85)" : "rgba(241,245,249,0.9)",
          }}>
          TRACK GLYDN // RUNTIME ACTIVE
        </span>
      </div>
    </div>
  );
}
