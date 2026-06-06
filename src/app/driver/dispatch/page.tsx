// src/app/driver/dispatch/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import React, { useState } from "react";

interface DispatchRecord {
  id: string;
  vehiclePlate: string;
  propulsionType: "petrol_electric_hybrid" | "internal_combustion";
  assignedDriver: string;
  routeSector: string;
  departureTimeWindow: string;
  manifestCount: number;
  expectedKoboPayout: number; // integer Kobo
  telemetryStatus: "idle" | "en_route" | "manifest_locked" | "dispatched";
}

export default function DriverDispatchPage() {
  const [activeDispatches] = useState<DispatchRecord[]>([
    {
      id: "DSP-2026-8801",
      vehiclePlate: "LSD-774GH",
      propulsionType: "petrol_electric_hybrid",
      assignedDriver: "Babajide Alao",
      routeSector: "IKJ-TO-VI-MAIN",
      departureTimeWindow: "07:30 WAT",
      manifestCount: 14,
      expectedKoboPayout: 11900000,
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
      expectedKoboPayout: 15000000,
      telemetryStatus: "idle",
    },
  ]);

  return (
    <div className="min-h-screen p-6 bg-[#090D16] text-slate-300 font-mono selection:bg-[#f59e0b] selection:text-[#090D16]">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">

        <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold uppercase tracking-wider text-amber-500">GLYDN // Fleet Dispatch Telemetry</h1>
            <p className="text-xs text-slate-500 mt-1">Real-time monitoring of scheduled vehicles, pre-booked passenger manifests, and hybrid powertrain routing.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Telemetry Core Linked</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Active Assets", value: "02 Operational", color: "text-slate-200" },
            { label: "Fleet Core Propulsion", value: "Hybrid Only", color: "text-amber-500" },
            { label: "Manifest Density", value: "26 Commuters", color: "text-slate-200" },
            { label: "Total Ledger Counters", value: "₦269,000.00", color: "text-amber-500" },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 block">{m.label}</span>
              <span className={`text-xl font-bold block mt-1 tabular-nums uppercase ${m.color}`}>{m.value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-amber-500 pl-1">Active Vehicle Dispatch Queues</h2>
          <div className="rounded-md border border-slate-800 bg-[#0f172a]/20 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#090D16] text-[10px] uppercase tracking-wider text-amber-500">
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
                  <tr><td colSpan={6} className="p-8 text-center text-slate-500 italic">Zero active fleet dispatches loaded into telemetry cluster cache.</td></tr>
                ) : (
                  activeDispatches.map((dispatch) => (
                    <tr key={dispatch.id} className="hover:bg-[#1e293b]/20 transition-colors">
                      <td className="p-4 font-medium">
                        <div className="text-slate-200 font-bold">{dispatch.id}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {dispatch.vehiclePlate} <span className="text-slate-600">|</span> <span className="text-amber-500">Hybrid</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-300">{dispatch.assignedDriver}</td>
                      <td className="p-4">
                        <div className="text-slate-300 font-semibold">{dispatch.routeSector}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{dispatch.departureTimeWindow}</div>
                      </td>
                      <td className="p-4 text-center text-slate-300 tabular-nums">{dispatch.manifestCount} / 14 Max</td>
                      <td className="p-4 text-right text-slate-300 tabular-nums font-mono">₦{(dispatch.expectedKoboPayout / 100).toFixed(2)}</td>
                      <td className="p-4 text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                          dispatch.telemetryStatus === "manifest_locked" ? "bg-amber-950 text-amber-500 border border-amber-800" :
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