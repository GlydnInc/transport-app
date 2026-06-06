// src/app/admin/login/page.tsx
'use client';

import React, { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function AdminLoginPage() {
  const [email,     setEmail]     = useState<string>('');
  const [sent,      setSent]      = useState<boolean>(false);
  const [loading,   setLoading]   = useState<boolean>(false);
  const [error,     setError]     = useState<string | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    setLoading(true);

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false, // admin accounts must already exist
        emailRedirectTo: `${window.location.origin}/admin`,
      },
    });

    setLoading(false);

    if (otpError) {
      setError(otpError.message ?? 'Failed to send access link. Please try again.');
      return;
    }

    setSent(true);
  }

  return (
    <main className="min-h-screen bg-[#090d16] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">

        {/* Wordmark */}
        <div className="text-center space-y-1">
          <p className="text-2xl font-black tracking-[0.25em] text-slate-100 uppercase">
            GLYDN
          </p>
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-amber-500">
            Admin Console
          </p>
        </div>

        {!sent ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-8"
          >
            <div className="space-y-1">
              <label
                htmlFor="email"
                className="block text-[10px] font-mono uppercase tracking-widest text-slate-400"
              >
                Admin Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@glydn.live"
                className="w-full rounded-lg border border-slate-700 bg-[#131926] px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-amber-500 py-3 text-xs font-bold uppercase tracking-widest text-[#090d16] hover:bg-amber-400 active:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending Access Link…' : 'Send Access Link'}
            </button>

            <p className="text-center text-[10px] text-slate-600 font-mono">
              Access is restricted to authorised personnel only.
            </p>
          </form>
        ) : (
          <div className="rounded-2xl border border-emerald-900/40 bg-emerald-950/20 p-8 text-center space-y-3">
            <p className="text-2xl">✉️</p>
            <p className="text-sm font-semibold text-slate-200">
              Access link sent
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              A secure login link has been sent to{' '}
              <span className="text-amber-400 font-mono">{email}</span>.
              Open it from this device to access the console.
            </p>
            <button
              type="button"
              onClick={() => { setSent(false); setEmail(''); }}
              className="mt-2 text-[10px] font-mono uppercase tracking-widest text-slate-500 hover:text-slate-300 transition-colors"
            >
              Use a different email
            </button>
          </div>
        )}

      </div>
    </main>
  );
}