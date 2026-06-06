// src/app/crm/booking-matrix/page.tsx
export const dynamic = 'force-dynamic';

import React from 'react';

const STATUS_BADGES: Record<string, string> = {
  confirmed:  'bg-emerald-950 text-emerald-400 border-emerald-900',
  pending:    'bg-amber-950  text-amber-400  border-amber-900',
  cancelled:  'bg-red-950    text-red-400    border-red-900',
  completed:  'bg-slate-800  text-slate-400  border-slate-700',
};

export default function BookingMatrixPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">CRM / Operations</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Booking Matrix</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: '—' },
          { label: 'Active Cruises', value: '—' },
          { label: 'Pending Confirmation', value: '—' },
          { label: 'Cancelled Today', value: '—' },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-800 bg-[#0f172a] p-4">
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">{m.label}</p>
            <p className="text-xl font-black text-amber-500 tabular-nums">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Status legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(STATUS_BADGES).map(([status, cls]) => (
          <span key={status} className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border ${cls}`}>{status}</span>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Cruise Booking Index</h2>
          <span className="text-[10px] font-mono text-slate-600">Live data pending migration 20260603000001</span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-[#090d16] text-[10px] uppercase tracking-wider text-amber-500">
              <th className="p-4 font-bold">Booking ID</th>
              <th className="p-4 font-bold">Cruiser</th>
              <th className="p-4 font-bold">Corridor</th>
              <th className="p-4 font-bold">Scheduled</th>
              <th className="p-4 font-bold text-right">Fare (Kobo)</th>
              <th className="p-4 font-bold text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6} className="p-8 text-center text-xs font-mono text-slate-600 uppercase tracking-widest">
                No booking records loaded
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}