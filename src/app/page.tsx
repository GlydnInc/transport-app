"use client";

// src/app/page.tsx
// CANONICAL: Day logo #020617 | Night logo #94A3B8
// Header/Footer night: #0E1527 | Canvas night: #030712 | Card night: #091120
// RESERVE A CRUISE → rounded-none | Card → rounded-lg
// PRECISELY → low contrast | ALL icons → inline SVG only
// REMOVE: Vincenty Geodetic Engine, The Grid Online status line
// REMOVE from footer: App Store QR blocks
// KEEP on hero: stats row + App download section

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

// ─── TYPES ────────────────────────────────────────────────────────────────────

type JourneyMode = "one-way" | "round";

interface GeoResult {
  place_name: string;
  lat: number;
  lng: number;
}

// ─── CANONICAL GLYDN LOGO (SVG, 3000×600 viewBox, exact Wing-Path coords) ────

function GlydnLogo({ dark, className = "" }: { dark: boolean; className?: string }) {
  const ink = dark ? "#94A3B8" : "#020617";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 3000 600"
      className={className}
      aria-label="GLYDN"
      role="img"
    >
      <g transform="translate(180, 110)">
        <path
          d="M 0 80 Q 180 -10, 320 60 T 540 10"
          fill="none"
          stroke={ink}
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 1"
        />
        <circle cx="0"   cy="80" r="10" fill={ink} />
        <circle cx="540" cy="10" r="10" fill={ink} />
      </g>
      <text
        x="820" y="342"
        fontFamily="sans-serif"
        fontWeight="900"
        fontSize="152"
        fill={ink}
        letterSpacing="0.25em"
      >
        GLYDN
      </text>
    </svg>
  );
}

// ─── LOGO DOWNLOAD BUTTON ─────────────────────────────────────────────────────

function LogoDownload({ dark }: { dark: boolean }) {
  const ink = dark ? "#94A3B8" : "#020617";

  function downloadSVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 600" width="3000" height="600">
  <g transform="translate(180, 110)">
    <path d="M 0 80 Q 180 -10, 320 60 T 540 10" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 1"/>
    <circle cx="0" cy="80" r="10" fill="${ink}"/>
    <circle cx="540" cy="10" r="10" fill="${ink}"/>
  </g>
  <text x="820" y="342" font-family="sans-serif" font-weight="900" font-size="152" fill="${ink}" letter-spacing="0.25em">GLYDN</text>
</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `glydn-logo-${dark ? "night" : "day"}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copySVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 600"><g transform="translate(180, 110)"><path d="M 0 80 Q 180 -10, 320 60 T 540 10" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 1"/><circle cx="0" cy="80" r="10" fill="${ink}"/><circle cx="540" cy="10" r="10" fill="${ink}"/></g><text x="820" y="342" font-family="sans-serif" font-weight="900" font-size="152" fill="${ink}" letter-spacing="0.25em">GLYDN</text></svg>`;
    navigator.clipboard.writeText(svg).catch(() => {});
  }

  return (
    <div className="flex items-center gap-2 mt-1">
      <button
        onClick={downloadSVG}
        className="inline-flex items-center gap-1.5 px-3 py-1 border font-mono text-[9px] uppercase tracking-widest transition-opacity hover:opacity-70"
        style={{ borderColor: dark ? "#334155" : "#cbd5e1", color: dark ? "#64748b" : "#94a3b8" }}
        title="Download SVG"
      >
        <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 12l-4-4h2.5V3h3v5H12L8 12z"/>
          <path d="M2 13h12v1.5H2z"/>
        </svg>
        SVG
      </button>
      <button
        onClick={copySVG}
        className="inline-flex items-center gap-1.5 px-3 py-1 border font-mono text-[9px] uppercase tracking-widest transition-opacity hover:opacity-70"
        style={{ borderColor: dark ? "#334155" : "#cbd5e1", color: dark ? "#64748b" : "#94a3b8" }}
        title="Copy SVG code"
      >
        <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
          <path d="M4 2h7l3 3v9H4V2zm7 0v3h3"/>
          <path d="M2 4h1v10h8v1H2V4z" opacity=".5"/>
        </svg>
        Copy
      </button>
    </div>
  );
}

