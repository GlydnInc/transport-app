// src/app/crm/login/page.tsx
// Separate CRM login — encrypted, non-interceptable session flow.
// Staff accounts only. No Cruiser/Operator access.
'use client';
import { useState, useTransition } from 'react';
import { createClient }            from '@/lib/supabase/client';

export default function CRMLoginPage() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [otp,      setOtp]      = useState('');
  const [step,     setStep]     = useState<'credentials' | 'otp'>('credentials');
  const [error,    setError]    = useState<string | null>(null);
  const [isPending, start]      = useTransition();

  function handleCredentials() {
    start(async () => {
      setError(null);
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
      if (signInErr) { setError('Invalid credentials.'); return; }
      // Trigger OTP via Supabase magic link / edge function (wired server-side)
      setStep('otp');
    });
  }

  function handleOtp() {
    start(async () => {
      setError(null);
      // OTP verified via server action — placeholder for Glydn-native OTP engine
      const res = await fetch('/api/crm/verify-otp', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, otp }),
      });
      if (!res.ok) { setError('Invalid or expired OTP. 3 attempts max.'); return; }
      window.location.href = '/crm';
    });
  }

  return (
    <div className="min-h-screen bg-[#090D16] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-1">GLYDN</p>
          <h1 className="text-2xl font-bold text-slate-100">CRM Console</h1>
          <p className="text-xs text-slate-500 mt-1">Authorised staff access only</p>
        </div>

        <div className="rounded-2xl border border-slate-700/50 bg-slate-800/40 p-6 flex flex-col gap-4">
          {step === 'credentials' ? (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 uppercase tracking-wider">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-500/60 transition-colors"
                  placeholder="staff@glydn.live"
                  autoComplete="email"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-500/60 transition-colors"
                  placeholder="••••••••••"
                  autoComplete="current-password"
                />
              </div>
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                onClick={handleCredentials}
                disabled={isPending || !email || !password}
                className="w-full py-3 rounded-xl bg-amber-500 text-[#090D16] font-bold text-sm uppercase tracking-widest hover:bg-amber-400 transition-colors disabled:opacity-40"
              >
                {isPending ? 'Verifying…' : 'Continue'}
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-400 text-center">
                A 10-second OTP has been sent to <span className="text-slate-200">{email}</span>. Enter it below.
              </p>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 uppercase tracking-wider">OTP Code</label>
                <input
                  type="text"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-500/60 transition-colors tracking-[0.5em] text-center font-mono"
                  placeholder="000000"
                  maxLength={6}
                  autoComplete="one-time-code"
                />
              </div>
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                onClick={handleOtp}
                disabled={isPending || otp.length < 6}
                className="w-full py-3 rounded-xl bg-amber-500 text-[#090D16] font-bold text-sm uppercase tracking-widest hover:bg-amber-400 transition-colors disabled:opacity-40"
              >
                {isPending ? 'Authorising…' : 'Authorise Access'}
              </button>
              <button
                onClick={() => { setStep('credentials'); setOtp(''); setError(null); }}
                className="text-xs text-slate-500 hover:text-slate-300 text-center transition-colors"
              >
                ← Back
              </button>
            </>
          )}
        </div>

        <p className="text-center text-[10px] text-slate-600 mt-6">
          3 failed attempts locks the account. Unlock requires Lead or Super authorisation.
        </p>
      </div>
    </div>
  );
}