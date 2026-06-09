"use client";

// src/app/page.tsx
// CANONICAL — June 8 2026
// COLOUR LAW:
//   Night: canvas #030712 | surface #0E1527 | card #091120
//          master text/cta-bg = #FFFFFF | logo = #94A3B8
//   Day:   canvas #F8FAFC | surface #FFFFFF | card #FFFFFF
//          master text/cta-bg = #0B1220 | logo = #020617
// BANNED: #F2990A and every amber/orange/yellow variant — NEVER in UI
// LOGO: pure wordmark <text>GLYDN</text> only — NO wing-path, NO circles
// MAP: real Leaflet + OpenStreetMap — full streets, landmarks, routing, live pins
// CTA: night bg=#FFFFFF text=#0B1220 | day bg=#0B1220 text=#F8FAFC
// Active tab: night bg=#FFFFFF text=#0B1220 | day bg=#0B1220 text=#F8FAFC
// RESERVE A CRUISE = rounded-none | booking card = rounded-sm border
// Header: SHANGISHA + Globe + theme + Cruiser + Operator (no About/Services/Clique)
// Footer: 5 cols = Brand | Platform | Company | Contact | Policy

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

// ─── TYPES ────────────────────────────────────────────────────────────────────

type JourneyMode = "one-way" | "round";
type RouteStyle  = "LINEAR" | "CURVY" | "MIXED";
type LangCode    = "en" | "yo" | "ha" | "ig";

export interface GeoResult {
  place_name: string;
  lat: number;
  lng: number;
}

interface City {
  name: string;
  lat:  number;
  lng:  number;
}

const CITIES: City[] = [
  { name: "Lagos",         lat: 6.5244,  lng: 3.3792 },
  { name: "Abuja",         lat: 9.0579,  lng: 7.4951 },
  { name: "Ibadan",        lat: 7.3775,  lng: 3.9470 },
  { name: "Kano",          lat: 12.0022, lng: 8.5919 },
  { name: "Port Harcourt", lat: 4.8156,  lng: 7.0498 },
];

const LANGS: { code: LangCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "yo", label: "Yorùbá"  },
  { code: "ha", label: "Hausa"   },
  { code: "ig", label: "Igbo"    },
];

