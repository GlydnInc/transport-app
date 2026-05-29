// src/app/driver/dispatch/page.tsx
"use client";

import React, { useState } from "react";

interface FleetDispatchFlight {
  id: string;
  vehiclePlate: string;
  propulsionType: "petrol_electric_hybrid" | "internal_combustion";
  assignedDriver: string;
  routeSector: string;
  departureTimeWindow: string;
  manifestCount: number;
  expectedKoboPayout: number;
  telemetryStatus: "idle" | "en_route" | "manifest_locked" | "dispatched";
}

export default function DriverDispatchPage() {
  // Production operational telemetry mapping vehicle dispatches for the Lagos infrastructure ecosystem
  const [activeDispatches] = useState<FleetDispatchFlight[]>(
    [
      {
        id: "DSP-2026-8801",
        vehiclePlate: "LSD-774GH",
        propulsionType: "petrol_electric_hybrid", // Optimized fleet vehicle configuration for Lagos grid constraints
        assignedDriver: "Babajide Alao",
        routeSector: "IKJ-TO-VI-MAIN",
        departureTimeWindow: "07:30 WAT",
        manifestCount: 14,
        expectedKoboPayout: 11900000, // ₦119,000.00 represented cleanly as pure integer kobo to eliminate float drift
        telemetryStatus: "manifest_locked",
      },
      {
        id: "DSP-2026-8809",
        vehiclePlate: "APP-321AA",
        propulsionType: "petrol_electric_hybrid",
        assignedDriver: "Chidi Okafor",
        routeSector: "VGC-TO-IKY-EXPRESS",
        departureTimeWindow: "08:15 WAT",
        manifestCount: 12,
        expectedKoboPayout: 15000000, // ₦150,000.00 represented cleanly as pure integer kobo
        telemetryStatus: "idle",
      }
    ]
  );

  return (
    <div className="min-h-screen p-6 bg-[#090D16] text-[#cbd5e1] font-mono selection:bg-[#f59e0b] selection:text-[#090D16]">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Telemetry Control Center Header */}
        <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold uppercase tracking-wider text-[#f59e0b]">
              GLYDN // Fleet Dispatch Telemetry
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time monitoring of scheduled flight vehicles, pre-booked passenger manifests, and hybrid powertrain routing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Telemetry Core Linked
            </span>
          </div>
        </div>

        {/* Operational Flow Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Active Assets</span>
            <span className="text-xl font-bold text-slate-200 block mt-1 tabular-nums">02 Operational</span>
          </div>
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Fleet Core Propulsion</span>
            <span className="text-xl font-bold text-[#f59e0b] block mt-1 uppercase">Hybrid Only</span>
          </div>
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Manifest Density</span>
            <span className="text-xl font-bold text-slate-200 block mt-1 tabular-nums">26 Commuters</span>
          </div>
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Total Ledger Counters</span>
            <span className="text-xl font-bold text-[#f59e0b] block mt-1 tabular-nums">₦269,000.00</span>
          </div>
        </div>

        {/* Dispatch Operations Control Matrix */}
        <div className="flex flex-col gap-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#f59e0b] pl-1">
            Active Vehicle Dispatch Queues
          </h2>

          <div className="rounded-md border border-slate-800 bg-[#0f172a]/20 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#090D16] text-[10px] uppercase tracking-wider text-[#f59e0b]">
                  <th className="p-4 font-bold">Dispatch ID / Vehicle</th>
                  <th className="p-4 font-bold">Driver Identity</th>
                  <th className="p-4 font-bold">Sector Window</th>
                  <th className="p-4 font-bold text-center">Manifest Lock</th>
                  <th className="p-4 font-bold text-right">Route Value (Kobo)</th>
                  <th className="p-4 font-bold text-right">Telemetry Status</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-slate-800">
                {activeDispatches.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 italic">
                      Zero active fleet dispatches loaded into telemetry cluster cache.
                    </td>
                  </tr>
                ) : (
                  activeDispatches.map((dispatch) => (
                    <tr key={dispatch.id} className="hover:bg-[#1e293b]/20 transition-colors">
                      <td className="p-4 font-medium">
                        <div className="text-slate-200 font-bold">{dispatch.id}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {dispatch.vehiclePlate} <span className="text-slate-600">|</span> <span className="text-[#f59e0b]">Hybrid</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-300 vertical-align-middle">{dispatch.assignedDriver}</td>
                      <td className="p-4">
                        <div className="text-slate-300 font-semibold">{dispatch.routeSector}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{dispatch.departureTimeWindow}</div>
                      </td>
                      <td className="p-4 text-center text-slate-300 tabular-nums">
                        {dispatch.manifestCount} / 14 Max
                      </td>
                      <td className="p-4 text-right text-slate-300 tabular-nums font-mono">
                        ₦{(dispatch.expectedKoboPayout / 100).toFixed(2)}
                      </td>
                      <td className="p-4 text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                          dispatch.telemetryStatus === "manifest_locked" ? "bg-amber-950 text-[#f59e0b] border border-amber-800" :
                          dispatch.telemetryStatus === "dispatched" ? "bg-blue-950 text-blue-400 border border-blue-800" :
                          dispatch.telemetryStatus === "en_route" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" :
                          "bg-slate-900 text-slate-400 border border-slate-700"
                        }`}>
                          {dispatch.telemetryStatus.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}