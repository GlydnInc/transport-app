"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useServiceWorker } from "@/hooks/useServiceWorker";
import type { SmoothedTelemetry } from "@/lib/kalman-gps";
import type { TrackerStatus } from "@/components/map/DriverTracker";
import { createBrowserClient } from "@supabase/ssr";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface RideOffer {
  offer_id: string;
  booking_id: string;
  rider_name: string;
  pickup_address: string;
  dropoff_address: string;
  distance_km: number;
  fare_ngn: number;
  expires_at: number;
}

type OfferDecision = "idle" | "accepting" | "declining" | "accepted" | "declined";

const OFFER_TTL_MS = 25_000;
const CHANNEL_NAME = "driver-ride-offers";

const DriverTracker = dynamic(() => import("@/components/map/DriverTracker"), { ssr: false });

type FleetType = "hybrid" | "petrol" | "ev";

function GlydnWordmark({ isDarkMode }: { isDarkMode: boolean }) {
  const brandColor = isDarkMode ? "#94a3b8" : "#020617";
  return (
    <div className="inline-flex items-center shrink-0">
      <svg viewBox="0 0 160 32" className="h-7 w-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <text x="0" y="26" fill={brandColor} style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 900, fontSize: '30px', letterSpacing: '0.2em' }}>
          GLYDN
        </text>
      </svg>
    </div>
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

function formatDuration(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

function formatDistance(m: number): string {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

function formatSpeed(mps: number | null): string {
  if (mps == null) return "— km/h";
  return `${(mps * 3.6).toFixed(1)} km/h`;
}

function formatHeading(h: number | null): string {
  if (h == null) return "—°";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return `${dirs[Math.round(h / 45) % 8]} ${Math.round(h)}°`;
}

function statusColor(status: TrackerStatus): string {
  switch (status) {
    case "active": return "bg-emerald-500";
    case "acquiring": return "bg-amber-400 animate-pulse";
    case "offline": return "bg-orange-500";
    case "error": return "bg-red-500";
    default: return "bg-slate-600";
  }
}

function statusLabel(status: TrackerStatus): string {
  switch (status) {
    case "active": return "Live Telemetry Feed";
    case "acquiring": return "Acquiring GPS Link…";
    case "offline": return "Offline — Caching Packets";
    case "error": return "Telemetry Error";
    default: return "System Standby";
  }
}

function MetricCard({ label, value, sub, d }: { label: string; value: string; sub?: string; d: boolean }) {
  return (
    <div 
      className="rounded-sm border px-4 py-3 flex flex-col gap-0.5 transition-colors duration-200"
      style={{
        backgroundColor: d ? "#1E293B" : "#F1F5F9",
        borderColor: d ? "#334155" : "#CBD5E1"
      }}
    >
      <span 
        className="text-[10px] uppercase tracking-widest font-bold font-mono"
        style={{ color: d ? "#94A3B8" : "#64748B" }}
      >
        {label}
      </span>
      <span 
        className="text-xl font-black font-mono tabular-nums"
        style={{ color: d ? "#CBD5E1" : "#020617" }}
      >
        {value}
      </span>
      {sub && (
        <span className="text-[11px]" style={{ color: d ? "#64748B" : "#475569" }}>
          {sub}
        </span>
      )}
    </div>
  );
}

function Spinner({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center justify-center">
      <span className={`w-3 h-3 border border-t-transparent rounded-full animate-spin ${
        dark ? "border-neutral-950" : "border-slate-400"
      }`} />
    </span>
  );
}

const DRIVER_ENABLED = process.env.NEXT_PUBLIC_FEATURE_DRIVER_DASHBOARD !== "false";
const MOCK_DRIVER_ID = "driver_001";

export default function DriverPage() {
  useServiceWorker();
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<"HUD" | "CONDUCT" | "VETTING">("HUD");
  const [fleetSelection, setFleetSelection] = useState<FleetType>("hybrid");
  const [tripId] = useState<string | null>(null);
  const [, setLastTelemetry] = useState<SmoothedTelemetry | null>(null);

  const [isTrackingOnline, setIsTrackingOnline] = useState(false);
  const [offer, setOffer] = useState<RideOffer | null>(null);
  const [decision, setDecision] = useState<OfferDecision>("idle");
  const [ttlPct, setTtlPct] = useState(100);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ttlIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleTelemetry = useCallback((t: SmoothedTelemetry) => {
    setLastTelemetry(t);
  }, []);

  const baseTariffPerKm = 480;
  const platformFeePercentage = 0.14;

  const fleetMetrics = {
    hybrid: { name: "Petrol-Electric Hybrid", consumption: "4.2L / 100km", weeklyLease: 85000, multi: 1.15, description: "Maximum operational runtime. Ideal balance for city traffic optimization." },
    petrol: { name: "Standard Combustion", consumption: "8.5L / 100km", weeklyLease: 60000, multi: 1.00, description: "Traditional platform choice. High exposure to fuel pricing volatility." },
    ev: { name: "Full Battery Electric (BEV)", consumption: "15 kWh / 100km", weeklyLease: 110000, multi: 1.30, description: "Premium tier allocation. Zero tailpipe emissions, lowest variable fuel cost." }
  };

  const startTTLCountdown = useCallback((expiresAt: number) => {
    if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    ttlIntervalRef.current = setInterval(() => {
      const remaining = expiresAt - Date.now();
      const pct = Math.max(0, (remaining / OFFER_TTL_MS) * 100);
      setTtlPct(pct);
      if (pct === 0) {
        clearInterval(ttlIntervalRef.current!);
        setOffer(null);
        setDecision("idle");
      }
    }, 80);
  }, []);

  const scheduleOfferExpiry = useCallback((expiresAt: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setOffer(null);
      setDecision("idle");
      setTtlPct(100);
    }, Math.max(0, expiresAt - Date.now()));
  }, []);

  useEffect(() => {
    const handleMockTrigger = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        const expiresAt = Date.now() + OFFER_TTL_MS;
        setOffer({ ...customEvent.detail, expires_at: expiresAt });
        setDecision("idle");
        setTtlPct(100);
        startTTLCountdown(expiresAt);
        scheduleOfferExpiry(expiresAt);
      }
    };

    window.addEventListener("glydn_mock_offer", handleMockTrigger);
    return () => window.removeEventListener("glydn_mock_offer", handleMockTrigger);
  }, [startTTLCountdown, scheduleOfferExpiry]);

  useEffect(() => {
    if (!isTrackingOnline) {
      channelRef.current?.unsubscribe();
      channelRef.current = null;
      return;
    }

    const channel = supabase
      .channel(CHANNEL_NAME, { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "ride_offer" }, ({ payload }: { payload: RideOffer }) => {
        if (decision === "idle" || decision === "declined") {
          const expiresAt = Date.now() + OFFER_TTL_MS;
          setOffer({ ...payload, expires_at: expiresAt });
          setDecision("idle");
          setTtlPct(100);
          startTTLCountdown(expiresAt);
          scheduleOfferExpiry(expiresAt);
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      if (timerRef.current) clearTimeout(timerRef.current);
      if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    };
  }, [isTrackingOnline, decision, startTTLCountdown, scheduleOfferExpiry, supabase]);

  const handleAccept = async () => {
    if (!offer || decision !== "idle") return;
    setDecision("accepting");

    const { error } = await supabase
      .from("bookings")
      .update({ status: "confirmed", checked_in_at: new Date().toISOString() })
      .eq("id", offer.booking_id);

    if (error) {
      console.error("[driver] allocation update failure:", error.message);
      setDecision("idle");
      return;
    }

    await supabase.channel(CHANNEL_NAME).send({
      type: "broadcast",
      event: "offer_response",
      payload: { offer_id: offer.offer_id, booking_id: offer.booking_id, decision: "accepted" },
    });

    setDecision("accepted");
    if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
  };

  const handleDecline = async () => {
    if (!offer || decision !== "idle") return;
    setDecision("declining");

    await supabase.channel(CHANNEL_NAME).send({
      type: "broadcast",
      event: "offer_response",
      payload: { offer_id: offer.offer_id, booking_id: offer.booking_id, decision: "declined" },
    });

    setTimeout(() => {
      setOffer(null);
      setDecision("idle");
      setTtlPct(100);
      if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    }, 600);
  };

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const dark = stored !== null ? stored === "dark" : true;
    setIsDarkMode(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  const d = isDarkMode;
  const canvasBg        = d ? "#0f172a" : "#F8FAFC";
  const actionBtnBg     = d ? "#f59e0b" : "#020617";
  const actionBtnText   = d ? "#0a0a0a" : "#FFFFFF";
  const secondaryBorder = d ? "#1E293B" : "#E2E8F0";
  const secondaryText   = d ? "#94A3B8" : "#64748B";
  const sublineColor    = d ? "#475569" : "#64748B";

  const activeFleet = fleetMetrics[fleetSelection] || fleetMetrics.hybrid;
  const calculatedGrossPerKm = baseTariffPerKm * activeFleet.multi;
  const netDriverSharePerKm = calculatedGrossPerKm * (1 - platformFeePercentage);

  const ttlColor = ttlPct > 60 ? "bg-amber-500" : ttlPct > 30 ? "bg-orange-500" : "bg-red-500";

  if (!DRIVER_ENABLED) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400 text-sm">Driver dashboard is disabled.</p>
      </main>
    );
  }

  return (
    <div
      className="min-h-screen font-sans antialiased transition-colors duration-200 w-full overflow-x-hidden flex flex-col justify-between"
      style={{ backgroundColor: canvasBg, color: d ? "#cbd5e1" : "#020617" }}
    >
      <header
        className="fixed top-0 left-0 right-0 h-auto py-4 md:h-24 border-b z-[99999] backdrop-blur-[12px]"
        style={{
          backgroundColor: d ? "#090D16" : "#FFFFFF",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex items-center gap-4">
            {/* ── HIGH-CONTRAST CONSOLE BUTTON CRADLE ── */}
            <button
              onClick={() => {
                setIsTrackingOnline((v) => !v);
                if (isTrackingOnline) {
                  setOffer(null);
                  setDecision("idle");
                }
              }}
              style={{
                backgroundColor: isTrackingOnline ? "#f59e0b" : (d ? "transparent" : "#020617"),
                borderColor: isTrackingOnline ? "#f59e0b" : (d ? "#334155" : "#020617"),
                color: isTrackingOnline ? "#0a0a0a" : (d ? "#f59e0b" : "#FFFFFF")
              }}
              className="relative flex items-center gap-2 px-5 py-2 border rounded-sm text-[11px] tracking-widest uppercase transition-all duration-200 font-mono font-bold shadow-sm active:scale-95"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isTrackingOnline ? "bg-black animate-pulse" : (d ? "bg-amber-500" : "bg-emerald-400")}`} />
              CONSOLE
            </button>

            <button
              onClick={toggleTheme}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="p-2 border bg-transparent rounded-sm transition-all hover:opacity-80 outline-none"
              aria-label="Toggle Theme"
            >
              {d ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      <div className="h-28 md:h-32" />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-4 w-full flex-1 flex flex-col gap-6">
        
        {/* ── HIGH-CONTRAST ALLOCATION BANNER LAYER ── */}
        {offer && decision !== "accepted" && (
          <div className="w-full border border-amber-500/40 bg-slate-900 rounded-sm overflow-hidden font-mono text-slate-300 animate-in slide-in-from-top-3 duration-300 shadow-xl z-50">
            <div className="h-[3px] bg-slate-800 w-full">
              <div className={`h-full transition-all duration-100 ${ttlColor}`} style={{ width: `${ttlPct}%` }} />
            </div>
            <div className="px-6 py-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div>
                  <p className="text-[10px] text-amber-500 tracking-[0.2em] uppercase font-bold mb-1">INCOMING ALLOCATION REQUEST</p>
                  <p className="text-slate-100 text-base font-semibold tracking-wide">{offer.rider_name}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-amber-500 text-xl font-black tracking-tight">₦{offer.fare_ngn.toLocaleString("en-NG")}</p>
                  <p className="text-slate-400 text-xs">{offer.distance_km} km estimate</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-b border-slate-800 py-4 mb-5 text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 tracking-wider block uppercase font-bold">From Route Origin:</span>
                  <p className="text-slate-300 truncate mt-0.5">{offer.pickup_address}</p>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 tracking-wider block uppercase font-bold">To Destination Vector:</span>
                  <p className="text-slate-300 truncate mt-0.5">{offer.dropoff_address}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleDecline}
                  disabled={decision !== "idle"}
                  className="py-3 border border-slate-700 text-slate-400 text-xs tracking-widest uppercase rounded-sm hover:border-slate-500 hover:text-slate-200 disabled:opacity-40 transition-all font-bold"
                >
                  {decision === "declining" ? <Spinner /> : "Decline Vector"}
                </button>
                <button
                  onClick={handleAccept}
                  disabled={decision !== "idle"}
                  className="py-3 bg-amber-500 text-neutral-950 text-xs tracking-widest uppercase rounded-sm hover:bg-amber-400 disabled:opacity-40 transition-all font-black"
                >
                  {decision === "accepting" ? <Spinner dark /> : "Accept Journey Slot"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── ASSIGNED JOURNEY SLOT ── */}
        {decision === "accepted" && offer && (
          <div className="w-full border border-emerald-500/40 bg-slate-900 rounded-sm px-6 py-5 font-mono text-slate-300 animate-in fade-in duration-300 shadow-lg">
            <p className="text-[10px] text-emerald-400 tracking-[0.25em] uppercase font-bold mb-1">ALLOTMENT ASSIGNED & LOCKED</p>
            <p className="text-slate-200 text-sm">Intercept passenger target coordinate: <span className="text-amber-500 font-bold">{offer.pickup_address}</span></p>
            <p className="text-slate-500 text-[11px] mt-2">Core Registry Key: #{offer.booking_id.slice(0, 8).toUpperCase()}</p>
          </div>
        )}

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <span style={{ color: sublineColor }} className="text-[10px] font-bold tracking-[0.25em] uppercase block">
                Dashboard
              </span>
              <h1 
                className="text-3xl sm:text-4xl font-black uppercase tracking-tight transition-colors duration-200" 
                style={{ color: d ? "#CBD5E1" : "#020617" }}
              >
                AMBASSADOR CONSOLE
              </h1>
            </div>

            <nav className="flex gap-4 border-b pb-px font-mono text-xs uppercase tracking-wider" style={{ borderColor: secondaryBorder }}>
              {(["HUD", "CONDUCT", "VETTING"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="pb-3 border-b-2 font-bold transition-all outline-none"
                  style={{
                    borderColor: activeTab === tab ? (d ? "#f59e0b" : "#020617") : "transparent",
                    color: activeTab === tab ? (d ? "#f59e0b" : "#020617") : secondaryText
                  }}
                >
                  {tab === "HUD" ? "Execution Space" : tab === "CONDUCT" ? "Code of Conduct" : "Vetting Registry"}
                </button>
              ))}
            </nav>

            <div
              className="p-6 sm:p-8 border rounded-sm transition-colors duration-200"
              style={{ background: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }}
            >
              {activeTab === "HUD" && (
                <div className="space-y-6">
                  <DriverTracker
                    driverId={MOCK_DRIVER_ID}
                    tripId={tripId}
                    intervalMs={2000}
                    minDeltaMeters={5}
                    onTelemetry={handleTelemetry}
                  >
                    {({ state, start, stop }) => (
                      <>
                        <div 
                          className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-sm border px-4 py-3 transition-colors duration-200"
                          style={{
                            backgroundColor: d ? "#1E293B" : "#F1F5F9",
                            borderColor: d ? "#334155" : "#CBD5E1"
                          }}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${statusColor(state.status)}`} />
                          <span className="text-xs font-bold font-mono uppercase flex-1" style={{ color: d ? "#CBD5E1" : "#020617" }}>
                            {statusLabel(state.status)}
                          </span>
                          {state.offlineQueueDepth > 0 && (
                            <span className="text-xs text-amber-500 font-mono mr-2 font-bold animate-pulse">
                              {state.offlineQueueDepth} Packets Cached Offline
                            </span>
                          )}
                          {state.status === "idle" || state.status === "error" ? (
                            <button
                              onClick={start}
                              style={{ backgroundColor: d ? "#059669" : "#020617" }}
                              className="rounded-sm hover:opacity-90 active:scale-95 transition-all px-5 py-1.5 text-xs font-mono font-bold text-slate-100 uppercase"
                            >
                              LINK
                            </button>
                          ) : (
                            <button
                              onClick={stop}
                              style={{ backgroundColor: d ? "#475569" : "#E2E8F0", color: d ? "#F1F5F9" : "#020617" }}
                              className="rounded-sm hover:opacity-90 active:scale-95 transition-all px-5 py-1.5 text-xs font-mono font-bold uppercase border border-transparent"
                            >
                              UNLINK
                            </button>
                          )}
                        </div>

                        {state.error && (
                          <div className="rounded-sm border border-red-800/60 bg-red-950/40 px-4 py-3">
                            <p className="text-xs text-red-400 font-mono font-bold">{state.error}</p>
                          </div>
                        )}

                        {/* ── TELEMETRY DISPLAY METRICS CONTAINER ── */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          <MetricCard label="Speed Velocity" value={formatSpeed(state.telemetry?.speed ?? null)} d={d} />
                          <MetricCard label="Heading Vector" value={formatHeading(state.telemetry?.heading ?? null)} d={d} />
                          <MetricCard label="Linear Distance" value={formatDistance(state.distanceTravelled)} d={d} />
                          <MetricCard label="Session Run" value={formatDuration(state.sessionSeconds)} d={d} />
                          <MetricCard label="GPS Margin" value={state.telemetry ? `±${Math.round(state.telemetry.accuracy)} m` : "—"} d={d} />
                          <MetricCard label="Altimeter" value={state.telemetry?.altitude != null ? `${Math.round(state.telemetry.altitude)} m` : "—"} d={d} />
                        </div>

                        {state.telemetry && (
                          <div 
                            className="rounded-sm border px-4 py-3"
                            style={{
                              backgroundColor: d ? "#1E293B" : "#F1F5F9",
                              borderColor: d ? "#334155" : "#CBD5E1"
                            }}
                          >
                            <p className="text-[10px] uppercase tracking-widest mb-2 font-mono font-bold" style={{ color: d ? "#94A3B8" : "#64748B" }}>Position Geodetic Matrix</p>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                              <div>
                                <span className="text-[11px] font-mono font-bold" style={{ color: d ? "#64748B" : "#94A3B8" }}>Latitude Coordinate</span>
                                <p className="font-mono text-sm font-black" style={{ color: d ? "#CBD5E1" : "#020617" }}>{state.telemetry.lat.toFixed(7)}</p>
                              </div>
                              <div>
                                <span className="text-[11px] font-mono font-bold" style={{ color: d ? "#64748B" : "#94A3B8" }}>Longitude Coordinate</span>
                                <p className="font-mono text-sm font-black" style={{ color: d ? "#CBD5E1" : "#020617" }}>{state.telemetry.lng.toFixed(7)}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </DriverTracker>

                  <div className="pt-4 border-t" style={{ borderColor: secondaryBorder }}>
                    <h2 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: d ? "#CBD5E1" : "#020617" }}>Fleet Vehicle Optimization Strategy</h2>
                    <p style={{ color: secondaryText }} className="text-xs leading-relaxed max-w-2xl">
                      Select a powertrain topology configuration to preview real-time asset yields, operational fuel burn offsets, and platform tariff tier parameters.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(["hybrid", "petrol", "ev"] as FleetType[]).map(type => (
                      <button
                        key={type}
                        onClick={() => setFleetSelection(type)}
                        className="border p-4 rounded-sm text-left flex flex-col justify-between transition-all outline-none"
                        style={{
                          borderColor: fleetSelection === type ? (d ? "#f59e0b" : "#020617") : secondaryBorder,
                          backgroundColor: fleetSelection === type ? (d ? "#1e293b" : "#F1F5F9") : "transparent"
                        }}
                      >
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold block mb-1" style={{ color: fleetSelection === type ? "#f59e0b" : secondaryText }}>
                          {type}
                        </span>
                        <span className="text-xs font-bold uppercase truncate" style={{ color: d ? "#CBD5E1" : "#020617" }}>
                          {fleetMetrics[type].name}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="p-4 border font-mono rounded-sm space-y-2 text-xs" style={{ borderColor: secondaryBorder, backgroundColor: d ? "#0F172A" : "#F8FAFC" }}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Topology Specifications:</div>
                    <div><span style={{ color: secondaryText }}>Configuration Name:</span> <span style={{ color: d ? "#CBD5E1" : "#020617" }}>{activeFleet.name}</span></div>
                    <div><span style={{ color: secondaryText }}>Estimated Consumption Rate:</span> <span style={{ color: d ? "#CBD5E1" : "#020617" }}>{activeFleet.consumption}</span></div>
                    <div><span style={{ color: secondaryText }}>Base Weekly Asset Lease allocation:</span> <span style={{ color: d ? "#CBD5E1" : "#020617" }}>₦{activeFleet.weeklyLease.toLocaleString()}</span></div>
                    <p style={{ color: secondaryText, borderColor: secondaryBorder }} className="text-[11px] font-sans pt-2 leading-relaxed border-t mt-2">
                      {activeFleet.description}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: d ? "#CBD5E1" : "#020617" }}>Estimated Platform Matrix Calculation</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border p-4 rounded-sm" style={{ borderColor: secondaryBorder }}>
                        <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-wider block mb-1">Base Gross Tariff</span>
                        <span className="text-xl font-mono font-bold" style={{ color: d ? "#CBD5E1" : "#020617" }}>₦{calculatedGrossPerKm.toFixed(2)}<span className="text-xs font-sans font-normal text-slate-500"> / km</span></span>
                      </div>
                      <div className="border p-4 rounded-sm" style={{ borderColor: secondaryBorder }}>
                        <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-wider block mb-1">Net Delivery Payout (Less 14%)</span>
                        <span className="text-xl font-mono font-bold text-emerald-500">₦{netDriverSharePerKm.toFixed(2)}<span className="text-xs font-sans font-normal text-slate-500"> / km</span></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "CONDUCT" && (
                <div className="space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: d ? "#CBD5E1" : "#020617" }}>Ambassador Rules Framework</h2>
                  <div className="space-y-3 font-mono text-xs leading-relaxed" style={{ color: secondaryText }}>
                    <p className="border-l-2 pl-3" style={{ borderColor: secondaryBorder }}>
                      <strong className="text-slate-400 block mb-0.5">1. Uniformity Protocol</strong>
                      Company polo shirts must be fully tucked into clean, dark tailored trousers with matching closed formal black footwear. Casual elements are prohibited.
                    </p>
                    <p className="border-l-2 pl-3" style={{ borderColor: secondaryBorder }}>
                      <strong className="text-slate-400 block mb-0.5">2. Composure Matrix</strong>
                      Maintain baseline communication standards. Zero tolerance policies are enforced for customer interface escalations or detours without route clearance.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "VETTING" && (
                <div className="space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: d ? "#CBD5E1" : "#020617" }}>High-Vetting Identity Monitoring</h2>
                  <p style={{ color: secondaryText }} className="text-xs font-mono leading-relaxed">
                    Continuous criminal record updates, verified local guarantor networks, and live biometric facial matching remain persistently active inside the asset tracking safety stream.
                  </p>
                  <div className="p-4 border rounded-sm font-mono text-[11px] text-amber-500 bg-amber-500/5 border-amber-500/20">
                    CRITICAL LOGS: Security configuration checks validated. All guarantor background registers clear.
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="border rounded-sm p-6" style={{ background: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }}>
              <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: d ? "#CBD5E1" : "#020617" }}>Operator Onboarding</h3>
              <p style={{ color: secondaryText }} className="text-xs leading-relaxed mb-4">
                Submit identity validation requirements to check platform activation status slots inside your regional hub.
              </p>
              <button style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="w-full py-2.5 font-bold text-[10px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 outline-none">
                Apply to Drive
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t mt-12" style={{ backgroundColor: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 w-full sm:w-auto justify-between sm:justify-end">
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
