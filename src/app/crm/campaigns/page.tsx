// src/app/crm/campaigns/page.tsx
export const dynamic = 'force-dynamic';

import React from 'react';

export default function CampaignsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">CRM / Marketing</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Campaigns</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Active Campaigns', value: '—' },
          { label: 'Total Recipients', value: '—' },
          { label: 'Avg. Open Rate', value: '—' },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">{m.label}</p>
            <p className="text-2xl font-black text-amber-500 tabular-nums">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Campaign types reference */}
      <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Campaign Types</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          {[
            { type: 'PUSH', desc: 'In-app push notification to Cruiser or Operator segments.' },
            { type: 'SMS', desc: 'Transactional and promotional SMS via registered MSISDN.' },
            { type: 'WALLET CREDIT', desc: 'Direct Kobo credit injection into target wallet segments.' },
          ].map((c) => (
            <div key={c.type} className="rounded-lg border border-slate-800 bg-[#090d16] p-4">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-1">{c.type}</span>
              <span className="text-slate-500 leading-relaxed">{c.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Campaign Index</h2>
        </div>
        <div className="p-8 text-center">
          <p className="text-xs font-mono text-slate-600 uppercase tracking-widest">No campaigns configured</p>
        </div>
      </div>
    </div>
  );
}