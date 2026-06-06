// src/app/page.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type JourneyMode = "one-way" | "round";

interface GeoResult {
  place_name: string;
  lat: number;
  lng: number;
}

// ─── LOGO ─────────────────────────────────────────────────────────────────────
function GlydnWordmark({ dark }: { dark: boolean }) {
  return (
    <span
      className="font-black tracking-[0.18em] text-xl select-none"
      style={{ color: dark ? "#e2e8f0" : "#020617", letterSpacing: "0.22em" }}
    >
      GLYDN
    </span>
  );
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = {
  Sun: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="5" /><path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  ),
  Moon: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  ),
  Pin: () => (
    <svg className="w-3 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  ),
  Dot: () => (
    <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="5" />
    </svg>
  ),
  ChevDown: ({ cls }: { cls?: string }) => (
    <svg className={cls ?? "w-3 h-3"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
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
};

// ─── QR PLACEHOLDER (real QR code would be generated server-side) ─────────────
function QRBlock({ label, dark }: { label: string; dark: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="w-16 h-16 rounded border p-1 flex items-center justify-center"
        style={{ borderColor: dark ? "#334155" : "#e2e8f0", backgroundColor: dark ? "#0f172a" : "#f8fafc" }}
      >
        {/* QR pattern placeholder — replace with actual QR lib output */}
        <svg viewBox="0 0 21 21" className="w-full h-full" fill={dark ? "#e2e8f0" : "#020617"}>
          <rect x="0" y="0" width="9" height="9" rx="1" /><rect x="12" y="0" width="9" height="9" rx="1" />
          <rect x="0" y="12" width="9" height="9" rx="1" /><rect x="4" y="4" width="1" height="1" fill={dark ? "#090d16" : "#fff"} />
          <rect x="16" y="4" width="1" height="1" fill={dark ? "#090d16" : "#fff"} /><rect x="4" y="16" width="1" height="1" fill={dark ? "#090d16" : "#fff"} />
          <rect x="12" y="12" width="3" height="3" /><rect x="16" y="12" width="2" height="2" /><rect x="12" y="16" width="2" height="2" />
          <rect x="16" y="16" width="2" height="2" /><rect x="11" y="5" width="2" height="2" />
          <rect x="5" y="11" width="2" height="2" /><rect x="8" y="8" width="2" height="2" />
        </svg>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: dark ? "#64748b" : "#94a3b8" }}>
        {label}
      </span>
    </div>
  );
}