// Logo download — SVG/PNG/JPG at 3000×600 (horizontal wordmark)
// ALL colours use master (never amber/orange)
function LogoDownloadPanel({ dark, master, muted, bd }: {
  dark: boolean; master: string; muted: string; bd: string;
}) {
  function buildSVG(ink: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 560" width="3000" height="560"><text x="0" y="500" font-family="ui-sans-serif,system-ui,sans-serif" font-weight="900" font-size="520" fill="${ink}" letter-spacing="60">GLYDN</text></svg>`;
  }

  async function download(fmt: "svg" | "png" | "jpg") {
    const ink = dark ? "#94A3B8" : "#020617";
    const svg = buildSVG(ink);
    if (fmt === "svg") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      a.download = `glydn-logo-${dark ? "night" : "day"}.svg`;
      a.click(); return;
    }
    const img    = new Image();
    const url    = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    img.onload   = () => {
      const c   = document.createElement("canvas");
      c.width   = 3000; c.height = 560;
      const ctx = c.getContext("2d")!;
      if (fmt === "jpg") { ctx.fillStyle = dark ? "#030712" : "#F8FAFC"; ctx.fillRect(0, 0, 3000, 560); }
      ctx.drawImage(img, 0, 0);
      const a   = document.createElement("a");
      a.href    = c.toDataURL(fmt === "png" ? "image/png" : "image/jpeg", 1.0);
      a.download = `glydn-logo-${dark ? "night" : "day"}.${fmt}`;
      a.click(); URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {(["svg", "png", "jpg"] as const).map(fmt => (
        <button key={fmt} onClick={() => download(fmt)}
          className="inline-flex items-center gap-1.5 px-3 py-1 border font-mono text-[9px] uppercase tracking-widest transition-opacity hover:opacity-70"
          style={{ borderColor: bd, color: muted }}>
          <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 12l-4-4h2.5V3h3v5H12L8 12z"/>
            <rect x="2" y="13" width="12" height="1.5"/>
          </svg>
          {fmt.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// ─── LOGO — pure wordmark, exact canonical SVG ────────────────────────────────

function GlydnLogo({ dark, className = "" }: { dark: boolean; className?: string }) {
  const ink = dark ? "#94A3B8" : "#020617";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 300 56"
      className={className}
      aria-label="GLYDN"
      role="img"
    >
      <text
        x="0"
        y="50"
        fontFamily="ui-sans-serif,system-ui,-apple-system,sans-serif"
        fontWeight="900"
        fontSize="52"
        fill={ink}
        letterSpacing="0.12em"
      >
        GLYDN
      </text>
    </svg>
  );
}

// ─── INLINE SVG ICONS — zero library deps ────────────────────────────────────

const Icons = {
  Sun: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1"  x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  ),
  Moon: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
    </svg>
  ),
  Globe: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
    </svg>
  ),
  Pin: () => (
    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  ),
  Spinner: () => (
    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
    </svg>
  ),
  ChevronDown: () => (
    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
    </svg>
  ),
  Apple: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  ),
  Android: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.523 15.341c-.606 0-1.099-.492-1.099-1.099s.493-1.099 1.099-1.099 1.099.492 1.099 1.099-.492 1.099-1.099 1.099m-11.046 0c-.606 0-1.099-.492-1.099-1.099s.492-1.099 1.099-1.099 1.099.492 1.099 1.099-.493 1.099-1.099 1.099m11.405-6.411l1.209-2.096c.067-.116.027-.264-.09-.331-.116-.067-.264-.027-.331.09l-1.223 2.12A7.422 7.422 0 0012 8c-1.58 0-3.044.494-4.247 1.313L6.53 7.194c-.067-.117-.215-.157-.331-.09-.117.067-.157.215-.09.331l1.209 2.096C5.556 10.705 4.5 12.373 4.5 14.25h15c0-1.877-1.056-3.545-2.618-4.32z"/>
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7"/>
    </svg>
  ),
  Menu: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="6"  x2="21" y2="6"/>
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  Close: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6"  y1="6" x2="18" y2="18"/>
    </svg>
  ),
};

// ─── QR PLACEHOLDER ───────────────────────────────────────────────────────────

function QRBlock({ label, dark }: { label: string; dark: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="w-16 h-16 rounded border p-1 flex items-center justify-center"
        style={{ borderColor: dark ? "#334155" : "#e2e8f0", backgroundColor: dark ? "#091120" : "#f8fafc" }}
      >
        <svg viewBox="0 0 21 21" className="w-full h-full" fill={dark ? "#94a3b8" : "#020617"}>
          <rect x="0" y="0" width="9" height="9" rx="1"/>
          <rect x="12" y="0" width="9" height="9" rx="1"/>
          <rect x="0" y="12" width="9" height="9" rx="1"/>
          <rect x="4"  y="4"  width="1" height="1" fill={dark ? "#030712" : "#fff"}/>
          <rect x="16" y="4"  width="1" height="1" fill={dark ? "#030712" : "#fff"}/>
          <rect x="4"  y="16" width="1" height="1" fill={dark ? "#030712" : "#fff"}/>
          <rect x="12" y="12" width="3" height="3"/>
          <rect x="16" y="12" width="2" height="2"/>
          <rect x="12" y="16" width="2" height="2"/>
          <rect x="16" y="16" width="2" height="2"/>
          <rect x="11" y="5"  width="2" height="2"/>
          <rect x="5"  y="11" width="2" height="2"/>
          <rect x="8"  y="8"  width="2" height="2"/>
        </svg>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: dark ? "#64748b" : "#94a3b8" }}>
        {label}
      </span>
    </div>
  );
}

// ─── REAL LEAFLET MAP — dynamic import (SSR disabled) ─────────────────────────
// Uses OpenStreetMap tiles — free, no API key, full streets + landmarks.
// OSRM routing — free, no key, real turn-by-turn polyline.

const LiveMap = dynamic(() => import("@/components/map/LiveMap"), {
  ssr: false,
  loading: () => (
    <div
      className="w-full rounded-sm border flex items-center justify-center"
      style={{ height: 200, backgroundColor: "#0a0e1a", borderColor: "rgba(30,58,95,0.55)" }}
    >
      <span className="font-mono text-[10px] uppercase tracking-widest text-slate-600 animate-pulse">
        Loading map…
      </span>
    </div>
  ),
});

