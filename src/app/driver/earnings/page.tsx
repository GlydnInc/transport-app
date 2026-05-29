// src/app/driver/earnings/page.tsx
"use client";

import React, { useState } from "react";

interface EarningsLedger {
  id: string;
  tripManifestId: string;
  dateString: string;
  koboGrossFare: number;
  koboPlatformCut: number;
  koboNetPayout: number;
  status: "settled" | "pending";
}

export default function DriverEarningsPage() {
  // Pure integer counters tracking historical flight route performance in kobo
  const [ledger] = useState<EarningsLedger[]>([
    {
      id: "TXN-00921",
      tripManifestId: "FL-2026-0591",
      dateString: "2026-05-29",
      koboGrossFare: 850000,   // ₦8,500.00
      koboPlatformCut: 127500, // ₦1,275.00 (15%)
      koboNetPayout: 722500,   // ₦7,225.00
      status: "settled",
    },
  ]);

  return (
    <div className="min-h-screen p-6 bg-[#090D16] text-[#cbd5e1] font-mono selection:bg-[#f59e0b] selection:text-[#090D16]">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Earnings Control Header */}
        <div className="border-b border-slate-800 pb-5">
          <h1 className="text-xl font-bold uppercase tracking-wider text-[#f59e0b]">
            GLYDN // Captain Ledger Audit
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Integer-based fiscal calculation logs. Zero floating-point drift performance tracking.
          </p>
        </div>

        {/* Totals Section */}
        <div className="p-4 rounded border border-slate-800 bg-[#0f172a]/40 max-w-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Total Payout Settled</span>
          <span className="text-2xl font-bold text-[#f59e0b] block mt-1 tabular-nums">₦7,225.00</span>
        </div>

        {/* Ledger Table */}
        <div className="rounded-md border border-slate-800 bg-[#0f172a]/20 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#090D16] text-xs uppercase text-[#f59e0b]">
                <th className="p-4 font-bold">Transaction Reference</th>
                <th className="p-4 font-bold">Manifest ID</th>
                <th className="p-4 font-bold">Gross Counter</th>
                <th className="p-4 font-bold">Platform Split</th>
                <th className="p-4 font-bold">Net Captain Payout</th>
                <th className="p-4 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-slate-800">
              {ledger.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#1e293b]/20 transition-colors">
                  <td className="p-4 font-bold text-slate-400">{tx.id}</td>
                  <td className="p-4 text-slate-300">{tx.tripManifestId}</td>
                  <td className="p-4 tabular-nums">₦{(tx.koboGrossFare / 100).toFixed(2)}</td>
                  <td className="p-4 tabular-nums text-red-400">-₦{(tx.koboPlatformCut / 100).toFixed(2)}</td>
                  <td className="p-4 tabular-nums text-emerald-400">₦{(tx.koboNetPayout / 100).toFixed(2)}</td>
                  <td className="p-4 text-right">
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-emerald-950 text-emerald-400 border border-emerald-900">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}