// ─── INLINE SVG ICONS (zero library imports) ──────────────────────────────────

const Icons = {
  Sun: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1"  x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22"  x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1"  y1="12" x2="3"  y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  ),
  Moon: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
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
  Apple: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  ),
  Android: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.523 15.341c-.606 0-1.099-.492-1.099-1.099s.493-1.099 1.099-1.099 1.099.492 1.099 1.099-.492 1.099-1.099 1.099m-11.046 0c-.606 0-1.099-.492-1.099-1.099s.492-1.099 1.099-1.099 1.099.492 1.099 1.099-.493 1.099-1.099 1.099m11.405-6.411l1.209-2.096c.067-.116.027-.264-.09-.331-.116-.067-.264-.027-.331.09l-1.223 2.12A7.422 7.422 0 0 0 12 8c-1.58 0-3.044.494-4.247 1.313L6.53 7.194c-.067-.117-.215-.157-.331-.09-.117.067-.157.215-.09.331l1.209 2.096C5.556 10.705 4.5 12.373 4.5 14.25h15c0-1.877-1.056-3.545-2.618-4.32z"/>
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
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7"/>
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
          <rect x="4" y="4" width="1" height="1" fill={dark ? "#030712" : "#fff"}/>
          <rect x="16" y="4" width="1" height="1" fill={dark ? "#030712" : "#fff"}/>
          <rect x="4" y="16" width="1" height="1" fill={dark ? "#030712" : "#fff"}/>
          <rect x="12" y="12" width="3" height="3"/>
          <rect x="16" y="12" width="2" height="2"/>
          <rect x="12" y="16" width="2" height="2"/>
          <rect x="16" y="16" width="2" height="2"/>
          <rect x="11" y="5"  width="2" height="2"/>
          <rect x="5"  y="11" width="2" height="2"/>
          <rect x="8"  y="8"  width="2" height="2"/>
        </svg>
      </div>
      <span
        className="font-mono text-[9px] uppercase tracking-widest"
        style={{ color: dark ? "#64748b" : "#94a3b8" }}
      >
        {label}
      </span>
    </div>
  );
}

// ─── GEOCODE LOCATION INPUT ───────────────────────────────────────────────────

