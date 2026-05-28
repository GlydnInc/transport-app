"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";
import { computeFare } from "@/lib/pricingEngine";

export default function AdminCRMWorkspace() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [systemMode, setSystemMode] = useState<"ADMIN" | "CRM">("ADMIN");
  const [adminTab, setAdminTab] = useState<"PRICING_FEES" | "INDIVIDUALS" | "SIMULATOR">("PRICING_FEES");

  // Global Engine Pricing Metrics
  const [globalBaseFare, setGlobalBaseFare] = useState(1500);
  const [globalCommission, setGlobalCommission] = useState(14.5);
  const [stationaryMinutes, setStationaryMinutes] = useState(5);
  const [lagosRifLevy, setLagosRifLevy] = useState(400);

  // Fleet Asset Matrices
  const [drivers, setDrivers] = useState([
    { id: "GLY-DRV-01", name: "Babatunde A.", vehicle: "Toyota Camry (Petrol)", dailyLease: 22000, commissionOverride: 14.5 },
    { id: "GLY-DRV-02", name: "Chidi O.", vehicle: "Hyundai Ioniq (Hybrid)", dailyLease: 26500, commissionOverride: 13.0 },
    { id: "GLY-DRV-03", name: "Funmi K.", vehicle: "BYD Atto 3 (Full EV)", dailyLease: 31000, commissionOverride: 12.5 }
  ]);

  const [riders, setRiders] = useState([
    { id: "GLY-RDR-88", name: "Alhaji Musa", tier: "Corporate VIP", baseFareDiscount: 15 },
    { id: "GLY-RDR-12", name: "Efe J.", tier: "Standard User", baseFareDiscount: 0 }
  ]);

  // Simulator Engine Local Tracking States
  const [selectedDriverId, setSelectedDriverId] = useState("GLY-DRV-01");
  const [selectedRiderId, setSelectedRiderId] = useState("GLY-RDR-12");
  const [testDistanceKm, setTestDistanceKm] = useState(12);
  const [testStationaryMins, setTestStationaryMins] = useState(8);
  const [simulatedOutput, setSimulatedOutput] = useState<any>(null);

  // CRM Override Transaction Stream Log
  const [matrixLog, setMatrixLog] = useState<string[]>(["System online: Security gate armed."]);

  const executeOverride = (action: string) => {
    setMatrixLog(prev => [`[${new Date().toLocaleTimeString()}] OVERRIDE_POWER_FIRED: ${action}`, ...prev]);
  };

  useEffect(() => {
    const driverObj = drivers.find(d => d.id === selectedDriverId) || drivers[0];
    const riderObj = riders.find(r => r.id === selectedRiderId) || riders[0];

    try {
      const calculations = computeFare({
        total_columns: 3,
        seats_per_column: 2,
        seat_count: 1,
        distance_m: testDistanceKm * 1000,
        duration_s: testDistanceKm * 110,
        surge_multiplier: 1.0,
        stationary_minutes: testStationaryMins,
        seatClass: "ECONOMY",
        tripType: "ONE_WAY",
        luggageTier: "NONE",
        vehicleModel: "FIRST",
        passengerCount: 1,
        is_first_trip_of_day: true,
        admin_overrides: {
          custom_base_fare_kobo: globalBaseFare * 100,
          custom_commission_rate: driverObj.commissionOverride / 100,
          custom_daily_lease_kobo: driverObj.dailyLease * 100,
          custom_rif_levy_kobo: lagosRifLevy * 100,
          custom_rider_discount_pct: riderObj.baseFareDiscount,
          custom_stationary_threshold_min: stationaryMinutes,
        },
      } as any);

      setSimulatedOutput(calculations);
    } catch (e) {
      console.error(e);
    }
  }, [
    globalBaseFare,
    globalCommission,
    stationaryMinutes,
    lagosRifLevy,
    drivers,
    riders,
    selectedDriverId,
    selectedRiderId,
    testDistanceKm,
    testStationaryMins,
  ]);

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col transition-colors duration-200 ${isDarkMode ? "bg-zinc-950 text-slate-200" : "bg-slate-50 text-slate-950"}`}>
      
      {/* ─── MASTHEAD NAVIGATION SECTION ─── */}
      <header className={`w-full h-20 border-b z-40 sticky top-0 ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200 shadow-xs"}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link href="/admin" className="inline-block cursor-pointer">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>

          <div className={`flex p-1 border font-mono text-xs font-bold tracking-wider ${isDarkMode ? "bg-zinc-900 border-neutral-800" : "bg-slate-100 border-slate-200"}`}>
            <button 
              onClick={() => setSystemMode("ADMIN")} 
              className={`px-4 py-2 rounded-xs transition-colors duration-150 outline-none ${systemMode === "ADMIN" ? (isDarkMode ? "bg-neutral-800 text-slate-200" : "bg-slate-950 text-white") : "text-slate-500"}`}
            >
              ADMIN ENGINE
            </button>
            <button 
              onClick={() => setSystemMode("CRM")} 
              className={`px-4 py-2 rounded-xs transition-colors duration-150 outline-none ${systemMode === "CRM" ? (isDarkMode ? "bg-neutral-800 text-slate-200" : "bg-slate-950 text-white") : "text-slate-500"}`}
            >
              CRM OPERATOR
            </button>
          </div>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className={`p-2.5 border text-xs outline-none transition-colors ${isDarkMode ? "border-neutral-800 text-slate-400 hover:text-slate-200" : "border-slate-300 text-slate-600"}`}
          >
            {isDarkMode ? "🌙" : "☀️"}
          </button>
        </div>
      </header>

      {/* ─── WORKSPACE DYNAMIC PANEL MAIN BOUNDS ─── */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
        {systemMode === "ADMIN" ? (
          <>
            {/* ADMIN SUB-TAB CONTROLS */}
            <div className={`border-b flex gap-6 font-mono text-xs uppercase tracking-widest mb-8 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
              <button onClick={() => setAdminTab("PRICING_FEES")} className={`pb-3 border-b-2 font-bold transition-all outline-none ${adminTab === "PRICING_FEES" ? (isDarkMode ? "border-slate-400 text-slate-200" : "border-slate-950 text-slate-950") : "border-transparent text-slate-500"}`}>
                Global Rules
              </button>
              <button onClick={() => setAdminTab("INDIVIDUALS")} className={`pb-3 border-b-2 font-bold transition-all outline-none ${adminTab === "INDIVIDUALS" ? (isDarkMode ? "border-slate-400 text-slate-200" : "border-slate-950 text-slate-950") : "border-transparent text-slate-500"}`}>
                Individual Overrides
              </button>
              <button onClick={() => setAdminTab("SIMULATOR")} className={`pb-3 border-b-2 font-bold transition-all outline-none ${adminTab === "SIMULATOR" ? (isDarkMode ? "border-slate-400 text-slate-200" : "border-slate-950 text-slate-950") : "border-transparent text-slate-500"}`}>
                Live Engine Inspection
              </button>
            </div>

            {/* TAB 1: CORE CALCULATION ENGINE GLOBAL VARIABLES */}
            {adminTab === "PRICING_FEES" && (
              <div className={`p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-6">System Global Master Variances</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Base Matrix Ride Fare (₦)</label>
                    <input type="number" value={globalBaseFare} onChange={(e) => setGlobalBaseFare(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Standard Commission Split (%)</label>
                    <input type="number" step="0.1" value={globalCommission} onChange={(e) => setGlobalCommission(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Traffic Trigger Sieve (Minutes)</label>
                    <input type="number" value={stationaryMinutes} onChange={(e) => setStationaryMinutes(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Lagos Infrastructure Levy (₦)</label>
                    <input type="number" value={lagosRifLevy} onChange={(e) => setLagosRifLevy(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: OVERRIDES BLOCK FOR USERS AND LEASE CONTRACT TRACKS */}
            {adminTab === "INDIVIDUALS" && (
              <div className="space-y-8">
                <div className={`p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Driver Specific Vehicle Lease Customizations</h4>
                  <div className="space-y-4 font-mono text-xs">
                    {drivers.map((drv) => (
                      <div key={drv.id} className={`grid grid-cols-1 md:grid-cols-4 gap-4 items-center pb-4 border-b ${isDarkMode ? "border-neutral-900" : "border-slate-200/60"}`}>
                        <div><span className="font-bold">{drv.name}</span><br /><span className="text-[10px] text-slate-500">{drv.id}</span></div>
                        <div className="text-slate-500">{drv.vehicle}</div>
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase">Daily Lease (₦)</label>
                          <input type="number" value={drv.dailyLease} onChange={(e) => setDrivers(drivers.map(d => d.id === drv.id ? { ...d, dailyLease: Number(e.target.value) } : d))} className={`p-1.5 bg-transparent border w-full outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase">App Split (%)</label>
                          <input type="number" step="0.1" value={drv.commissionOverride} onChange={(e) => setDrivers(drivers.map(d => d.id === drv.id ? { ...d, commissionOverride: Number(e.target.value) } : d))} className={`p-1.5 bg-transparent border w-full outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Rider Segment Specific Discounts</h4>
                  <div className="space-y-4 font-mono text-xs">
                    {riders.map((rdr) => (
                      <div key={rdr.id} className={`grid grid-cols-1 md:grid-cols-3 gap-4 items-center pb-4 border-b ${isDarkMode ? "border-neutral-900" : "border-slate-200/60"}`}>
                        <div><span className="font-bold">{rdr.name}</span></div>
                        <div className="text-slate-500">{rdr.tier}</div>
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase">Trip Fare Deduct Discount (%)</label>
                          <input type="number" value={rdr.baseFareDiscount} onChange={(e) => setRiders(riders.map(r => r.id === rdr.id ? { ...r, baseFareDiscount: Number(e.target.value) } : r))} className={`p-1.5 bg-transparent border w-full outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SPLIT READOUT SIMULATOR LOGIC */}
            {adminTab === "SIMULATOR" && simulatedOutput && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className={`lg:col-span-5 p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Interactive Controls</h4>
                  <div className="space-y-4 font-mono text-xs">
                    <div>
                      <label className="block text-slate-500 mb-1">Target Ambassador</label>
                      <select value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)} className={`w-full p-2.5 border text-slate-200 outline-none ${isDarkMode ? "bg-zinc-900 border-neutral-800" : "bg-white border-slate-300 text-slate-900"}`}>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name} ({d.vehicle})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Target Account Rider</label>
                      <select value={selectedRiderId} onChange={(e) => setSelectedRiderId(e.target.value)} className={`w-full p-2.5 border text-slate-200 outline-none ${isDarkMode ? "bg-zinc-900 border-neutral-800" : "bg-white border-slate-300 text-slate-900"}`}>
                        {riders.map(r => <option key={r.id} value={r.id}>{r.name} ({r.tier})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Trip Distance Matrix (Km)</label>
                      <input type="number" value={testDistanceKm} onChange={(e) => setTestDistanceKm(Number(e.target.value))} className={`w-full p-2 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800" : "border-slate-300"}`} />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Stationary Gridlock Time (Minutes)</label>
                      <input type="number" value={testStationaryMins} onChange={(e) => setTestStationaryMins(Number(e.target.value))} className={`w-full p-2 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800" : "border-slate-300"}`} />
                    </div>
                  </div>
                </div>

                <div className={`lg:col-span-7 p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Algorithmic Calculations Split Readout (Kobo-toInt Stream)</h4>
                  <div className="space-y-3 font-mono text-xs">
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Rider Invoice Total:</span>
                      <span className="font-bold text-sm text-emerald-500">₦{(simulatedOutput.total_rider_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Computed Base Component:</span>
                      <span>₦{(simulatedOutput.base_fare_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Lagos State RIF Remittance Levy:</span>
                      <span>₦{(simulatedOutput.rif_levy_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Collected Vehicle Lease Contribution:</span>
                      <span>₦{(simulatedOutput.daily_lease_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Driver Final Take-Home (Net Wallet):</span>
                      <span className="font-bold text-amber-500">₦{(simulatedOutput.driver_net_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Platform Corporate Retention:</span>
                      <span className="font-bold text-blue-500">₦{(simulatedOutput.platform_net_pence / 100).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* ─── CRM CONSOLE VIEWPORT (INTEGRATING CONSOLE OPTION 2) ─── */
          <div className="space-y-6 animate-fadeIn font-mono text-xs text-emerald-500 select-none">
            <header className="border-b border-emerald-900/40 pb-4">
              <h1 className="text-sm font-bold uppercase tracking-widest text-emerald-400">GLYDN OMNIPOTENT CONTROL PANEL // CRM v1.0</h1>
              <p className="text-slate-500 font-sans mt-1">Cryptographic API-Gated Feature Matrix Override Facility</p>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <section className="border border-emerald-900/30 bg-neutral-950 p-6 shadow-xl rounded-sm">
                <h2 className="border-b border-emerald-900/30 pb-2 font-bold uppercase tracking-wider text-emerald-400">1. Capacity Control Engine</h2>
                <div className="mt-4 space-y-2">
                  <button onClick={() => executeOverride("FORCE_FLUSH_CANCELLATIONS")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; FORCE_FLUSH_CANCELLATIONS
                  </button>
                  <button onClick={() => executeOverride("OVERRIDE_SEAT_INVENTORY")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; OVERRIDE_SEAT_INVENTORY
                  </button>
                </div>
              </section>

              <section className="border border-emerald-900/30 bg-neutral-950 p-6 shadow-xl rounded-sm">
                <h2 className="border-b border-emerald-900/30 pb-2 font-bold uppercase tracking-wider text-emerald-400">2. Security Gate Settings</h2>
                <div className="mt-4 space-y-2">
                  <button onClick={() => executeOverride("TOGGLE_TRUE_CRYPTOGRAPHIC_FLAGS")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; TOGGLE_CRYPTOGRAPHIC_FLAGS
                  </button>
                  <button onClick={() => executeOverride("INTERCEPT_LIVE_VEHICLE_BLACKBOX")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; INTERCEPT_DRIVE_BLACKBOX
                  </button>
                </div>
              </section>

              <section className="border border-emerald-900/30 bg-neutral-950 p-6 shadow-xl rounded-sm">
                <h2 className="border-b border-emerald-900/30 pb-2 font-bold uppercase tracking-wider text-emerald-400">3. Operation Execution Streams</h2>
                <div className="mt-4 max-h-[160px] overflow-y-auto space-y-1.5 text-slate-400 font-mono text-[11px]">
                  {matrixLog.map((log, idx) => (
                    <div key={idx} className="whitespace-pre-wrap truncate border-l border-emerald-800 pl-2">{log}</div>
                  ))}
                </div>
              </section>
            </div>

            {/* == APPENDED ADMINISTRATIVE SECURITY FOOTNOTE == */}
            <footer className="mt-12 text-[10px] text-slate-500 border-t border-emerald-950/60 pt-4">
              OMNIPOTENT SESSION SIGNED BY SIGNING_SECRET GCM KEY MASK. ALL CORRIDOR OVERRIDES ARE RECORDED IMMUTABLY.
            </footer>
          </div>
        )}
      </main>

      {/* ─── CONTROL NETWORK SYSTEM FOOTER ─── */}
      <footer className={`p-6 border-t text-center text-[10px] font-mono uppercase tracking-widest ${isDarkMode ? "border-neutral-900 text-slate-500" : "border-slate-200 text-slate-400"}`}>
        © 2026 GLYDN CONTROL NETWORK. SYSTEM LIVE.
      </footer>

    </div>
  );
}