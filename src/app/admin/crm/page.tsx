// src/app/admin/crm/page.tsx
"use client";

import React, { useState } from "react";

interface CliqueMember {
  id: string;
  fullName: string;
  email: string;
  status: "verified" | "pending" | "suspended";
  tripsBooked: number;
}

export default function AdminCrmPage() {
  // Production-ready placeholder state for managing GLYDN verified circles/cliques
  const [members] = useState<CliqueMember[]>([]);

  return (
    <div className="min-h-screen p-6 bg-[#090D16] text-[#cbd5e1] font-mono">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Header Block */}
        <div className="border-b border-slate-800 pb-4">
          <h1 className="text-xl font-bold uppercase tracking-wider text-[#f59e0b]">
            GLYDN Core CRM // Clique Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Monitor verified social connectivity graphs and user pre-booking history.
          </p>
        </div>

        {/* Data Architecture Table Wrapper */}
        <div className="rounded-lg border border-slate-800 bg-[#0f172a]/50 backdrop-blur-md overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#090D16] text-xs uppercase text-[#f59e0b]">
                <th className="p-4 font-bold">Account / Identity</th>
                <th className="p-4 font-bold">Email Routing</th>
                <th className="p-4 font-bold">Clique Status</th>
                <th className="p-4 font-bold text-right">Flight Bookings</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-slate-800">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500 italic">
                    No active user profiles registered in telemetry database.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-[#1e293b]/30 transition-colors">
                    <td className="p-4 font-medium text-slate-200">{member.fullName}</td>
                    <td className="p-4 text-slate-400">{member.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                        member.status === "verified" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" :
                        member.status === "suspended" ? "bg-red-950 text-red-400 border border-red-800" :
                        "bg-amber-950 text-[#f59e0b] border border-amber-800"
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="p-4 text-right text-slate-300 tabular-nums">{member.tripsBooked}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}