function LocationInput({
  label, placeholder, value, onChange, dark,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string, lat?: number, lng?: number) => void;
  dark: boolean;
}) {
  const [results, setResults] = useState<GeoResult[]>([]);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const timer  = useRef<ReturnType<typeof setTimeout>>();
  const wrap   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleChange = useCallback((raw: string) => {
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
  }, [onChange]);

  // Theme tokens
  const bg  = dark ? "#091120" : "#ffffff";
  const bd  = dark ? "#1e3a5f" : "#e2e8f0";
  const tx  = dark ? "#e2e8f0" : "#020617";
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
        <span className="absolute left-3 text-amber-500 pointer-events-none">
          <Icons.Pin />
        </span>
        <input
          type="text"
          value={value}
          onChange={e => handleChange(e.target.value)}
          placeholder={placeholder}
          style={{ borderColor: bd, backgroundColor: bg, color: tx }}
          className="w-full text-xs py-3 pl-9 pr-9 border outline-none placeholder-slate-600 focus:border-amber-500/60 transition-colors rounded-sm"
        />
        {loading && (
          <span className="absolute right-3 text-amber-500"><Icons.Spinner /></span>
        )}
      </div>
      {open && results.length > 0 && (
        <ul
          className="absolute top-full left-0 right-0 mt-1 border rounded-sm shadow-2xl z-[100001] max-h-52 overflow-y-auto"
          style={{ backgroundColor: bg, borderColor: bd }}
        >
          {results.map((r, i) => (
            <li key={i}>
              <button
                className="w-full text-left text-xs px-3 py-2.5 flex items-start gap-2 transition-colors"
                style={{ color: dark ? "#94a3b8" : "#64748b" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = dark ? "#0f172a" : "#f8fafc")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                onClick={() => {
                  onChange(r.place_name, r.lat, r.lng);
                  setOpen(false);
                  setResults([]);
                }}
              >
                <span className="text-amber-500 mt-0.5 shrink-0">◈</span>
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
  const [dark,     setDark]     = useState(true);
  const [mode,     setMode]     = useState<JourneyMode | null>(null);
  const [boarding, setBoarding] = useState("");
  const [dest,     setDest]     = useState("");
  const [date,     setDate]     = useState("");
  const [time,     setTime]     = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Initialise theme from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const d = stored !== null ? stored === "dark" : true;
    setDark(d);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
  };

  // ── Canonical colour tokens ────────────────────────────────────────────────
  // Night: header/footer #0E1527 | canvas #030712 | card #091120
  // Day:   header/footer #FFFFFF | canvas #F8FAFC | card #FFFFFF

  const canvas  = dark ? "#030712" : "#F8FAFC";
  const surface = dark ? "#0E1527" : "#FFFFFF";   // header + footer
  const card    = dark ? "#091120" : "#FFFFFF";
  const bd      = dark ? "rgba(30,58,95,0.5)" : "#E2E8F0";
  const tx      = dark ? "#E2E8F0" : "#020617";
  const muted   = dark ? "#64748b" : "#94A3B8";
  const sub     = dark ? "#475569" : "#64748b";
  const actBg   = "#F59E0B";
  const actTx   = "#020617";

  const canBook = boarding.length > 2 && dest.length > 2 && !!mode && !!date && !!time;

  return (
    <div
      className="min-h-screen flex flex-col font-sans antialiased"
      style={{ backgroundColor: canvas, color: tx }}
    >

      {/* ── STICKY HEADER ───────────────────────────────────────────────── */}
      <header
        className="fixed top-0 left-0 right-0 z-[99999] border-b backdrop-blur-[12px]"
        style={{ backgroundColor: surface + "EB", borderColor: bd }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center h-8 w-[120px] shrink-0">
            <GlydnLogo dark={dark} className="h-full w-auto" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {[
              ["About",    "/about"],
              ["Services", "/services"],
              ["Clique",   "/clique"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="font-mono text-[11px] uppercase tracking-widest transition-opacity hover:opacity-60"
                style={{ color: muted }}
              >
                {label}
              </a>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleDark}
              className="p-2 border rounded-sm transition-opacity hover:opacity-70"
              style={{ borderColor: bd, color: muted }}
              aria-label="Toggle theme"
            >
              {dark ? <Icons.Sun /> : <Icons.Moon />}
            </button>

            {/* Cruiser */}
            <a
              href="/rider"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-opacity hover:opacity-90"
              style={{ backgroundColor: actBg, color: actTx }}
            >
              Cruiser
            </a>

            {/* Operator */}
            <a
              href="/driver"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 border font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-opacity hover:opacity-70"
              style={{ borderColor: bd, color: muted }}
            >
              Operator
            </a>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="flex md:hidden p-2 border rounded-sm"
              style={{ borderColor: bd, color: muted }}
              aria-label="Toggle menu"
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
            <a
              href="/rider"
              className="block w-full text-center py-2.5 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm"
              style={{ backgroundColor: actBg, color: actTx }}
            >
              Cruiser
            </a>
            <a
              href="/driver"
              className="block w-full text-center py-2.5 border font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm"
              style={{ borderColor: bd, color: muted }}
            >
              Operator
            </a>
            {[["About", "/about"], ["Services", "/services"], ["Clique", "/clique"]].map(([l, h]) => (
              <a
                key={l}
                href={h}
                className="block text-center py-2 font-mono text-[11px] uppercase tracking-widest"
                style={{ color: muted }}
              >
                {l}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Spacer for fixed header */}
      <div className="h-16 shrink-0" />

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-12 md:py-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

        {/* LEFT — Copy */}
        <div className="lg:col-span-6 space-y-8">

          {/* Kicker */}
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-500">
            GLIDE IN A FLIGHT-STYLE RIDE
          </p>

          {/* Hero headline — PRECISELY is low-contrast */}
          <h1
            className="text-[40px] sm:text-[54px] lg:text-[62px] font-black uppercase leading-[0.93] tracking-tighter"
            style={{ color: tx }}
          >
            YOUR CRUISE,
            <br />
            <span style={{ color: dark ? "#475569" : "#94A3B8" }}>PRECISELY</span>
            <br />
            ROUTED
            <span
              aria-hidden
              style={{
                display: "inline-block",
                width: "0.18em", height: "0.18em",
                background: "#F59E0B",
                marginLeft: "0.08em", marginBottom: "0.05em",
                verticalAlign: "baseline",
              }}
            />
          </h1>

          {/* Sub-narrative */}
          <p className="font-mono text-[12px] uppercase tracking-widest" style={{ color: muted }}>
            RESERVE LUXURY, TRACK GLYDN.
          </p>

          {/* Stats row — STAYS on page */}
          <div className="flex flex-wrap gap-8">
            {[
              ["24hrs",  "Advance Booking"],
              ["99.2%",  "On-Time Boarding"],
              ["7",      "Asset Classes"],
            ].map(([val, lbl]) => (
              <div key={lbl}>
                <p className="font-black text-xl tracking-tight text-amber-500">{val}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest mt-0.5" style={{ color: sub }}>{lbl}</p>
              </div>
            ))}
          </div>

          {/* App download — STAYS on hero */}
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

          {/* Logo download */}
          <div className="pt-2 space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: sub }}>
              GLYDN Logo
            </p>
            <div className="w-32">
              <GlydnLogo dark={dark} />
            </div>
            <LogoDownload dark={dark} />
          </div>
        </div>

        {/* RIGHT — Booking panel */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end w-full">
          <div className="w-full max-w-[460px]">

            {/* ── Validation checklist: card = rounded-lg ── */}
            <div
              className="rounded-lg border p-6 sm:p-8 space-y-5"
              style={{ backgroundColor: card, borderColor: bd }}
            >

              {/* Journey mode toggle */}
              <div
                className="flex p-0.5 rounded-sm border"
                style={{ borderColor: bd }}
              >
                {(["one-way", "round"] as JourneyMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className="flex-1 py-2.5 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all"
                    style={{
                      backgroundColor: mode === m ? actBg : "transparent",
                      color: mode === m ? actTx : muted,
                    }}
                  >
                    {m === "one-way" ? "One-Way Cruise" : "Return Cruise"}
                  </button>
                ))}
              </div>

              {/* Boarding point */}
              <LocationInput
                label="Boarding Point"
                placeholder="Enter departure point..."
                value={boarding}
                dark={dark}
                onChange={(v, lat, lng) => {
                  setBoarding(v);
                  void lat; void lng;
                }}
              />

              {/* Destination */}
              <LocationInput
                label="Destination"
                placeholder="Enter destination..."
                value={dest}
                dark={dark}
                onChange={(v, lat, lng) => {
                  setDest(v);
                  void lat; void lng;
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
                        color: tx,
                      }}
                      className="w-full text-xs py-2.5 px-3 border rounded-sm outline-none focus:border-amber-500/60 transition-colors"
                    />
                  </div>
                ))}
              </div>

              {/* ── Validation checklist: CTA = rounded-none ── */}
              <button
                disabled={!canBook}
                onClick={() => { window.location.href = "/bookings/new"; }}
                className="w-full py-4 font-black text-[11px] uppercase tracking-widest rounded-none inline-flex items-center justify-center gap-2 transition-all disabled:cursor-not-allowed"
                style={{
                  backgroundColor: canBook ? actBg : (dark ? "#1e293b" : "#e2e8f0"),
                  color: canBook ? actTx : muted,
                }}
              >
                {canBook ? (
                  <>RESERVE A CRUISE <Icons.ArrowRight /></>
                ) : (
                  "Complete Details to Reserve"
                )}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <span className="flex-1 h-px" style={{ backgroundColor: bd }} />
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: muted }}>
                  account
                </span>
                <span className="flex-1 h-px" style={{ backgroundColor: bd }} />
              </div>

              {/* Auth links */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="/login"
                  className="text-center py-2.5 border font-mono font-bold text-[10px] uppercase tracking-widest rounded-sm transition-opacity hover:opacity-70"
                  style={{ borderColor: bd, color: muted }}
                >
                  Log In
                </a>
                <a
                  href="/register"
                  className="text-center py-2.5 font-mono font-bold text-[10px] uppercase tracking-widest rounded-sm transition-opacity hover:opacity-90"
                  style={{ backgroundColor: actBg, color: actTx }}
                >
                  Register
                </a>
              </div>

              {/* ── REMOVED: Vincenty Geodetic Engine & Grid Online ── */}

            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      {/* Night: #0E1527 | contrasts against canvas #030712 | Day: #FFFFFF */}
      <footer
        className="border-t mt-16"
        style={{ backgroundColor: surface, borderColor: bd }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">

          {/* 4-column grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

            {/* Col 1 — Brand statement (no app QR — removed per spec) */}
            <div className="lg:col-span-1 space-y-4">
              <div className="w-28">
                <GlydnLogo dark={dark} />
              </div>
              <p
                className="font-mono text-[11px] leading-relaxed"
                style={{ color: muted }}
              >
                Schedule your premium transportation. Modeled for a crisp glide, curated with social connectivity, and framed on a smart experience. Track your Glydn.
              </p>
              <a
                href="mailto:support@glydn.live"
                className="font-mono text-[10px] text-amber-500 hover:opacity-70 transition-opacity"
              >
                support@glydn.live
              </a>
            </div>

            {/* Col 2 — Platform */}
            <div>
              <h4
                className="font-mono font-black text-[10px] uppercase tracking-widest mb-5"
                style={{ color: sub }}
              >
                Platform
              </h4>
              <ul className="space-y-3">
                {[
                  ["Reserve a Cruise", "/bookings/new"],
                  ["Operator Portal",  "/driver"],
                  ["Clique",           "/clique"],
                  ["Cliqque",          "/cliqque"],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="font-mono text-[11px] transition-opacity hover:opacity-70"
                      style={{ color: muted }}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3 — Company */}
            <div>
              <h4
                className="font-mono font-black text-[10px] uppercase tracking-widest mb-5"
                style={{ color: sub }}
              >
                Company
              </h4>
              <ul className="space-y-3">
                {[
                  ["About",    "/about"],
                  ["Fleet",    "/fleet"],
                  ["Services", "/services"],
                  ["Careers",  "/careers"],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="font-mono text-[11px] transition-opacity hover:opacity-70"
                      style={{ color: muted }}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 — Contact + Policy */}
            <div>
              <h4
                className="font-mono font-black text-[10px] uppercase tracking-widest mb-5"
                style={{ color: sub }}
              >
                Contact & Policy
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
                {[
                  ["Privacy", "/privacy"],
                  ["Data",    "/data"],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="font-mono text-[11px] transition-opacity hover:opacity-70"
                      style={{ color: muted }}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── Footer sub-bar: exact copyright + Cruiser/Operator right-aligned ── */}
          <div
            className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{ borderColor: bd }}
          >
            {/* Left — canonical copyright string */}
            <p className="font-mono text-[10px]" style={{ color: sub }}>
              © 2026 GLYDN TECHNOLOGIES INC. ALL RIGHTS RESERVED.
            </p>

            {/* Right — Cruiser + Operator portal links */}
            <div className="flex items-center gap-6">
              <a
                href="/rider"
                className="font-mono font-bold text-[11px] uppercase tracking-wider transition-opacity hover:opacity-70"
                style={{ color: muted }}
              >
                Cruiser
              </a>
              <a
                href="/driver"
                className="font-mono font-bold text-[11px] uppercase tracking-wider transition-opacity hover:opacity-70"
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