// ─── GEOCODE SEARCH INPUT ─────────────────────────────────────────────────────
function LocationInput({
  placeholder, label, value, onChange, dark,
}: {
  placeholder: string; label: string; value: string;
  onChange: (v: string, lat?: number, lng?: number) => void; dark: boolean;
}) {
  const [results, setResults] = useState<GeoResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const wrapRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleChange = useCallback((raw: string) => {
    onChange(raw);
    clearTimeout(timerRef.current);
    if (raw.length < 2) { setResults([]); setOpen(false); return; }
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(raw)}`);
        if (res.ok) {
          const json = await res.json();
          setResults(json.results ?? []);
          setOpen(true);
        }
      } catch { /* silent fail */ } finally { setLoading(false); }
    }, 380);
  }, [onChange]);

  const bd = dark ? "#1e293b" : "#e2e8f0";
  const bg = dark ? "#090d16" : "#ffffff";
  const tx = dark ? "#e2e8f0" : "#020617";

  return (
    <div className="relative" ref={wrapRef}>
      <label className="block font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: dark ? "#475569" : "#94a3b8" }}>
        {label}
      </label>
      <div className="relative flex items-center">
        <span className="absolute left-3 text-amber-500"><Icon.Pin /></span>
        <input
          type="text"
          value={value}
          onChange={e => handleChange(e.target.value)}
          placeholder={placeholder}
          style={{ borderColor: bd, backgroundColor: bg, color: tx }}
          className="w-full text-xs py-3 pl-8 pr-10 border rounded-sm outline-none placeholder-slate-500 focus:border-amber-500/50 transition-colors"
        />
        {loading && (
          <span className="absolute right-3">
            <svg className="w-3.5 h-3.5 animate-spin text-amber-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          </span>
        )}
      </div>
      {open && results.length > 0 && (
        <ul
          className="absolute top-full left-0 right-0 mt-1 border rounded-sm shadow-2xl z-[100001] max-h-48 overflow-y-auto"
          style={{ backgroundColor: bg, borderColor: bd }}
        >
          {results.map((r, i) => (
            <li key={i}>
              <button
                className="w-full text-left text-xs px-3 py-2.5 transition-colors"
                style={{ color: dark ? "#94a3b8" : "#64748b" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = dark ? "#0f172a" : "#f8fafc")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                onClick={() => { onChange(r.place_name, r.lat, r.lng); setOpen(false); setResults([]); }}
              >
                <span className="text-amber-500 mr-1.5">◈</span>{r.place_name}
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
  const [dark, setDark] = useState(true);
  const [mode, setMode] = useState<JourneyMode | null>(null);
  const [boarding, setBoarding] = useState("");
  const [boardingCoords, setBoardingCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [destination, setDestination] = useState("");
  const [destinationCoords, setDestinationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const d = stored !== null ? stored === "dark" : true;
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  // Colour tokens
  const canvas  = dark ? "#090d16" : "#f8fafc";
  const panel   = dark ? "#090d16" : "#ffffff";
  const bd      = dark ? "#1e293b" : "#e2e8f0";
  const tx      = dark ? "#e2e8f0" : "#020617";
  const muted   = dark ? "#64748b" : "#94a3b8";
  const sub     = dark ? "#475569" : "#64748b";
  const actBg   = dark ? "#f59e0b" : "#020617";
  const actTx   = dark ? "#020617" : "#ffffff";
  const altBg   = dark ? "#0f172a" : "#f1f5f9";

  const canBook = boarding.length > 2 && destination.length > 2 && mode && date && time;

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased" style={{ backgroundColor: canvas, color: tx }}>

      {/* ── STICKY HEADER ─────────────────────────────────────────────────── */}
      <header
        className="fixed top-0 left-0 right-0 z-[99999] border-b backdrop-blur-[12px]"
        style={{ backgroundColor: dark ? "rgba(9,13,22,0.92)" : "rgba(255,255,255,0.92)", borderColor: bd }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/"><GlydnWordmark dark={dark} /></Link>

          <nav className="hidden md:flex items-center gap-6">
            {[["About", "/about"], ["Services", "/services"], ["Clique", "/clique"]].map(([label, href]) => (
              <a key={label} href={href} className="font-mono text-[11px] uppercase tracking-widest transition-opacity hover:opacity-60" style={{ color: muted }}>
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={toggleDark} className="p-2 rounded-sm border transition-opacity hover:opacity-70" style={{ borderColor: bd, color: muted }}>
              {dark ? <Icon.Sun /> : <Icon.Moon />}
            </button>
            <a href="/rider" className="hidden md:block px-4 py-2 rounded-sm font-mono font-bold text-[11px] uppercase tracking-widest transition-opacity hover:opacity-90" style={{ backgroundColor: actBg, color: actTx }}>
              Cruiser
            </a>
            <a href="/driver" className="hidden md:block px-4 py-2 rounded-sm border font-mono font-bold text-[11px] uppercase tracking-widest transition-opacity hover:opacity-70" style={{ borderColor: bd, color: muted }}>
              Operator
            </a>
            {/* Hamburger */}
            <button onClick={() => setMenuOpen(o => !o)} className="flex md:hidden flex-col gap-1.5 p-2 border rounded-sm" style={{ borderColor: bd, color: muted }}>
              <span className={`block h-px w-4 bg-current transition-transform duration-200 ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`} />
              <span className={`block h-px w-4 bg-current transition duration-200 ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`block h-px w-4 bg-current transition-transform duration-200 ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t px-4 py-4 space-y-2" style={{ borderColor: bd, backgroundColor: panel }}>
            <a href="/rider" className="block w-full text-center py-2.5 rounded-sm font-mono font-bold text-[11px] uppercase tracking-widest" style={{ backgroundColor: actBg, color: actTx }}>Cruiser</a>
            <a href="/driver" className="block w-full text-center py-2.5 rounded-sm border font-mono font-bold text-[11px] uppercase tracking-widest" style={{ borderColor: bd, color: muted }}>Operator</a>
          </div>
        )}
      </header>

      <div className="h-16" />

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-12 md:py-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

        {/* LEFT — Hero copy */}
        <div className="lg:col-span-6 space-y-8">
          <div className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: "#f59e0b" }}>
              GLIDE IN THE FLIGHT-STYLE RIDE
            </span>
          </div>

          <h1 className="text-[42px] sm:text-[56px] lg:text-[64px] font-black uppercase leading-[0.95] tracking-tighter" style={{ color: tx }}>
            YOUR<br />
            CRUISE,<br />
            <span style={{ color: sub }}>PRECISELY</span><br />
            ROUTED
            <span
              aria-hidden
              style={{
                display: "inline-block", width: "0.2em", height: "0.2em",
                background: "#f59e0b", marginLeft: "0.06em", marginBottom: "0.08em",
                verticalAlign: "baseline",
              }}
            />
          </h1>

          <p className="font-mono text-sm leading-relaxed max-w-md" style={{ color: muted }}>
            Pre-schedule your Cruise. Select your Cabin. Board with precision. GLYDN operates on a structured departure model — never hailed, always reserved.
          </p>

          {/* Stats row */}
          <div className="flex gap-8 pt-2">
            {[["24hrs", "Advance Booking"], ["99.2%", "On-Time Boarding"], ["7", "Asset Classes"]].map(([val, label]) => (
              <div key={label}>
                <p className="font-black text-xl tracking-tight" style={{ color: "#f59e0b" }}>{val}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest mt-0.5" style={{ color: sub }}>{label}</p>
              </div>
            ))}
          </div>

          {/* App download QR */}
          <div className="pt-4 border-t space-y-3" style={{ borderColor: bd }}>
            <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: sub }}>Download the GLYDN App</p>
            <div className="flex gap-6">
              <div className="flex items-center gap-3">
                <QRBlock label="iOS" dark={dark} />
                <div className="flex items-center gap-1.5">
                  <Icon.Apple />
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: muted }}>App Store</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <QRBlock label="Android" dark={dark} />
                <div className="flex items-center gap-1.5">
                  <Icon.Android />
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: muted }}>Play Store</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — Booking panel */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end w-full">
          <div className="w-full max-w-[440px]">

            {/* Panel card */}
            <div className="rounded-sm border p-6 sm:p-8 space-y-5" style={{ backgroundColor: panel, borderColor: bd }}>

              {/* Journey mode toggle */}
              <div className="flex items-center gap-1 p-0.5 rounded-sm border" style={{ borderColor: bd }}>
                {(["one-way", "round"] as JourneyMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className="flex-1 py-2 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all"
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
                placeholder="Enter departure point…"
                value={boarding}
                dark={dark}
                onChange={(v, lat, lng) => {
                  setBoarding(v);
                  if (lat && lng) setBoardingCoords({ lat, lng });
                  else setBoardingCoords(null);
                }}
              />

              {/* Destination */}
              <LocationInput
                label="Destination"
                placeholder="Enter destination…"
                value={destination}
                dark={dark}
                onChange={(v, lat, lng) => {
                  setDestination(v);
                  if (lat && lng) setDestinationCoords({ lat, lng });
                  else setDestinationCoords(null);
                }}
              />

              {/* Date & time */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { type: "date", val: date, set: setDate, label: "Departure Date" },
                  { type: "time", val: time, set: setTime, label: "Departure Time" },
                ].map(({ type, val, set, label }) => (
                  <div key={type}>
                    <label className="block font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: sub }}>{label}</label>
                    <input
                      type={type}
                      value={val}
                      onChange={e => set(e.target.value)}
                      style={{ borderColor: bd, backgroundColor: altBg, color: tx }}
                      className="w-full text-xs py-2.5 px-3 border rounded-sm outline-none focus:border-amber-500/50 transition-colors"
                    />
                  </div>
                ))}
              </div>

              {/* Reserve CTA */}
              <button
                disabled={!canBook}
                onClick={() => window.location.href = "/bookings/new"}
                style={{
                  backgroundColor: canBook ? "#f59e0b" : (dark ? "#1e293b" : "#e2e8f0"),
                  color: canBook ? "#020617" : muted,
                }}
                className="w-full py-3.5 font-black text-xs uppercase tracking-widest rounded-sm transition-all disabled:cursor-not-allowed"
              >
                {canBook ? "Reserve a Cruise →" : "Complete Details to Reserve"}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3" style={{ color: bd }}>
                <span className="flex-1 h-px bg-current" />
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: muted }}>account</span>
                <span className="flex-1 h-px bg-current" />
              </div>

              {/* Auth links */}
              <div className="grid grid-cols-2 gap-2">
                <a href="/login" className="text-center py-2.5 border rounded-sm font-mono font-bold text-[10px] uppercase tracking-widest transition-opacity hover:opacity-70" style={{ borderColor: bd, color: muted }}>
                  Log In
                </a>
                <a href="/register" className="text-center py-2.5 rounded-sm font-mono font-bold text-[10px] uppercase tracking-widest transition-opacity hover:opacity-90" style={{ backgroundColor: actBg, color: actTx }}>
                  Register
                </a>
              </div>

              {/* System status */}
              <div className="pt-3 border-t flex items-center justify-between font-mono text-[9px] uppercase tracking-widest" style={{ borderColor: bd, color: sub }}>
                <span>VINCENTY GEODETIC ENGINE</span>
                <span className="text-emerald-500 flex items-center gap-1"><span className="animate-pulse">●</span> THE GRID ONLINE</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <footer className="border-t mt-16" style={{ backgroundColor: panel, borderColor: bd }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="space-y-4 md:col-span-2">
              <GlydnWordmark dark={dark} />
              <p className="font-mono text-[11px] leading-relaxed max-w-xs lowercase tracking-wide" style={{ color: muted }}>
                premium scheduled ground transport. structured boarding. social connectivity. smart escrow.
              </p>
              {/* Footer QR codes */}
              <div className="flex gap-4 pt-2">
                <QRBlock label="iOS" dark={dark} />
                <QRBlock label="Android" dark={dark} />
              </div>
            </div>
            <div>
              <h4 className="font-mono font-black text-[10px] uppercase tracking-widest mb-4" style={{ color: sub }}>Platform</h4>
              <ul className="space-y-2.5 font-mono text-[11px]" style={{ color: muted }}>
                {[["Reserve a Cruise", "/bookings/new"], ["Operator Portal", "/driver"], ["Clique", "/clique"], ["Cliqque", "/cliqque"]].map(([l, h]) => (
                  <li key={l}><a href={h} className="transition-opacity hover:opacity-70">{l}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-mono font-black text-[10px] uppercase tracking-widest mb-4" style={{ color: sub }}>Company</h4>
              <ul className="space-y-2.5 font-mono text-[11px]" style={{ color: muted }}>
                {[["About", "/about"], ["Services", "/services"], ["Careers", "/careers"], ["Privacy", "/privacy"], ["Support", "mailto:support@glydn.live"]].map(([l, h]) => (
                  <li key={l}><a href={h} className="transition-opacity hover:opacity-70">{l}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: bd }}>
            <p className="font-mono text-[10px]" style={{ color: sub }}>© {new Date().getFullYear()} GLYDN. All rights reserved.</p>
            <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider" style={{ color: muted }}>
              <a href="/rider" className="transition-opacity hover:opacity-70">Cruiser</a>
              <a href="/driver" className="transition-opacity hover:opacity-70">Operator</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}