// ─── GEOCODE INPUT ────────────────────────────────────────────────────────────

function LocationInput({
  label,
  placeholder,
  value,
  onChange,
  dark,
  pinColor,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string, lat?: number, lng?: number) => void;
  dark: boolean;
  pinColor: string;
}) {
  const [results, setResults] = useState<GeoResult[]>([]);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const timer  = useRef<ReturnType<typeof setTimeout>>();
  const wrap   = useRef<HTMLDivElement>(null);
  const master = dark ? "#FFFFFF" : "#0B1220";

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleChange = useCallback(
    (raw: string) => {
      onChange(raw);
      clearTimeout(timer.current);
      if (raw.length < 2) { setResults([]); setOpen(false); return; }
      timer.current = setTimeout(async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/geocode?q=${encodeURIComponent(raw)}`);
          if (res.ok) {
            const json: { results?: GeoResult[] } = await res.json();
            setResults(json.results ?? []);
            setOpen((json.results ?? []).length > 0);
          }
        } catch { /* silent */ } finally { setLoading(false); }
      }, 380);
    },
    [onChange],
  );

  const bg  = dark ? "#091120" : "#ffffff";
  const bd  = dark ? "#1e3a5f" : "#e2e8f0";
  const tx  = dark ? "#e2e8f0" : "#0b1220";
  const lbl = dark ? "#475569" : "#94a3b8";

  return (
    <div className="relative" ref={wrap}>
      <label
        className="block font-mono text-[10px] uppercase tracking-widest mb-1.5"
        style={{ color: lbl }}
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <span className="absolute left-3 pointer-events-none" style={{ color: pinColor }}>
          <Icons.Pin />
        </span>
        <input
          type="text"
          value={value}
          onChange={e => handleChange(e.target.value)}
          placeholder={placeholder}
          style={{ borderColor: bd, backgroundColor: bg, color: tx }}
          className="w-full text-[13px] py-3 pl-9 pr-9 border outline-none
            placeholder-slate-600 focus:border-slate-400 transition-colors rounded-sm"
        />
        {loading && (
          <span className="absolute right-3" style={{ color: master }}>
            <Icons.Spinner />
          </span>
        )}
      </div>
      {open && results.length > 0 && (
        <ul
          className="absolute top-full left-0 right-0 mt-1 border rounded-sm shadow-2xl
            z-[100001] max-h-52 overflow-y-auto"
          style={{ backgroundColor: bg, borderColor: bd }}
        >
          {results.map((r, i) => (
            <li key={i}>
              <button
                className="w-full text-left text-[13px] px-3 py-2.5 flex items-start gap-2 transition-colors"
                style={{ color: dark ? "#94a3b8" : "#64748b" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = dark ? "#0f172a" : "#f8fafc")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                onClick={() => {
                  onChange(r.place_name, r.lat, r.lng);
                  setOpen(false);
                  setResults([]);
                }}
              >
                <span style={{ color: master }} className="mt-0.5 shrink-0">◈</span>
                <span>{r.place_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [dark,        setDark]        = useState(true);
  const [mode,        setMode]        = useState<JourneyMode | null>(null);
  const [routeStyle,  setRouteStyle]  = useState<RouteStyle | null>(null);
  const [showRouteDD, setShowRouteDD] = useState(false);
  const [boarding,    setBoarding]    = useState("");
  const [boardCoords, setBoardCoords] = useState<[number, number] | null>(null);
  const [dest,        setDest]        = useState("");
  const [destCoords,  setDestCoords]  = useState<[number, number] | null>(null);
  const [date,        setDate]        = useState("");
  const [time,        setTime]        = useState("");
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [city,        setCity]        = useState<City>(CITIES[0]);
  const [lang,        setLang]        = useState<LangCode>("en");
  const [showCityDD,  setShowCityDD]  = useState(false);
  const [showLangDD,  setShowLangDD]  = useState(false);
  const cityBtnRef = useRef<HTMLDivElement>(null);
  const langBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    setDark(stored !== null ? stored === "dark" : true);
    try {
      const sc = localStorage.getItem("glydn-city");
      if (sc) setCity(JSON.parse(sc));
      const sl = localStorage.getItem("glydn-lang") as LangCode | null;
      if (sl) setLang(sl);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (cityBtnRef.current && !cityBtnRef.current.contains(e.target as Node)) setShowCityDD(false);
      if (langBtnRef.current && !langBtnRef.current.contains(e.target as Node)) setShowLangDD(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const selectCity = (c: City) => {
    setCity(c);
    setShowCityDD(false);
    localStorage.setItem("glydn-city", JSON.stringify(c));
  };

  const selectLang = (l: LangCode) => {
    setLang(l);
    setShowLangDD(false);
    localStorage.setItem("glydn-lang", l);
  };

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
  };

  // ── Canonical colour tokens ────────────────────────────────────────────
  const canvas  = dark ? "#030712" : "#F8FAFC";
  const surface = dark ? "#0E1527" : "#FFFFFF";
  const card    = dark ? "#091120" : "#FFFFFF";
  const bd      = dark ? "rgba(30,58,95,0.55)" : "#E2E8F0";
  const master  = dark ? "#FFFFFF" : "#0B1220";
  const muted   = dark ? "#64748b" : "#94A3B8";
  const sub     = dark ? "#475569" : "#64748b";
  // CTA: night = white bg dark text | day = dark bg light text
  const ctaBg = master;
  const ctaTx = dark ? "#0B1220" : "#F8FAFC";

  // Map pin colours: origin = master, destination = cyan (map canvas only)
  const CYAN = "#22D3EE";

  const canBook =
    boarding.length > 2 && dest.length > 2 && !!mode && !!date && !!time;

  return (
    <div
      className="min-h-screen flex flex-col font-sans antialiased"
      style={{ backgroundColor: canvas, color: master }}
    >

      {/* ── STICKY HEADER ─────────────────────────────────────────────── */}
      <header
        className="fixed top-0 left-0 right-0 z-[99999] border-b backdrop-blur-[12px]"
        style={{ backgroundColor: surface + "EB", borderColor: bd }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">

          {/* Logo */}
          <Link href="/" className="flex items-center h-7 w-[110px] shrink-0">
            <GlydnLogo dark={dark} className="h-full w-auto" />
          </Link>

          {/* Right controls */}
          <div className="flex items-center gap-2">

            {/* City selector — clickable dropdown */}
            <div className="relative hidden sm:block" ref={cityBtnRef}>
              <button
                onClick={() => { setShowCityDD(v => !v); setShowLangDD(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 border rounded-sm
                  font-mono text-[10px] uppercase tracking-widest transition-opacity hover:opacity-70"
                style={{ borderColor: bd, color: muted }}
              >
                <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                {city.name}
                <Icons.ChevronDown />
              </button>
              {showCityDD && (
                <div className="absolute top-full left-0 mt-1 border rounded-sm shadow-2xl z-[100000] min-w-[160px]"
                  style={{ backgroundColor: dark ? "#091120" : "#ffffff", borderColor: bd }}>
                  <p className="font-mono text-[9px] uppercase tracking-widest px-3 pt-2.5 pb-1 border-b"
                    style={{ color: sub, borderColor: bd }}>Select City</p>
                  {CITIES.map(c => (
                    <button key={c.name} onClick={() => selectCity(c)}
                      className="w-full text-left px-3 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors"
                      style={{
                        color: city.name === c.name ? master : muted,
                        backgroundColor: city.name === c.name ? (dark ? "#0f172a" : "#f1f5f9") : "transparent",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = dark ? "#0f172a" : "#f1f5f9"; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = city.name === c.name ? (dark ? "#0f172a" : "#f1f5f9") : "transparent"; }}>
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language picker — clickable dropdown */}
            <div className="relative" ref={langBtnRef}>
              <button
                onClick={() => { setShowLangDD(v => !v); setShowCityDD(false); }}
                className="flex items-center gap-1 p-2 border rounded-sm transition-opacity hover:opacity-70"
                style={{ borderColor: bd, color: muted }}
                aria-label="Language">
                <Icons.Globe />
                <span className="hidden sm:inline font-mono text-[9px] uppercase tracking-widest ml-0.5">
                  {lang.toUpperCase()}
                </span>
              </button>
              {showLangDD && (
                <div className="absolute top-full right-0 mt-1 border rounded-sm shadow-2xl z-[100000] min-w-[130px]"
                  style={{ backgroundColor: dark ? "#091120" : "#ffffff", borderColor: bd }}>
                  <p className="font-mono text-[9px] uppercase tracking-widest px-3 pt-2.5 pb-1 border-b"
                    style={{ color: sub, borderColor: bd }}>Language</p>
                  {LANGS.map(l => (
                    <button key={l.code} onClick={() => selectLang(l.code)}
                      className="w-full text-left px-3 py-2 font-mono text-[11px] tracking-widest transition-colors"
                      style={{
                        color: lang === l.code ? master : muted,
                        backgroundColor: lang === l.code ? (dark ? "#0f172a" : "#f1f5f9") : "transparent",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = dark ? "#0f172a" : "#f1f5f9"; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = lang === l.code ? (dark ? "#0f172a" : "#f1f5f9") : "transparent"; }}>
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleDark}
              className="p-2 border rounded-sm transition-opacity hover:opacity-70"
              style={{ borderColor: bd, color: muted }}
              aria-label="Toggle theme"
            >
              {dark ? <Icons.Sun /> : <Icons.Moon />}
            </button>

            {/* Cruiser — CTA fill */}
            <a
              href="/rider"
              className="hidden md:inline-flex items-center px-4 py-2 font-mono font-bold
                text-[11px] uppercase tracking-widest rounded-sm transition-opacity hover:opacity-90
                min-h-[36px]"
              style={{ backgroundColor: ctaBg, color: ctaTx }}
            >
              Cruiser
            </a>

            {/* Operator — outline */}
            <a
              href="/driver"
              className="hidden md:inline-flex items-center px-4 py-2 border font-mono font-bold
                text-[11px] uppercase tracking-widest rounded-sm transition-opacity hover:opacity-70
                min-h-[36px]"
              style={{ borderColor: bd, color: muted }}
            >
              Operator
            </a>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="flex md:hidden p-2 border rounded-sm"
              style={{ borderColor: bd, color: muted }}
              aria-label="Menu"
            >
              {menuOpen ? <Icons.Close /> : <Icons.Menu />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            className="md:hidden border-t px-4 py-4 space-y-2"
            style={{ borderColor: bd, backgroundColor: surface }}
          >
            <div className="flex items-center gap-2 pb-2">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" style={{ color: muted }}>
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: muted }}>
                SHANGISHA
              </span>
            </div>
            <a
              href="/rider"
              className="block w-full text-center py-3 font-mono font-bold text-[11px]
                uppercase tracking-widest rounded-sm min-h-[44px] flex items-center justify-center"
              style={{ backgroundColor: ctaBg, color: ctaTx }}
            >
              Cruiser
            </a>
            <a
              href="/driver"
              className="block w-full text-center py-3 border font-mono font-bold text-[11px]
                uppercase tracking-widest rounded-sm min-h-[44px] flex items-center justify-center"
              style={{ borderColor: bd, color: muted }}
            >
              Operator
            </a>
          </div>
        )}
      </header>

      {/* Header spacer */}
      <div className="h-16 shrink-0" />

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <main
        className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-12 md:py-20 w-full
          grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
      >

        {/* LEFT — Brand copy (60%) */}
        <div className="lg:col-span-7 space-y-8">

          {/* Kicker — master colour */}
          <p
            className="font-bold tracking-[0.25em] text-[11px] uppercase"
            style={{ color: master }}
          >
            GLIDE IN A FLIGHT-STYLE RIDE
          </p>

          {/* Hero headline */}
          <h1
            className="text-5xl sm:text-[56px] font-black uppercase leading-[1.05] tracking-tight"
            style={{ color: master }}
          >
            YOUR CRUISE,
            <br />
            {/* PRECISELY — intentionally low contrast */}
            <span style={{ color: sub }}>PRECISELY</span>
            <br />
            ROUTED
            {/* Period — master colour, never amber */}
            <span
              aria-hidden
              style={{
                display: "inline-block",
                width: "0.15em", height: "0.15em",
                background: master,
                marginLeft: "0.06em", marginBottom: "0.05em",
                verticalAlign: "baseline",
              }}
            />
          </h1>

          {/* Sub-narrative */}
          <p className="font-mono text-[12px] uppercase tracking-widest" style={{ color: muted }}>
            RESERVE LUXURY, TRACK GLYDN.
          </p>

          {/* Stats — master colour */}
          <div className="flex flex-wrap gap-8">
            {[
              ["24hrs", "Advance Booking"],
              ["99.2%", "On-Time Boarding"],
              ["7",     "Asset Classes"],
            ].map(([val, lbl]) => (
              <div key={lbl}>
                <p className="font-black text-xl tracking-tight" style={{ color: master }}>{val}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest mt-0.5" style={{ color: sub }}>{lbl}</p>
              </div>
            ))}
          </div>

          {/* Logo download */}
          <div className="pt-5 border-t space-y-2" style={{ borderColor: bd }}>
            <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: sub }}>
              GLYDN Logo — 3000×560 · SVG PNG JPG
            </p>
            <LogoDownloadPanel dark={dark} master={master} muted={muted} bd={bd}/>
          </div>

          {/* App download — stays on hero */}
          <div className="pt-5 border-t space-y-3" style={{ borderColor: bd }}>
            <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: sub }}>
              Download the GLYDN App
            </p>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-3">
                <QRBlock label="iOS" dark={dark} />
                <div className="flex items-center gap-2" style={{ color: muted }}>
                  <Icons.Apple />
                  <span className="font-mono text-[10px] uppercase tracking-wider">App Store</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <QRBlock label="Android" dark={dark} />
                <div className="flex items-center gap-2" style={{ color: muted }}>
                  <Icons.Android />
                  <span className="font-mono text-[10px] uppercase tracking-wider">Play Store</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — Booking card (40%, max-w-[460px]) */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
          <div className="w-full max-w-[460px] space-y-2">
            {/* City row — outside booking card, above it */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor" style={{ color: muted }}>
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: muted }}>
                  {city.name}
                </span>
              </div>
              <button
                onClick={() => { setShowCityDD(v => !v); setShowLangDD(false); }}
                className="font-mono text-[10px] uppercase tracking-widest flex items-center gap-1 transition-opacity hover:opacity-70"
                style={{ color: master }}>
                Change City <Icons.ChevronDown/>
              </button>
            </div>

            <div
              className="rounded-sm border p-6 sm:p-7 space-y-4"
              style={{
                backgroundColor: card,
                borderColor: bd,
                boxShadow: dark ? "none" : "0 4px 24px rgba(11,18,32,0.08)",
              }}
            >

              {/* Journey mode toggle */}
              <div className="relative">
                <div className="flex p-0.5 rounded-sm border" style={{ borderColor: bd }}>
                  {(["one-way", "round"] as JourneyMode[]).map(m => (
                    <button
                      key={m}
                      onClick={() => { setMode(m); setShowRouteDD(true); }}
                      className="flex-1 py-2.5 font-mono font-bold text-[11px] uppercase
                        tracking-widest rounded-sm transition-all min-h-[44px]"
                      style={{
                        // Active tab: night bg=#FFFFFF text=#0B1220 | day bg=#0B1220 text=#F8FAFC
                        backgroundColor: mode === m ? ctaBg : "transparent",
                        color:           mode === m ? ctaTx : muted,
                      }}
                    >
                      {m === "one-way" ? "One-Way Cruise" : "Return Cruise"}
                    </button>
                  ))}
                </div>

                {/* Route style dropdown */}
                {showRouteDD && mode && (
                  <div
                    className="absolute top-full left-0 right-0 mt-1 border rounded-sm shadow-xl z-50"
                    style={{ backgroundColor: card, borderColor: bd }}
                  >
                    <p
                      className="font-mono text-[9px] uppercase tracking-widest px-3 pt-2.5 pb-1.5"
                      style={{ color: sub }}
                    >
                      Route Style
                    </p>
                    {(["LINEAR", "CURVY", "MIXED"] as RouteStyle[]).map(rs => (
                      <button
                        key={rs}
                        onClick={() => { setRouteStyle(rs); setShowRouteDD(false); }}
                        className="w-full text-left px-3 py-2 font-mono text-[11px] uppercase
                          tracking-widest transition-colors"
                        style={{
                          color: routeStyle === rs ? master : muted,
                          backgroundColor: routeStyle === rs
                            ? (dark ? "#0f172a" : "#f1f5f9") : "transparent",
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.backgroundColor = dark ? "#0f172a" : "#f1f5f9";
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.backgroundColor =
                            routeStyle === rs ? (dark ? "#0f172a" : "#f1f5f9") : "transparent";
                        }}
                      >
                        {rs === "LINEAR" ? "Linear — Direct corridor"
                          : rs === "CURVY" ? "Curvy — Scenic routing"
                          : "Mixed — Optimised path"}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Route style badge */}
              {routeStyle && !showRouteDD && (
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5
                      rounded-sm border"
                    style={{ color: master, borderColor: bd }}
                  >
                    {routeStyle}
                  </span>
                  <button
                    onClick={() => setShowRouteDD(true)}
                    className="font-mono text-[9px] uppercase tracking-widest
                      transition-opacity hover:opacity-60"
                    style={{ color: sub }}
                  >
                    Change
                  </button>
                </div>
              )}

              {/* BOARDING POINT — master pin */}
              <LocationInput
                label="Boarding Point"
                placeholder="Enter departure point..."
                value={boarding}
                dark={dark}
                pinColor={master}
                onChange={(v, lat, lng) => {
                  setBoarding(v);
                  if (lat !== undefined && lng !== undefined) setBoardCoords([lat, lng]);
                  else setBoardCoords(null);
                }}
              />

              {/* REAL LEAFLET MAP — inline between BOARDING POINT and DESTINATION */}
              <div className="rounded-sm overflow-hidden border" style={{ borderColor: bd }}>
                <LiveMap
                  dark={dark}
                  origin={boardCoords}
                  destination={destCoords}
                  originLabel={boarding}
                  destinationLabel={dest}
                  height={200}
                />
              </div>

              {/* DESTINATION — cyan pin */}
              <LocationInput
                label="Destination"
                placeholder="Enter destination..."
                value={dest}
                dark={dark}
                pinColor={CYAN}
                onChange={(v, lat, lng) => {
                  setDest(v);
                  if (lat !== undefined && lng !== undefined) setDestCoords([lat, lng]);
                  else setDestCoords(null);
                }}
              />

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { type: "date", val: date, set: setDate, lbl: "Departure Date" },
                  { type: "time", val: time, set: setTime, lbl: "Departure Time" },
                ].map(({ type, val, set, lbl }) => (
                  <div key={type}>
                    <label
                      className="block font-mono text-[10px] uppercase tracking-widest mb-1.5"
                      style={{ color: sub }}
                    >
                      {lbl}
                    </label>
                    <input
                      type={type}
                      value={val}
                      onChange={e => set(e.target.value)}
                      style={{
                        borderColor: bd,
                        backgroundColor: dark ? "#0E1527" : "#F1F5F9",
                        color: master,
                      }}
                      className="w-full text-xs py-2.5 px-3 border rounded-sm outline-none
                        focus:border-slate-400 transition-colors min-h-[44px]"
                    />
                  </div>
                ))}
              </div>

              {/* RESERVE A CRUISE — rounded-none, ctaBg */}
              <button
                disabled={!canBook}
                onClick={() => { if (canBook) window.location.href = "/bookings/new"; }}
                className="w-full py-4 font-black text-[14px] uppercase tracking-[0.20em]
                  rounded-none inline-flex items-center justify-center gap-2 transition-all
                  min-h-[52px]"
                style={{
                  backgroundColor: ctaBg,
                  color:           ctaTx,
                  opacity:         canBook ? 1 : 0.5,
                  cursor:          canBook ? "pointer" : "not-allowed",
                }}
              >
                RESERVE A CRUISE <Icons.ArrowRight />
              </button>

              {/* Account divider */}
              <div className="flex items-center gap-3">
                <span className="flex-1 h-px" style={{ backgroundColor: bd }} />
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: muted }}>
                  account
                </span>
                <span className="flex-1 h-px" style={{ backgroundColor: bd }} />
              </div>

              {/* LOG IN / REGISTER */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="/login"
                  className="text-center py-3 border font-mono font-bold text-[10px] uppercase
                    tracking-widest rounded-sm transition-opacity hover:opacity-70
                    min-h-[44px] flex items-center justify-center"
                  style={{ borderColor: bd, color: muted }}
                >
                  Log In
                </a>
                <a
                  href="/register"
                  className="text-center py-3 font-mono font-bold text-[10px] uppercase
                    tracking-widest rounded-sm transition-opacity hover:opacity-90
                    min-h-[44px] flex items-center justify-center"
                  style={{ backgroundColor: ctaBg, color: ctaTx }}
                >
                  Register
                </a>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ────────────────────────────────────────────────────── */}
      {/* Night: #0E1527 — visible contrast against canvas #030712 */}
      <footer className="border-t mt-16" style={{ backgroundColor: surface, borderColor: bd }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">

          {/* 5-column grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

            {/* Col 1 — Brand */}
            <div className="lg:col-span-1 space-y-4">
              <div className="w-24"><GlydnLogo dark={dark} /></div>
              <LogoDownloadPanel dark={dark} master={master} muted={muted} bd={bd}/>
              <p className="font-mono text-[11px] leading-relaxed" style={{ color: muted }}>
                Schedule your premium transportation. Modelled for a crisp glide, curated with
                social connectivity, and framed on a smart experience. Track your Glydn.
              </p>
            </div>

            {/* Col 2 — Platform */}
            <div>
              <h4 className="font-bold tracking-[0.15em] text-xs uppercase mb-5" style={{ color: sub }}>
                Platform
              </h4>
              <ul className="space-y-3">
                {[
                  ["Reserve a Cruise", "/bookings/new"],
                  ["Operator Portal",  "/driver"],
                  ["Clique",           "/clique"],
                  ["Cliqque",          "/cliqque"],
                ].map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="font-mono text-[11px] transition-opacity hover:opacity-70"
                      style={{ color: muted }}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3 — Company */}
            <div>
              <h4 className="font-bold tracking-[0.15em] text-xs uppercase mb-5" style={{ color: sub }}>
                Company
              </h4>
              <ul className="space-y-3">
                {[
                  ["About",    "/about"],
                  ["Fleet",    "/fleet"],
                  ["Services", "/services"],
                  ["Careers",  "/careers"],
                ].map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="font-mono text-[11px] transition-opacity hover:opacity-70"
                      style={{ color: muted }}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 — Contact (isolated) */}
            <div>
              <h4 className="font-bold tracking-[0.15em] text-xs uppercase mb-5" style={{ color: sub }}>
                Contact
              </h4>
              <ul className="space-y-3">
                <li>
                  <a
                    href="mailto:support@glydn.live"
                    className="font-mono text-[11px] transition-opacity hover:opacity-70"
                    style={{ color: muted }}
                  >
                    support@glydn.live
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 5 — Policy (isolated) */}
            <div>
              <h4 className="font-bold tracking-[0.15em] text-xs uppercase mb-5" style={{ color: sub }}>
                Policy
              </h4>
              <ul className="space-y-3">
                {[
                  ["Privacy", "/privacy"],
                  ["Data",    "/data"],
                ].map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="font-mono text-[11px] transition-opacity hover:opacity-70"
                      style={{ color: muted }}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sub-bar: copyright left | Cruiser + Operator right */}
          <div
            className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-start
              sm:items-center justify-between gap-4"
            style={{ borderColor: bd }}
          >
            <p className="font-mono text-[10px]" style={{ color: sub }}>
              © 2026 GLYDN TECHNOLOGIES INC. ALL RIGHTS RESERVED.
            </p>
            <div className="flex items-center gap-6">
              <a
                href="/rider"
                className="font-mono font-bold text-[11px] uppercase tracking-wider
                  transition-opacity hover:opacity-70"
                style={{ color: muted }}
              >
                Cruiser
              </a>
              <a
                href="/driver"
                className="font-mono font-bold text-[11px] uppercase tracking-wider
                  transition-opacity hover:opacity-70"
                style={{ color: muted }}
              >
                Operator
              </a>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
