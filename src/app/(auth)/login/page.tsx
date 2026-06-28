// src/app/(auth)/login/page.tsx
'use client';

import React, { useState } from 'react';

export default function GLYDNAuthenticationPage() {
  const [channel,        setChannel]        = useState<'email' | 'whatsapp'>('whatsapp');
  const [recipient,      setRecipient]      = useState('');
  const [name,           setName]           = useState('');
  const [token,          setToken]          = useState('');
  const [isCodeSent,     setIsCodeSent]     = useState(false);
  const [isLoading,      setIsLoading]      = useState(false);
  const [errorMessage,   setErrorMessage]   = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const response = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          recipient,
          name: name || 'Valued Cruiser',
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Failed to dispatch verification credentials.');
      setSuccessMessage(`Security token transmitted over ${channel}.`);
      setIsCodeSent(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Connection failure. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, recipient, token: token.trim() }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.error || 'Invalid access code.');
      setSuccessMessage('Identity confirmed. Redirecting…');
      setTimeout(() => { window.location.href = '/rider'; }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification failed.');
    } finally {
      setIsLoading(false);
    }
  }

  // ── Option-B tokens, strict — no accent colour used anywhere in this file ──
  const CANVAS  = '#0f172a';
  const SURFACE = '#1e293b';
  const BORDER  = '#334155';
  const PRIMARY = '#f1f5f9';
  const MUTED   = '#94a3b8';

  return (
    <div className="flex min-h-screen items-center justify-center px-4 font-sans" style={{ backgroundColor: CANVAS }}>
      <div className="w-full max-w-md rounded-lg border p-8 shadow-2xl" style={{ borderColor: BORDER, backgroundColor: SURFACE }}>

        <div className="text-center mb-8">
          <a href="/" className="font-black tracking-[0.22em] text-lg block mb-6" style={{ color: PRIMARY }}>GLYDN</a>
          <h2 className="text-xl font-black tracking-widest uppercase" style={{ color: PRIMARY }}>
            GLYDN Core Secure Gateway
          </h2>
          <p className="mt-2 text-xs tracking-wide font-mono" style={{ color: MUTED }}>
            {isCodeSent
              ? "Enter your 6-digit verification code"
              : "Select authentication channel to continue"}
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 rounded-sm border border-red-900 bg-red-950/40 px-3 py-2.5 text-xs font-mono text-red-400">
            ⚠ {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mb-5 rounded-sm border border-emerald-900 bg-emerald-950/40 px-3 py-2.5 text-xs font-mono text-emerald-400">
            ✓ {successMessage}
          </div>
        )}

        {!isCodeSent ? (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: MUTED }}>
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Afeez"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ borderColor: BORDER, backgroundColor: CANVAS, color: PRIMARY }}
                className="w-full rounded-sm border px-3 py-2.5 text-sm placeholder:text-slate-600 focus:outline-none transition-colors"
                onFocus={e => (e.currentTarget.style.borderColor = PRIMARY)}
                onBlur={e => (e.currentTarget.style.borderColor = BORDER)}
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: MUTED }}>
                Verification Channel
              </label>
              <div className="grid grid-cols-2 gap-2 p-0.5 border rounded-sm" style={{ backgroundColor: CANVAS, borderColor: BORDER }}>
                {(['whatsapp', 'email'] as const).map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className="py-2.5 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all"
                    style={{
                      backgroundColor: channel === ch ? PRIMARY : 'transparent',
                      color: channel === ch ? CANVAS : MUTED,
                    }}
                  >
                    {ch === 'whatsapp' ? 'WhatsApp' : 'Email'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: MUTED }}>
                {channel === 'email' ? 'Email Address' : 'WhatsApp Number'}
              </label>
              <input
                type={channel === 'email' ? 'email' : 'tel'}
                required
                placeholder={channel === 'email' ? 'you@email.com' : 'e.g., 2348031234567'}
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                style={{ borderColor: BORDER, backgroundColor: CANVAS, color: PRIMARY }}
                className="w-full rounded-sm border px-3 py-2.5 text-sm placeholder:text-slate-600 focus:outline-none transition-colors"
                onFocus={e => (e.currentTarget.style.borderColor = PRIMARY)}
                onBlur={e => (e.currentTarget.style.borderColor = BORDER)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-sm py-3.5 font-black text-[11px] uppercase tracking-widest transition-all disabled:cursor-not-allowed"
              style={{
                backgroundColor: isLoading ? SURFACE : PRIMARY,
                color: isLoading ? MUTED : CANVAS,
              }}
            >
              {isLoading ? 'Transmitting…' : 'Send Access Pass Code'}
            </button>

            <p className="text-center font-mono text-[10px]" style={{ color: MUTED }}>
              No account?{' '}
              <a href="/register" className="font-bold uppercase tracking-widest transition-opacity hover:opacity-70" style={{ color: PRIMARY }}>
                Register
              </a>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label className="block text-center font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: MUTED }}>
                Enter 6-Digit Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                placeholder="000000"
                value={token}
                onChange={e => setToken(e.target.value.replace(/\D/g, ''))}
                style={{ borderColor: BORDER, backgroundColor: CANVAS, color: PRIMARY }}
                className="w-full text-center tracking-[0.6em] font-mono text-xl rounded-sm border py-3 placeholder:text-slate-600 focus:outline-none transition-colors"
                onFocus={e => (e.currentTarget.style.borderColor = PRIMARY)}
                onBlur={e => (e.currentTarget.style.borderColor = BORDER)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || token.length !== 6}
              className="w-full rounded-sm py-3.5 font-black text-[11px] uppercase tracking-widest transition-all disabled:cursor-not-allowed"
              style={{
                backgroundColor: isLoading || token.length !== 6 ? SURFACE : PRIMARY,
                color: isLoading || token.length !== 6 ? MUTED : CANVAS,
              }}
            >
              {isLoading ? 'Verifying…' : 'Confirm Identity'}
            </button>

            <button
              type="button"
              onClick={() => { setIsCodeSent(false); setToken(''); setErrorMessage(null); }}
              className="w-full text-center font-mono text-[10px] uppercase tracking-widest transition-colors hover:opacity-80"
              style={{ color: MUTED }}
            >
              ← Change Channel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}