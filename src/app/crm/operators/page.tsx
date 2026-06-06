// src/app/crm/operators/page.tsx
export const dynamic = 'force-dynamic';

import React from 'react';

export default function OperatorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">CRM / Fleet</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Operator Registry</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Operators', value: '—' },
          { label: 'Active On-Grid', value: '—' },
          { label: 'Lease Current', value: '—' },
          { label: 'Suspended', value: '—' },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-800 bg-[#0f172a] p-4">
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">{m.label}</p>
            <p className="text-xl font-black text-amber-500 tabular-nums">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Lease health indicator */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-amber-500/70 mb-1">Daily Lease Rule</p>
        <p className="text-xs text-slate-400 font-mono">
          ₦22,000 flat daily lease swept on first positive wallet transaction per calendar day.
          Security deposit: ₦150,000. Renewal requires: 4.5★ rating · &lt;5% downtime · 85% acceptance rate.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Operator Index</h2>
          <span className="text-[10px] font-mono text-slate-600">Live data pending migration 20260603000001</span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-[#090d16] text-[10px] uppercase tracking-wider text-amber-500">
              <th className="p-4 font-bold">Operator ID</th>
              <th className="p-4 font-bold">Full Name</th>
              <th className="p-4 font-bold">Vehicle / Plate</th>
              <th className="p-4 font-bold">Propulsion</th>
              <th className="p-4 font-bold text-center">Rating</th>
              <th className="p-4 font-bold text-right">Lease Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6} className="p-8 text-center text-xs font-mono text-slate-600 uppercase tracking-widest">
                No operator records loaded
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}