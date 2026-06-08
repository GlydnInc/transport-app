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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#030712] px-4 font-sans">
      <div className="w-full max-w-md rounded-lg border border-slate-800 bg-[#090d16] p-8 shadow-2xl">

        <div className="text-center mb-8">
          <a href="/" className="font-black tracking-[0.22em] text-lg text-slate-200 block mb-6">GLYDN</a>
          <h2 className="text-xl font-black tracking-widest text-slate-100 uppercase">
            GLYDN Core Secure Gateway
          </h2>
          <p className="mt-2 text-xs tracking-wide text-slate-500 font-mono">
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
              <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Afeez"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full rounded-sm border border-slate-800 bg-[#0f172a] px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-700 focus:border-amber-500/50 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-1.5">
                Verification Channel
              </label>
              <div className="grid grid-cols-2 gap-2 p-0.5 bg-[#0f172a] border border-slate-800 rounded-sm">
                {(['whatsapp', 'email'] as const).map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className="py-2.5 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all"
                    style={{
                      backgroundColor: channel === ch ? '#f59e0b' : 'transparent',
                      color: channel === ch ? '#020617' : '#64748b',
                    }}
                  >
                    {ch === 'whatsapp' ? 'WhatsApp Node' : 'Email Gateway'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-1.5">
                {channel === 'email' ? 'Email Address' : 'WhatsApp Number'}
              </label>
              <input
                type={channel === 'email' ? 'email' : 'tel'}
                required
                placeholder={channel === 'email' ? 'you@email.com' : 'e.g., 2348031234567'}
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                className="w-full rounded-sm border border-slate-800 bg-[#0f172a] px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-700 focus:border-amber-500/50 focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-sm py-3.5 font-black text-[11px] uppercase tracking-widest transition-all disabled:cursor-not-allowed"
              style={{
                backgroundColor: isLoading ? '#1e293b' : '#f59e0b',
                color: isLoading ? '#64748b' : '#020617',
              }}
            >
              {isLoading ? 'Transmitting…' : 'Send Access Pass Code'}
            </button>

            <p className="text-center font-mono text-[10px] text-slate-600">
              No account?{' '}
              <a href="/register" className="text-amber-500 hover:text-amber-400 transition-colors font-bold uppercase tracking-widest">
                Register
              </a>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label className="block text-center font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-1.5">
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
                className="w-full text-center tracking-[0.6em] font-mono text-xl rounded-sm border border-slate-800 bg-[#0f172a] py-3 text-slate-100 placeholder:text-slate-700 focus:border-amber-500/50 focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || token.length !== 6}
              className="w-full rounded-sm py-3.5 font-black text-[11px] uppercase tracking-widest transition-all disabled:cursor-not-allowed"
              style={{
                backgroundColor: isLoading || token.length !== 6 ? '#1e293b' : '#f59e0b',
                color: isLoading || token.length !== 6 ? '#64748b' : '#020617',
              }}
            >
              {isLoading ? 'Verifying…' : 'Confirm Identity'}
            </button>

            <button
              type="button"
              onClick={() => { setIsCodeSent(false); setToken(''); setErrorMessage(null); }}
              className="w-full text-center font-mono text-[10px] uppercase tracking-widest text-slate-600 hover:text-slate-400 transition-colors"
            >
              ← Change Channel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}