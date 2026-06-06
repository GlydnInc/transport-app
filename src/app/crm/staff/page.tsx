// src/app/crm/staff/page.tsx
export const dynamic = 'force-dynamic';

import React from 'react';

type StaffRole = 'SUPER' | 'LEAD' | 'ADMIN' | 'STAFF';

const ROLE_HIERARCHY: StaffRole[] = ['SUPER', 'LEAD', 'ADMIN', 'STAFF'];

const ROLE_BADGES: Record<StaffRole, string> = {
  SUPER: 'bg-red-950    text-red-400    border-red-900',
  LEAD:  'bg-amber-950  text-amber-400  border-amber-900',
  ADMIN: 'bg-blue-950   text-blue-400   border-blue-900',
  STAFF: 'bg-slate-800  text-slate-400  border-slate-700',
};

const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  SUPER: ['All permissions', 'Unlock locked accounts', 'Delete staff', 'System configuration'],
  LEAD:  ['Unlock locked accounts', 'Create ADMIN/STAFF', 'View audit log', 'Campaign management'],
  ADMIN: ['Cruiser management', 'Operator management', 'Ticket resolution', 'Booking override'],
  STAFF: ['Read-only cruiser/operator view', 'Ticket triage', 'Booking read'],
};

export default function StaffPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">CRM / Access Control</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Staff Management</h1>
      </div>

      {/* Role hierarchy reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ROLE_HIERARCHY.map((role) => (
          <div key={role} className="rounded-xl border border-slate-800 bg-[#0f172a] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border ${ROLE_BADGES[role]}`}>{role}</span>
            </div>
            <ul className="space-y-1">
              {ROLE_PERMISSIONS[role].map((p) => (
                <li key={p} className="text-[10px] font-mono text-slate-500 flex items-start gap-1.5">
                  <span className="text-amber-500 mt-px">›</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Auth rules */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 font-mono text-xs text-slate-400 space-y-1">
        <p className="text-amber-500 font-bold uppercase tracking-widest text-[10px] mb-2">Auth Rules (LOCKED)</p>
        <p>› OTP expiry: 10 seconds · Max attempts: 3 · Lockout: requires LEAD or SUPER to unlock</p>
        <p>› CID/OID format: max 10 alphanumeric characters</p>
        <p>› Cruiser and Operator roles are mutually exclusive — no simultaneous assignment</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Staff Index</h2>
          <button className="px-4 py-2 rounded-lg bg-amber-500 text-[#090d16] text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 transition-colors">
            + Invite Staff
          </button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-[#090d16] text-[10px] uppercase tracking-wider text-amber-500">
              <th className="p-4 font-bold">Staff ID</th>
              <th className="p-4 font-bold">Name</th>
              <th className="p-4 font-bold">Email</th>
              <th className="p-4 font-bold text-center">Role</th>
              <th className="p-4 font-bold text-center">Status</th>
              <th className="p-4 font-bold text-right">Last Active</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6} className="p-8 text-center text-xs font-mono text-slate-600 uppercase tracking-widest">
                No staff records — invite your first team member above
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}