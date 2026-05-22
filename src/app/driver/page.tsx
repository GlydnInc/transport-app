"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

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

export default function DriverPage() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<"HUD" | "CONDUCT" | "VETTING">("HUD");
  const [fleetSelection, setFleetSelection] = useState<FleetType>("hybrid");

  const baseTariffPerKm = 480;
  const platformFeePercentage = 0.14;

  const fleetMetrics = {
    hybrid: { name: "Petrol-Electric Hybrid", consumption: "4.2L / 100km", weeklyLease: 85000, multi: 1.15, description: "Maximum operational runtime. Ideal balance for city traffic optimization." },
    petrol: { name: "Standard Combustion", consumption: "8.5L / 100km", weeklyLease: 60000, multi: 1.00, description: "Traditional platform choice. High exposure to fuel pricing volatility." },
    ev: { name: "Full Battery Electric (BEV)", consumption: "15 kWh / 100km", weeklyLease: 110000, multi: 1.30, description: "Premium tier allocation. Zero tailpipe emissions, lowest variable fuel cost." }
  };

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const dark = stored !== null ? stored === "dark" : true;
    setIsDarkMode(dark);
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  const d = isDarkMode;
  const canvasBg        = d ? "#0f172a" : "#F8FAFC";
  const textPrimary     = d ? "#FFFFFF" : "#020617";
  const actionBtnBg     = d ? "#FFFFFF" : "#020617";
  const actionBtnText   = d ? "#020617" : "#FFFFFF";
  const secondaryBorder = d ? "#1E293B" : "#E2E8F0";
  const secondaryText   = d ? "#94A3B8" : "#64748B";
  const sublineColor    = d ? "#475569" : "#64748B";

  const activeFleet = fleetMetrics[fleetSelection];
  const calculatedGrossPerKm = baseTariffPerKm * activeFleet.multi;
  const netDriverSharePerKm = calculatedGrossPerKm * (1 - platformFeePercentage);

  return (
    <div
      className="min-h-screen font-sans antialiased transition-colors duration-200 w-full overflow-x-hidden flex flex-col justify-between"
      style={{ backgroundColor: canvasBg, color: textPrimary }}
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

          <div className="flex items-center gap-3">
            <span style={{ color: secondaryText }} className="text-[11px] font-mono uppercase tracking-widest font-bold">
              Driver Portal
            </span>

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

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 md:py-12 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2">
            <span style={{ color: sublineColor }} className="text-[10px] font-bold tracking-[0.25em] uppercase block">
              Operator Operations & Logistics
            </span>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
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
                  borderColor: activeTab === tab ? (d ? "#FFFFFF" : "#020617") : "transparent",
                  color: activeTab === tab ? textPrimary : secondaryText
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
                <div>
                  <h2 className="text-sm font-black uppercase tracking-widest mb-2">Fleet Vehicle Optimization Strategy</h2>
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
                        borderColor: fleetSelection === type ? textPrimary : secondaryBorder,
                        backgroundColor: fleetSelection === type ? (d ? "#1E293B" : "#F1F5F9") : "transparent"
                      }}
                    >
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold block mb-1">
                        {type}
                      </span>
                      <span className="text-xs font-bold uppercase truncate">
                        {fleetMetrics[type].name}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="p-4 border font-mono rounded-sm space-y-2 text-xs" style={{ borderColor: secondaryBorder, backgroundColor: d ? "#0F172A" : "#F8FAFC" }}>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Topology Specifications:</div>
                  <div><span style={{ color: secondaryText }}>Configuration Name:</span> {activeFleet.name}</div>
                  <div><span style={{ color: secondaryText }}>Estimated Consumption Rate:</span> {activeFleet.consumption}</div>
                  <div><span style={{ color: secondaryText }}>Base Weekly Asset Lease allocation:</span> ₦{activeFleet.weeklyLease.toLocaleString()}</div>
                  <p style={{ color: secondaryText, borderColor: secondaryBorder }} className="text-[11px] font-sans pt-2 leading-relaxed border-t mt-2">
                    {activeFleet.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest mb-4">Estimated Platform Matrix Calculation</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border p-4 rounded-sm" style={{ borderColor: secondaryBorder }}>
                      <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-wider block mb-1">Base Cross Tariff</span>
                      <span className="text-xl font-mono font-bold">₦{calculatedGrossPerKm.toFixed(2)}<span className="text-xs font-sans font-normal text-slate-500"> / km</span></span>
                    </div>
                    <div className="border p-4 rounded-sm" style={{ borderColor: secondaryBorder }}>
                      <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-wider block mb-1">Net Delivery Payout (Less 14%)</span>
                      <span className="text-xl font-mono font-bold text-emerald-500">₦{netDriverSharePerKm.toFixed(2)}<span className="text-xs font-sans font-normal text-slate-500"> / km</span></span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t text-center font-mono text-[11px]" style={{ borderColor: secondaryBorder, color: secondaryText }}>
                  AWAITING SYSTEM ORDER DISPATCH LOGS...
                </div>
              </div>
            )}

            {activeTab === "CONDUCT" && (
              <div className="space-y-4">
                <h2 className="text-sm font-black uppercase tracking-widest mb-2">Ambassador Rules Framework</h2>
                <div className="space-y-3 font-mono text-xs leading-relaxed" style={{ color: secondaryText }}>
                  <p className="border-l-2 pl-3" style={{ borderColor: secondaryBorder }}>
                    <strong className="text-slate-300 block mb-0.5">1. Uniformity Protocol</strong>
                    Company polo shirts must be fully tucked into clean, dark tailored trousers with matching closed formal black footwear. Casual elements are prohibited.
                  </p>
                  <p className="border-l-2 pl-3" style={{ borderColor: secondaryBorder }}>
                    <strong className="text-slate-300 block mb-0.5">2. Composure Matrix</strong>
                    Maintain baseline communication standards. Zero tolerance policies are enforced for customer interface escalations or detours without route clearance.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "VETTING" && (
              <div className="space-y-4">
                <h2 className="text-sm font-black uppercase tracking-widest mb-2">High-Vetting Identity Monitoring</h2>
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
            <h3 className="text-xs font-black uppercase tracking-widest mb-3">Operator Onboarding</h3>
            <p style={{ color: secondaryText }} className="text-xs leading-relaxed mb-4">
              Submit identity validation requirements to check platform activation status slots inside your regional hub.
            </p>
            <button style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="w-full py-2.5 font-bold text-[10px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 outline-none">
              Apply to Drive
            </button>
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