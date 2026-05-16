"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";
import { computeFare } from "@/lib/pricingEngine";

export default function AdminCRMWorkspace() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [systemMode, setSystemMode] = useState<"ADMIN" | "CRM">("ADMIN");
  const [adminTab, setAdminTab] = useState<"PRICING_FEES" | "INDIVIDUALS" | "SIMULATOR">("PRICING_FEES");

  // --- SYSTEM GLOBAL CONTROLS (IN NAIRA) ---
  const [globalBaseFare, setGlobalBaseFare] = useState(1500);
  const [globalCommission, setGlobalCommission] = useState(14.5);
  const [stationaryMinutes, setStationaryMinutes] = useState(5);
  const [lagosRifLevy, setLagosRifLevy] = useState(400);

  // --- INDIVIDUAL DRIVER VEHICLE SPECIFIC ARRANGEMENTS ---
  const [drivers, setDrivers] = useState([
    { id: "GLY-DRV-01", name: "Babatunde A.", vehicle: "Toyota Camry (Petrol)", dailyLease: 22000, commissionOverride: 14.5 },
    { id: "GLY-DRV-02", name: "Chidi O.", vehicle: "Hyundai Ioniq (Hybrid)", dailyLease: 26500, commissionOverride: 13.0 },
    { id: "GLY-DRV-03", name: "Funmi K.", vehicle: "BYD Atto 3 (Full EV)", dailyLease: 31000, commissionOverride: 12.5 }
  ]);

  // --- INDIVIDUAL RIDER DISCOUNTS ---
  const [riders, setRiders] = useState([
    { id: "GLY-RDR-88", name: "Alhaji Musa", tier: "Corporate VIP", baseFareDiscount: 15 },
    { id: "GLY-RDR-12", name: "Efe J.", tier: "Standard User", baseFareDiscount: 0 }
  ]);

  // --- INTERACTIVE ENGINE SIMULATOR TARGETS ---
  const [selectedDriverId, setSelectedDriverId] = useState("GLY-DRV-01");
  const [selectedRiderId, setSelectedRiderId] = useState("GLY-RDR-12");
  const [testDistanceKm, setTestDistanceKm] = useState(12);
  const [testStationaryMins, setTestStationaryMins] = useState(8);
  const [simulatedOutput, setSimulatedOutput] = useState<any>(null);

  // Trigger structural recalculation calculation cascades across the interface
  useEffect(() => {
    const driverObj = drivers.find(d => d.id === selectedDriverId) || drivers[0];
    const riderObj = riders.find(r => r.id === selectedRiderId) || riders[0];

    try {
      const calculations = computeFare({
        ride_class: "CLASSIC" as any,
        trip_type: "EXCLUSIVE" as any,
        vehicle_model: "SEDAN" as any,
        total_columns: 3,
        seats_per_column: 2,
        seat_count: 1,
        distance_m: testDistanceKm * 1000,
        duration_s: testDistanceKm * 110, // approximate mapping time matrix
        surge_multiplier: 1.0,
        stationary_minutes: testStationaryMins,
        is_first_trip_of_day: true,
        admin_overrides: {
          custom_base_fare_kobo: globalBaseFare * 100,
          custom_commission_rate: driverObj.commissionOverride / 100,
          custom_daily_lease_kobo: driverObj.dailyLease * 100,
          custom_rif_levy_kobo: lagosRifLevy * 100,
          custom_rider_discount_pct: riderObj.baseFareDiscount,
          custom_stationary_threshold_min: stationaryMinutes
        }
      });
      setSimulatedOutput(calculations);
    } catch (e) {
      console.error(e);
    }
  }, [globalBaseFare, globalCommission, stationaryMinutes, lagosRifLevy, drivers, riders, selectedDriverId, selectedRiderId, testDistanceKm, testStationaryMins]);

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 text-slate-100' : 'bg-slate-50 text-slate-950'}`}>
      
      {/* HEADER UTILITIES */}
      <header className={`w-full h-20 border-b z-40 sticky top-0 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link href="/admin" className="inline-block cursor-pointer">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>
          
          <div className={`flex p-1 border font-mono text-xs font-bold tracking-wider ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
            <button onClick={() => setSystemMode("ADMIN")} className={`px-4 py-2 ${systemMode === "ADMIN" ? (isDarkMode ? "bg-white text-slate-950" : "bg-slate-950 text-white") : "text-slate-400"}`}>
              ADMIN ENGINE
            </button>
            <button onClick={() => setSystemMode("CRM")} className={`px-4 py-2 ${systemMode === "CRM" ? (isDarkMode ? "bg-white text-slate-950" : "bg-slate-950 text-white") : "text-slate-400"}`}>
              CRM OPERATOR
            </button>
          </div>
          
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 border border-slate-700 text-xs">
            {isDarkMode ? "🌙" : "☀️"}
          </button>
        </div>
      </header>

      {/* WORKSPACE CONTENT BODY */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
        
        <div className="border-b dark:border-slate-900 border-slate-200 flex gap-6 font-mono text-xs uppercase tracking-widest mb-8">
          <button onClick={() => setAdminTab("PRICING_FEES")} className={`pb-3 border-b-2 font-bold ${adminTab === "PRICING_FEES" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>
            Global Rules
          </button>
          <button onClick={() => setAdminTab("INDIVIDUALS")} className={`pb-3 border-b-2 font-bold ${adminTab === "INDIVIDUALS" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>
            Individual Overrides
          </button>
          <button onClick={() => setAdminTab("SIMULATOR")} className={`pb-3 border-b-2 font-bold ${adminTab === "SIMULATOR" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>
            Live Engine Inspection
          </button>
        </div>

        {/* ================= GLOBAL RULES TAB ================= */}
        {adminTab === "PRICING_FEES" && (
          <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200'}`}>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-6">System Global Master Variances</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
              <div>
                <label className="block text-slate-400 text-[10px] uppercase mb-1">Base Matrix Ride Fare (₦)</label>
                <input type="number" value={globalBaseFare} onChange={(e) => setGlobalBaseFare(Number(e.target.value))} className="w-full p-3 bg-transparent border border-slate-700 font-bold" />
              </div>
              <div>
                <label className="block text-slate-400 text-[10px] uppercase mb-1">Standard Commission Split (%)</label>
                <input type="number" step="0.1" value={globalCommission} onChange={(e) => setGlobalCommission(Number(e.target.value))} className="w-full p-3 bg-transparent border border-slate-700 font-bold" />
              </div>
              <div>
                <label className="block text-slate-400 text-[10px] uppercase mb-1">Traffic Trigger Sieve (Minutes)</label>
                <input type="number" value={stationaryMinutes} onChange={(e) => setStationaryMinutes(Number(e.target.value))} className="w-full p-3 bg-transparent border border-slate-700 font-bold" />
              </div>
              <div>
                <label className="block text-slate-400 text-[10px] uppercase mb-1">Lagos Infrastructure Levy (₦)</label>
                <input type="number" value={lagosRifLevy} onChange={(e) => setLagosRifLevy(Number(e.target.value))} className="w-full p-3 bg-transparent border border-slate-700 font-bold" />
              </div>
            </div>
          </div>
        )}

        {/* ================= INDIVIDUAL OVERRIDES TAB ================= */}
        {adminTab === "INDIVIDUALS" && (
          <div className="space-y-8">
            <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200'}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Driver Specific Vehicle Lease Customizations</h4>
              <div className="space-y-4 font-mono text-xs">
                {drivers.map((drv) => (
                  <div key={drv.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center pb-4 border-b border-slate-800/50">
                    <div><span className="font-bold">{drv.name}</span><br/><span className="text-[10px] text-slate-500">{drv.id}</span></div>
                    <div className="text-slate-400">{drv.vehicle}</div>
                    <div>
                      <label className="block text-[9px] text-slate-500 uppercase">Daily Lease (₦)</label>
                      <input type="number" value={drv.dailyLease} onChange={(e) => setDrivers(drivers.map(d => d.id === drv.id ? { ...d, dailyLease: Number(e.target.value) } : d))} className="p-1.5 bg-transparent border border-slate-700 w-full" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 uppercase">App Split (%)</label>
                      <input type="number" step="0.1" value={drv.commissionOverride} onChange={(e) => setDrivers(drivers.map(d => d.id === drv.id ? { ...d, commissionOverride: Number(e.target.value) } : d))} className="p-1.5 bg-transparent border border-slate-700 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200'}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Rider Segment Specific Discounts</h4>
              <div className="space-y-4 font-mono text-xs">
                {riders.map((rdr) => (
                  <div key={rdr.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pb-4 border-b border-slate-800/50">
                    <div><span className="font-bold">{rdr.name}</span></div>
                    <div className="text-slate-400">{rdr.tier}</div>
                    <div>
                      <label className="block text-[9px] text-slate-500 uppercase">Trip Fare Deduct Discount (%)</label>
                      <input type="number" value={rdr.baseFareDiscount} onChange={(e) => setRiders(riders.map(r => r.id === rdr.id ? { ...r, baseFareDiscount: Number(e.target.value) } : r))} className="p-1.5 bg-transparent border border-slate-700 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= LIVE ENGINE INSPECTION SIMULATOR ================= */}
        {adminTab === "SIMULATOR" && simulatedOutput && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className={`lg:col-span-5 p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200'}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Interactive Controls</h4>
              <div className="space-y-4 font-mono text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Target Ambassador</label>
                  <select value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)} className="w-full p-2.5 bg-slate-900 border border-slate-700 text-white">
                    {drivers.map(d => <option key={d.id} value={d.id}>{d.name} ({d.vehicle})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Target Account Rider</label>
                  <select value={selectedRiderId} onChange={(e) => setSelectedRiderId(e.target.value)} className="w-full p-2.5 bg-slate-900 border border-slate-700 text-white">
                    {riders.map(r => <option key={r.id} value={r.id}>{r.name} ({r.tier})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Trip Distance Matrix (Km)</label>
                  <input type="number" value={testDistanceKm} onChange={(e) => setTestDistanceKm(Number(e.target.value))} className="w-full p-2 bg-transparent border border-slate-700 font-bold" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Stationary Gridlock Time (Minutes)</label>
                  <input type="number" value={testStationaryMins} onChange={(e) => setTestStationaryMins(Number(e.target.value))} className="w-full p-2 bg-transparent border border-slate-700 font-bold" />
                </div>
              </div>
            </div>

            <div className={`lg:col-span-7 p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200'}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Algorithmic Calculations Split Readout (Kobo-toInt Stream)</h4>
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Rider Invoice Total:</span>
                  <span className="font-bold text-sm text-emerald-400">₦{(simulatedOutput.total_rider_pence / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Computed Base Component:</span>
                  <span>₦{(simulatedOutput.base_fare_pence / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Lagos State RIF Remittance Levy:</span>
                  <span>₦{(simulatedOutput.rif_levy_pence / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Collected Vehicle Lease Contribution:</span>
                  <span>₦{(simulatedOutput.daily_lease_pence / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Driver Final Take-Home (Net Wallet):</span>
                  <span className="font-bold text-amber-400">₦{(simulatedOutput.driver_net_pence / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Platform Corporate Retention:</span>
                  <span className="font-bold text-blue-400">₦{(simulatedOutput.platform_net_pence / 100).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      <footer className="p-6 border-t dark:border-slate-900 text-center text-[10px] font-mono text-slate-500 uppercase tracking-widest">
        © 2026 GLYDN CONTROL NETWORK. SYSTEM LIVE.
      </footer>

    </div>
  );
}
