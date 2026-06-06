// src/app/unauthorized/page.tsx
export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Unauthorised — GLYDN',
};

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen bg-[#090d16] flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center space-y-8">
        <div className="space-y-1">
          <p className="text-2xl font-black tracking-[0.25em] text-slate-100 uppercase">GLYDN</p>
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-amber-500">Access Control</p>
        </div>
        <div className="rounded-2xl border border-red-900/40 bg-red-950/10 p-8 space-y-4">
          <p className="text-4xl">🔒</p>
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-200 uppercase tracking-widest">Unauthorised</p>
            <p className="text-xs text-slate-400 leading-relaxed">You do not have permission to access this section. If you believe this is an error, contact your system administrator.</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Link href="/login" className="w-full rounded-lg bg-amber-500 py-3 text-xs font-bold uppercase tracking-widest text-[#090d16] hover:bg-amber-400 transition-colors text-center">
            Return to Login
          </Link>
          <Link href="/" className="text-[10px] font-mono uppercase tracking-widest text-slate-500 hover:text-slate-300 transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}