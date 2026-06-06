// src/app/admin/safety/page.tsx
import React from 'react';
import { getActivePanicSessions, type EscortSessionRow } from '@/lib/admin/safety-queries';
import Link from 'next/link';

// Admin pages must never be statically prerendered — they require auth + live DB data.
export const dynamic = 'force-dynamic';

export default async function AdminSafetyDashboard() {
  const activeSessions: EscortSessionRow[] = await getActivePanicSessions();

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-slate-200">
      <h1 className="text-sm font-bold uppercase tracking-widest text-slate-100 border-b border-slate-800 pb-4 mb-8">
        Active Security Operations Matrix
      </h1>

      <div className="grid gap-4">
        {activeSessions.length === 0 ? (
          <p className="text-slate-500 text-xs uppercase tracking-widest">
            No active escort sessions detected.
          </p>
        ) : (
          activeSessions.map((session: EscortSessionRow) => (
            <div
              key={session.id}
              className="p-4 border border-red-900/40 bg-black flex justify-between items-center"
            >
              <div>
                <span className="block text-red-400 font-bold text-xs uppercase tracking-widest">
                  Active Escort Session
                  {session.trigger_source ? `: ${session.trigger_source}` : ''}
                </span>
                <span className="block text-[10px] text-slate-500 mt-1">
                  Session ID: {session.id}
                </span>
              </div>
              <Link
                href={`/admin/safety/${session.user_id}`}
                className="text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-200 border border-slate-800 px-4 py-2"
              >
                Inspect Blackbox
              </Link>
            </div>
          ))
        )}
      </div>
    </main>
  );
}