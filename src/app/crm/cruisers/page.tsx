// src/app/crm/cruisers/page.tsx
export const dynamic = 'force-dynamic';

import React from 'react';

export default function CruisersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">CRM / Registry</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Cruiser Registry</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Cruisers', value: '—' },
          { label: 'Verified (Tier 2+)', value: '—' },
          { label: 'Suspended', value: '—' },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">{m.label}</p>
            <p className="text-2xl font-black text-amber-500 tabular-nums">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Cruiser Index</h2>
          <span className="text-[10px] font-mono text-slate-600">Live data pending migration 20260603000001</span>
        </div>
        <div className="p-8 text-center">
          <p className="text-xs font-mono text-slate-600 uppercase tracking-widest">No cruiser records loaded</p>
        </div>
      </div>
    </div>
  );
}