'use client';

/**
 * src/app/(auth)/login/page.tsx
 * GLYDN MODULE 4 — Unified Multi-Channel Authentication Interface Panel
 */

import React, { useState } from 'react';

export default function GLYDNAuthenticationPage() {
  // --- Form State Management ---
  const [userId, setUserId] = useState('00000000-0000-0000-0000-000000000000'); 
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('whatsapp');
  const [recipient, setRecipient] = useState('');
  const [name, setName] = useState('');
  const [token, setToken] = useState('');

  // --- UI Flow Transition Switches ---
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // ===========================================================================
  // ACTION A: Dispatch the Code Request Payload
  // ===========================================================================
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
          userId,
          channel,
          recipient,
          name: name || 'Valued User',
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to dispatch verification credentials.');
      }

      setSuccessMessage(`Security token transmitted safely over ${channel}!`);
      setIsCodeSent(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected connection failure occurred.');
    } finally {
      setIsLoading(false);
    }
  }

  // ===========================================================================
  // ACTION B: Submit the 6-Digit Verification Check Tokens
  // ===========================================================================
  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const validationCheck = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          channel,
          token: token.trim(),
        }),
      });

      const validationResult = await validationCheck.json();

      if (!validationCheck.ok || !validationResult.success) {
        throw new Error(validationResult.error || 'Mismatched numeric authentication payload.');
      }

      setSuccessMessage('Cryptographic verification confirmed! Redirecting...');
      
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1500);

    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid passcode matrix signature.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#020617] px-4 font-sans text-slate-200">
      <div className="w-full max-w-md rounded-lg border border-slate-800 bg-[#090d16] p-8 shadow-2xl">
        
        <div className="text-center">
          <h2 className="text-xl font-black tracking-widest text-white uppercase">
            GLYDN Core Secure Gateway
          </h2>
          <p className="mt-2 text-xs tracking-wide text-slate-400">
            {isCodeSent 
              ? "Input your 6-digit numeric verification access pass code below" 
              : "Select authentication pipeline channel settings to continue"
            }
          </p>
        </div>

        {errorMessage && (
          <div className="mt-6 rounded border border-red-900 bg-red-950/40 p-3 text-xs font-semibold tracking-wide text-red-400">
            ⚠️ {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mt-6 rounded border border-emerald-900 bg-emerald-950/40 p-3 text-xs font-semibold tracking-wide text-emerald-400">
            ✓ {successMessage}
          </div>
        )}

        {!isCodeSent ? (
          <form onSubmit={handleRequestOtp} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-bold tracking-wider text-slate-400 uppercase">Your Name</label>
              <input
                type="text"
                required
                placeholder="e.g., Afeez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded border border-slate-800 bg-[#020617] p-3 text-sm text-white focus:border-slate-600 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wider text-slate-400 uppercase">Verification Channel</label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChannel('whatsapp')}
                  className={`rounded border p-3 text-xs font-bold uppercase tracking-wider transition ${
                    channel === 'whatsapp'
                      ? 'border-white bg-white text-black'
                      : 'border-slate-800 bg-[#020617] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  WhatsApp Node
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`rounded border p-3 text-xs font-bold uppercase tracking-wider transition ${
                    channel === 'email'
                      ? 'border-white bg-white text-black'
                      : 'border-slate-800 bg-[#020617] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Email Gateway
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wider text-slate-400 uppercase">
                {channel === 'email' ? 'Email Address' : 'WhatsApp Phone Number'}
              </label>
              <input
                type={channel === 'email' ? 'email' : 'tel'}
                required
                placeholder={channel === 'email' ? 'dev@glydn.live' : 'e.g., 2348031234567'}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="mt-1 w-full rounded border border-slate-800 bg-[#020617] p-3 text-sm text-white focus:border-slate-600 focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded bg-white p-3.5 text-xs font-black tracking-widest text-black uppercase transition hover:bg-slate-200 disabled:bg-slate-700 disabled:text-slate-500"
            >
              {isLoading ? 'Transmitting Core Security Code...' : 'Send Access Pass Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-8 space-y-5">
            <div>
              <label className="block text-center text-xs font-bold tracking-wider text-slate-400 uppercase">
                Enter 6-Digit Numeric Pin
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                placeholder="XXXXXX"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="mt-3 w-full text-center tracking-[0.5em] font-mono text-xl rounded border border-slate-800 bg-[#020617] p-3 text-white focus:border-slate-600 focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || token.length !== 6}
              className="w-full rounded bg-white p-3.5 text-xs font-black tracking-widest text-black uppercase transition hover:bg-slate-200 disabled:bg-slate-700 disabled:text-slate-500"
            >
              {isLoading ? 'Executing Token Check Engine...' : 'Confirm Identity'}
            </button>

            <button
              type="button"
              onClick={() => setIsCodeSent(false)}
              className="w-full text-center text-xs tracking-wider font-semibold text-slate-500 hover:text-slate-300 transition uppercase"
            >
              ← Back to channel settings
            </button>
          </form>
        )}

      </div>
    </div>
  );
}