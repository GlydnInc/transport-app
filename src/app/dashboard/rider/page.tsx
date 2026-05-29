// src/app/dashboard/rider/page.tsx
"use client";

import React, { useState } from "react";

interface FlightPreBooking {
  id: string;
  routeCode: string;
  originZone: string;
  destinationZone: string;
  scheduledDeparture: string;
  cliqueName: string;
  koboBaseFare: number;
  status: "confirmed" | "boarding" | "completed" | "scheduled";
}

export default function RiderDashboardPage() {
  // Production operational state mapping real-time flight bookings for the Lagos market
  const [activeFlights] = useState<FlightPreBooking[]>([
    {
      id: "FL-2026-0591",
      routeCode: "LOS-IKJ-VI-01",
      originZone: "Ikeja City Mall Ground Terminal",
      destinationZone: "Victoria Island Central Hub",
      scheduledDeparture: "2026-06-01 07:30 WAT",
      cliqueName: "Tech-Execs Lagos Weekly Clique",
      koboBaseFare: 850000, // ₦8,500.00 represented cleanly as pure integer kobo
      status: "confirmed",
    },
    {
      id: "FL-2026-0598",
      routeCode: "LOS-VGC-IKY-02",
      originZone: "VGC Commuter Gate Terminal",
      destinationZone: "Ikoyi Kingsway Office Park",
      scheduledDeparture: "2026-06-01 08:15 WAT",
      cliqueName: "Finance-Core Verified Circle",
      koboBaseFare: 1250000, // ₦12,500.00 represented cleanly as pure integer kobo
      status: "scheduled",
    },
  ]);

  return (
    <div className="min-h-screen p-6 bg-[#090D16] text-[#cbd5e1] font-mono selection:bg-[#f59e0b] selection:text-[#090D16]">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Core Control Telemetry Header */}
        <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold uppercase tracking-wider text-[#f59e0b]">
              GLYDN // Rider Command Center
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Flight-style pre-booking scheduling engine and social clique telemetry matrix.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded border border-slate-800 bg-[#0f172a] text-xs">
              <span className="text-slate-500 mr-2">Market:</span>
              <span className="text-[#f59e0b] font-bold">Lagos (LOS)</span>
            </div>
          </div>
        </div>

        {/* Operational Analytics Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Active Pre-Bookings</span>
            <span className="text-2xl font-bold text-[#f59e0b] block mt-1 tabular-nums">{activeFlights.length}</span>
          </div>
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Verified Social Cliques</span>
            <span className="text-2xl font-bold text-slate-300 block mt-1 tabular-nums">4 Active</span>
          </div>
          <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Wallet Balance (Integer Counters)</span>
            <span className="text-2xl font-bold text-[#f59e0b] block mt-1 tabular-nums">₦45,000.00</span>
          </div>
        </div>

        {/* Core Scheduled Itinerary List */}
        <div className="flex flex-col gap-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#f59e0b] pl-1">
            Upcoming Scheduled Flights
          </h2>

          <div className="rounded-md border border-slate-800 bg-[#0f172a]/20 overflow-hidden">
            {activeFlights.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 italic">
                No active pre-booked flight windows discovered for your profile.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-slate-800">
                {activeFlights.map((flight) => (
                  <div 
                    key={flight.id} 
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0f172a]/40 hover:bg-[#1e293b]/20 transition-colors"
                  >
                    {/* Routing Meta */}
                    <div className="flex flex-col gap-1.5 max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[#f59e0b]">
                          {flight.routeCode}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          Manifest: {flight.id}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-200 mt-1">
                        {flight.originZone} <span className="text-[#f59e0b]">›</span> {flight.destinationZone}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <span>Circle:</span>
                        <span className="text-slate-400">{flight.cliqueName}</span>
                      </div>
                    </div>

                    {/* Schedule Timing and Financial Auditing */}
                    <div className="flex flex-col md:items-end gap-1.5 min-w-[200px]">
                      <div className="text-xs font-medium text-slate-300 tabular-nums">
                        {flight.scheduledDeparture}
                      </div>
                      <div className="text-xs text-slate-400 tabular-nums">
                        Fare Counter: <span className="text-[#f59e0b]">₦{(flight.koboBaseFare / 100).toFixed(2)}</span>
                      </div>
                      <div className="mt-1">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                          flight.status === "confirmed" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" :
                          flight.status === "boarding" ? "bg-blue-950 text-blue-400 border border-blue-800" :
                          "bg-amber-950 text-[#f59e0b] border border-amber-800"
                        }`}>
                          {flight.status}
                        </span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}