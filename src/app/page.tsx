"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { WORLD_CITIES, WORLD_LANGUAGES } from "@/lib/services/geoData";

type TripMode = "one-way" | "round";
type RouteType = "curvy" | "linear" | "mixed";

// ─── 1. THE LOGO: "GLYDN" (Updated Typography & Night Color Specifications) ───
function GlydnWordmark({ isDarkMode }: { isDarkMode: boolean }) {
  const brandColor = isDarkMode ? "#94a3b8" : "#020617";
  
  return (
    <div className="inline-flex items-center shrink-0">
      <svg 
        viewBox="0 0 160 32" 
        className="h-7 w-auto select-none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <text
          x="0"
          y="26"
          fill={brandColor}
          style={{
            fontFamily: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
            fontWeight: 900,
            fontSize: '30px',
            letterSpacing: '0.2em'
          }}
        >
          GLYDN
        </text>
      </svg>
    </div>
  );
}

// ─── SVG ICON COMPONENTS ─────────────────────────────────────────────────────
function PinIcon() {
  return (
    <svg className="w-2.5 h-3 text-red-500 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}

function LocationDotIcon({ isMoving }: { isMoving?: boolean }) {
  return (
    <svg className={`w-3.5 h-3.5 ${isMoving ? "text-emerald-500" : "text-blue-500"} shrink-0 animate-pulse`} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="8" fillOpacity="0.3" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z" />
    </svg>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-3 h-3"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="5" />
      <path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

// ─── SEARCH DROPDOWN INTERFACE ENGINE ────────────────────────────────────────
interface SearchDropdownProps {
  items: string[];
  selected: string;
  onSelect: (v: string) => void;
  placeholder: string;
  isDarkMode: boolean;
  align?: "left" | "right";
  trigger: React.ReactNode;
}

function SearchDropdown({ items, selected, onSelect, placeholder, isDarkMode, align = "left", trigger }: SearchDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = items.filter(i => i.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen(o => !o); setQuery(""); }} className="flex items-center outline-none">
        {trigger}
      </button>
      {open && (
        <div
          className={`absolute top-full mt-2 w-56 border z-[100000] shadow-2xl rounded-sm ${align === "right" ? "right-0" : "left-0"}`}
          style={{
            backgroundColor: isDarkMode ? "#090D16" : "#FFFFFF",
            borderColor: isDarkMode ? "#1E293B" : "#E2E8F0"
          }}
        >
          <div className="p-2 border-b" style={{ borderColor: isDarkMode ? "#1E293B" : "#E2E8F0" }}>
            <input
              autoFocus
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={placeholder}
              style={{ color: isDarkMode ? "#FFFFFF" : "#020617" }}
              className="w-full text-xs p-2 bg-transparent outline-none placeholder-slate-500"
            />
          </div>
          <ul className="max-h-52 overflow-y-auto m-0 p-0 list-none">
            {filtered.length === 0 && <li className="px-3 py-2 text-xs text-slate-500">No results</li>}
            {filtered.map(item => (
              <li key={item}>
                <button
                  onClick={() => { onSelect(item); setOpen(false); }}
                  style={{
                    color: selected === item ? (isDarkMode ? "#020617" : "#FFFFFF") : (isDarkMode ? "#94A3B8" : "#64748B"),
                    backgroundColor: selected === item ? (isDarkMode ? "#FFFFFF" : "#020617") : "transparent"
                  }}
                  className="w-full text-left text-xs px-3 py-2 transition-colors hover:opacity-80 outline-none"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── ROUTE OPTION DROPDOWN ENGINE ───────────────────────────────────────────
interface RouteDropdownProps {
  isDarkMode: boolean;
  routeType: RouteType | null;
  setRouteType: (r: RouteType) => void;
}

function RouteDropdown({ isDarkMode, routeType, setRouteType }: RouteDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const options: RouteType[] = ["curvy", "linear", "mixed"];

  const btnBg = isDarkMode ? "#FFFFFF" : "#020617";
  const btnText = isDarkMode ? "#020617" : "#FFFFFF";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ backgroundColor: btnBg, color: btnText }}
        className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest px-3 py-1.5 rounded-sm transition-all hover:opacity-95 outline-none"
      >
        {routeType ?? "Select Route"}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          className="absolute left-0 top-full mt-1 w-32 border z-[100000] shadow-xl rounded-sm"
          style={{
            backgroundColor: isDarkMode ? "#090D16" : "#FFFFFF",
            borderColor: isDarkMode ? "#1E293B" : "#E2E8F0"
          }}
        >
          {options.map(opt => (
            <button
              key={opt}
              onClick={() => { setRouteType(opt); setOpen(false); }}
              style={{
                color: routeType === opt ? (isDarkMode ? "#020617" : "#FFFFFF") : (isDarkMode ? "#94A3B8" : "#64748B"),
                backgroundColor: routeType === opt ? (isDarkMode ? "#FFFFFF" : "#020617") : "transparent"
              }}
              className="w-full text-left text-[10px] font-mono uppercase tracking-widest px-3 py-2 transition-colors hover:opacity-80 outline-none"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── CARTOGRAPHY ENGINE: REAL-TIME POSITION MAPPING SURFACE ─────────────────
function EmbeddedMapContainer({ isDarkMode }: { isDarkMode: boolean }) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isMoving, setIsMoving] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    let mapInstance: any = null;

    import("maplibre-gl").then((maplibregl) => {
      if (!mapContainerRef.current) return;
      
      mapInstance = new maplibregl.Map({
        container: mapContainerRef.current,
        style: isDarkMode
          ? "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
          : "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
        center: [3.3792, 6.5244],
        zoom: 12,
        attributionControl: false
      });

      mapInstance.on("load", () => {
        const routeCoordinates = [
          [3.3592, 6.5044],
          [3.3650, 6.5150],
          [3.3740, 6.5200],
          [3.3792, 6.5244]
        ];

        mapInstance.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: routeCoordinates
            }
          }
        });

        mapInstance.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": isDarkMode ? "#38bdf8" : "#0284c7",
            "line-width": 4
          }
        });
      });
    });

    const movementInterval = setInterval(() => {
      setIsMoving(prev => !prev);
    }, 4000);

    return () => {
      if (mapInstance) mapInstance.remove();
      clearInterval(movementInterval);
    };
  }, [isDarkMode]);

  return (
    <div
      className="w-full h-44 border rounded-sm relative overflow-hidden"
      style={{
        borderColor: isDarkMode ? "#1E293B" : "#E2E8F0",
        backgroundColor: isDarkMode ? "#020617" : "#F8FAFC"
      }}
    >
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
      
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 z-10">
        <div className="flex justify-between items-start">
          <div className="bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-sm flex items-center gap-1 border border-slate-700">
            <LocationDotIcon isMoving={false} />
            <span className="text-[9px] font-mono uppercase text-white tracking-wider px-1">Pickup Point</span>
          </div>
          
          <div className="bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-sm flex items-center gap-1 border border-slate-700">
            <LocationDotIcon isMoving={isMoving} />
            <span className="text-[9px] font-mono uppercase text-white tracking-wider px-1">
              {isMoving ? "ON THE GO" : "STATIONARY"}
            </span>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-sm flex items-center gap-1 border border-slate-700">
            <PinIcon />
            <span className="text-[9px] font-mono uppercase text-white tracking-wider px-1">Drop-Off</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN BRAND PLATFORM INTERFACE VIEWPORT ──────────────────────────────────
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentCity, setCurrentCity] = useState("Lagos");
  const [language, setLanguage] = useState("English");
  const [tripMode, setTripMode] = useState<TripMode | null>(null);
  const [routeType, setRouteType] = useState<RouteType | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const dark = stored !== null ? stored === "dark" : true;
    setIsDarkMode(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const data = await res.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || "Lagos";
        setCurrentCity(city);
      } catch { /* Fallback handling */ }
    });
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  const d = isDarkMode;

  const canvasBg       = d ? "#0f172a" : "#F8FAFC";
  const textPrimary    = d ? "#FFFFFF" : "#020617";
  const actionBtnBg    = d ? "#FFFFFF" : "#020617";
  const actionBtnText  = d ? "#020617" : "#FFFFFF";
  const secondaryBorder= d ? "#1E293B" : "#E2E8F0";
  const secondaryText  = d ? "#94A3B8" : "#64748B";
  const preciselyColor = d ? "#475569" : "#64748B";
  const sublineColor   = d ? "#475569" : "#64748B";

  return (
    <div
      className="min-h-screen font-sans antialiased transition-colors duration-200 w-full overflow-x-hidden flex flex-col justify-between"
      style={{ backgroundColor: canvasBg, color: textPrimary }}
    >
      <header
        className="fixed top-0 left-0 right-0 h-auto py-4 md:h-24 border-b z-[99999] backdrop-blur-[12px] transition-colors duration-200"
        style={{
          backgroundColor: d ? "#090D16" : "#FFFFFF",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between relative">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full md:w-auto md:ml-auto">
            <SearchDropdown
              items={WORLD_CITIES}
              selected={currentCity}
              onSelect={setCurrentCity}
              placeholder="Search city..."
              isDarkMode={d}
              align="right"
              trigger={
                <span
                  style={{ color: secondaryText }}
                  className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest font-bold px-2 py-1"
                >
                  {currentCity}
                  <ChevronDown />
                </span>
              }
            />

            <SearchDropdown
              items={WORLD_LANGUAGES}
              selected={language}
              onSelect={setLanguage}
              placeholder="Search language..."
              isDarkMode={d}
              align="right"
              trigger={
                <span
                  style={{ borderColor: secondaryBorder, color: secondaryText }}
                  className="p-2 border flex items-center bg-transparent rounded-sm transition-all hover:opacity-80"
                >
                  <GlobeIcon />
                </span>
              }
            />

            <button
              onClick={toggleTheme}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="p-2 border bg-transparent rounded-sm transition-all hover:opacity-80 outline-none"
              aria-label="Toggle Theme"
            >
              {d ? <SunIcon /> : <MoonIcon />}
            </button>

            <div className="hidden md:flex items-center gap-2 sm:gap-3">
              <a
                href="/dashboard"
                style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                className="px-4 py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 shadow-sm"
              >
                Rider
              </a>
              <a
                href="/driver"
                style={{ borderColor: secondaryBorder, color: secondaryText }}
                className="px-4 py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-80"
              >
                Driver
              </a>
            </div>

            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ color: secondaryText, borderColor: secondaryBorder }}
              className="flex md:hidden flex-col justify-center items-center gap-1 w-8 h-8 border bg-transparent rounded-sm outline-none cursor-pointer shrink-0"
              aria-label="Toggle Menu"
            >
              <span className={`h-0.5 w-3.5 bg-current transform transition duration-200 ${menuOpen ? "rotate-45 translate-y-1" : ""}`} />
              <span className={`h-0.5 w-3.5 bg-current transition duration-200 ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-3.5 bg-current transform transition duration-200 ${menuOpen ? "-rotate-45 -translate-y-1" : ""}`} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div 
            style={{
              backgroundColor: d ? "#1E293B" : "#FFFFFF",
              borderColor: secondaryBorder
            }}
            className="absolute top-14 right-4 w-32 border rounded-sm flex flex-col p-1.5 gap-1.5 md:hidden shadow-xl z-[99999]"
          >
            <a
              href="/dashboard"
              onClick={() => setMenuOpen(false)}
              style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
              className="w-full text-center py-1.5 font-bold text-[10px] uppercase tracking-widest rounded-xs transition-all shadow-xs"
            >
              Rider
            </a>
            <a
              href="/driver"
              onClick={() => setMenuOpen(false)}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="w-full text-center py-1.5 border font-bold text-[10px] uppercase tracking-widest rounded-xs transition-all"
            >
              Driver
            </a>
          </div>
        )}
      </header>

      <div className="h-32 md:h-24" />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full flex-1">
        <div className="lg:col-span-7 space-y-5 text-left pl-0">
          <span
            style={{ color: sublineColor }}
            className="text-[10px] sm:text-[11px] font-bold tracking-[0.25em] uppercase block leading-none"
          >
            GLIDE IN A FLIGHT-STYLE RIDE
          </span>

          <h1
            style={{ color: textPrimary }}
            className="text-[38px] xs:text-[44px] lg:text-[62px] font-black tracking-tighter uppercase leading-[1.05]"
          >
            YOUR TRIP,<br />
            <span style={{ color: preciselyColor }}>PRECISELY</span><br />
            ROUTED
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "0.22em",
                height: "0.22em",
                background: d ? preciselyColor : "#020617",
                marginLeft: "0.08em",
                marginBottom: "0.05em",
                verticalAlign: "baseline",
              }}
            />
          </h1>

          <p style={{ color: secondaryText }} className="text-xs sm:text-sm md:text-base font-medium leading-relaxed max-w-xl">
            PRE-BOOK YOUR LUXURY, TRACK YOUR JOURNEY.
          </p>
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
          <div className="relative pt-8 w-full max-w-[420px]">
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-1 pb-2">
              <span style={{ color: d ? "#475569" : "#64748B" }} className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-bold">
                <PinIcon />
                {currentCity}
              </span>
              <SearchDropdown
                items={WORLD_CITIES}
                selected={currentCity}
                onSelect={setCurrentCity}
                placeholder="Search city..."
                isDarkMode={d}
                align="right"
                trigger={
                  <span
                    style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                    className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-sm font-bold transition-all hover:opacity-90"
                  >
                    City
                    <ChevronDown className="w-2.5 h-2.5" />
                  </span>
                }
              />
            </div>

            <div
              className="w-full rounded-sm p-5 sm:p-8 border transition-colors duration-200"
              style={{
                background: d ? "#090D16" : "#FFFFFF",
                borderColor: secondaryBorder
              }}
            >
              <div className="space-y-4">
                <div
                  className="w-full flex items-center border p-0.5 rounded-sm"
                  style={{ borderColor: secondaryBorder }}
                >
                  {(["one-way", "round"] as TripMode[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => {
                        setTripMode(mode);
                        setRouteType(null);
                      }}
                      style={{
                        backgroundColor: tripMode === mode ? actionBtnBg : "transparent",
                        color: tripMode === mode ? actionBtnText : secondaryText,
                        borderColor: tripMode === mode ? actionBtnBg : secondaryBorder
                      }}
                      className="flex-1 text-center py-2 text-[11px] uppercase tracking-widest font-bold border rounded-sm transition-all outline-none"
                    >
                      {mode === "one-way" ? "One-Way" : "Round"}
                    </button>
                  ))}
                </div>

                {tripMode !== null && (
                  <div className="flex items-center gap-3 py-1 transition-all animate-fadeIn">
                    <RouteDropdown isDarkMode={d} routeType={routeType} setRouteType={setRouteType} />
                  </div>
                )}

                {tripMode !== null && routeType !== null && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      style={{ borderColor: secondaryBorder, color: textPrimary }}
                      className="w-full text-[11px] font-mono px-3 py-2 bg-transparent border rounded-sm outline-none uppercase"
                    />
                    <input
                      type="time"
                      style={{ borderColor: secondaryBorder, color: textPrimary }}
                      className="w-full text-[11px] font-mono px-3 py-2 bg-transparent border rounded-sm outline-none uppercase"
                    />
                  </div>
                )}

                <div>
                  <label style={{ color: d ? "#475569" : "#64748B" }} className="block text-[10px] font-mono uppercase tracking-wider mb-1">Pickup location</label>
                  <input
                    type="text"
                    placeholder="Enter departure point..."
                    style={{ borderColor: secondaryBorder, color: textPrimary }}
                    className="w-full text-xs py-3 px-4 border rounded-sm bg-transparent outline-none placeholder-slate-500"
                  />
                </div>

                <EmbeddedMapContainer isDarkMode={d} />

                <div>
                  <label style={{ color: d ? "#475569" : "#64748B" }} className="block text-[10px] font-mono uppercase tracking-wider mb-1">Drop-off point</label>
                  <input
                    type="text"
                    placeholder="Enter destination..."
                    style={{ borderColor: secondaryBorder, color: textPrimary }}
                    className="w-full text-xs py-3 px-4 border rounded-sm bg-transparent outline-none placeholder-slate-500"
                  />
                </div>

                <button
                  style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                  className="w-full py-3.5 text-xs font-black uppercase tracking-widest rounded-sm transition-all hover:opacity-90 outline-none"
                >
                  BOOK A RIDE
                </button>

                <div className="flex items-center gap-3" style={{ color: secondaryBorder }}>
                  <span className="flex-1 h-px bg-current" />
                  <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-widest">account</span>
                  <span className="flex-1 h-px bg-current" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="/login"
                    style={{ borderColor: secondaryBorder, color: secondaryText }}
                    className="text-center py-2.5 text-[10px] font-bold uppercase tracking-widest border rounded-sm transition-all hover:opacity-80"
                  >
                    Log In
                  </a>
                  <a
                    href="/register"
                    style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                    className="text-center py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all hover:opacity-90"
                  >
                    Register
                  </a>
                </div>

                {/* == INTEGRATED SYSTEM METRICS STATUS PANEL FROM OPTION 2 == */}
                <div 
                  className="mt-4 pt-4 border-t font-mono text-[10px] flex justify-between items-center transition-colors duration-200"
                  style={{ borderColor: secondaryBorder, color: d ? "#475569" : "#94A3B8" }}
                >
                  <span>SPATIAL MATRIX: VINCENTY ENFORCED</span>
                  <span className="text-emerald-500 animate-pulse">● CORE ONLINE</span>
                </div>

              </div>
            </div>
          </div>
        </div>
      </main>

      <footer
        className="border-t transition-colors duration-200 mt-12"
        style={{
          backgroundColor: d ? "#090D16" : "#FFFFFF",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-2 space-y-3">
              <GlydnWordmark isDarkMode={d} />
              <p style={{ color: secondaryText }} className="text-[11px] font-mono leading-relaxed max-w-xs lowercase tracking-wide">
                premium transportation, crisp ride, social connectivity, and smart experience.
              </p>
            </div>

            <div>
              <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black truncate">Company</h4>
              <ul style={{ color: secondaryText }} className="text-[11px] sm:text-xs space-y-2 font-mono m-0 p-0 list-none mt-3">
                <li><a href="/about" className="transition hover:opacity-80 block py-0.5">About</a></li>
                <li><a href="/fleet" className="transition hover:opacity-80 block py-0.5">Fleet</a></li>
                <li><a href="/services" className="transition hover:opacity-80 block py-0.5">Services</a></li>
                <li><a href="/careers" className="transition hover:opacity-80 block py-0.5">Careers</a></li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black truncate">Contact</h4>
              <ul style={{ color: secondaryText }} className="text-[11px] sm:text-xs space-y-2 font-mono m-0 p-0 list-none mt-3">
                <li className="py-0.5">
                  <a 
                    href="mailto:support@glydn.live" 
                    className="transition hover:opacity-80 font-medium underline underline-offset-4 decoration-slate-500/30"
                  >
                    Support
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black truncate">Policy</h4>
              <ul style={{ color: secondaryText }} className="text-[11px] sm:text-xs space-y-2 font-mono m-0 p-0 list-none mt-3">
                <li><a href="/privacy" className="transition hover:opacity-80 block py-0.5">Privacy</a></li>
                <li><a href="/data" className="transition hover:opacity-80 block py-0.5">Data</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: secondaryBorder }}>
            <p style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono m-0">
              © {new Date().getFullYear()} GLYDN. All rights reserved.
            </p>
            
            <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider">
              <a href="/dashboard" className="transition-colors hover:opacity-80 font-bold" style={{ color: secondaryText }}>
                Rider
              </a>
              <a href="/driver" className="transition-colors hover:opacity-80 font-bold" style={{ color: secondaryText }}>
                Driver
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}