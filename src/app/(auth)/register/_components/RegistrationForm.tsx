// src/app/(auth)/register/_components/RegistrationForm.tsx
'use client';

import { useState } from 'react';
import { signUp }   from '@/lib/auth/actions';

type AccountType = 'cruiser' | 'operator';

// ─── QR Placeholder ───────────────────────────────────────────────────────────
function QRBlock({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="w-14 h-14 rounded border border-slate-700 bg-[#0f172a] p-1 flex items-center justify-center">
        <svg viewBox="0 0 21 21" className="w-full h-full" fill="#e2e8f0">
          <rect x="0" y="0" width="9" height="9" rx="1"/>
          <rect x="12" y="0" width="9" height="9" rx="1"/>
          <rect x="0" y="12" width="9" height="9" rx="1"/>
          <rect x="4" y="4" width="1" height="1" fill="#090d16"/>
          <rect x="16" y="4" width="1" height="1" fill="#090d16"/>
          <rect x="4" y="16" width="1" height="1" fill="#090d16"/>
          <rect x="12" y="12" width="3" height="3"/>
          <rect x="16" y="12" width="2" height="2"/>
          <rect x="12" y="16" width="2" height="2"/>
          <rect x="16" y="16" width="2" height="2"/>
          <rect x="11" y="5" width="2" height="2"/>
          <rect x="5" y="11" width="2" height="2"/>
          <rect x="8" y="8" width="2" height="2"/>
        </svg>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-widest text-slate-600">{label}</span>
    </div>
  );
}

// ─── Eye icon ─────────────────────────────────────────────────────────────────
function EyeIcon({ show }: { show: boolean }) {
  return show ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
function Field({
  id, name, type = 'text', label, placeholder, required = true,
  autoComplete, minLength, showToggle, onToggle,
}: {
  id: string; name: string; type?: string; label: string;
  placeholder?: string; required?: boolean; autoComplete?: string;
  minLength?: number; showToggle?: boolean; onToggle?: () => void;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-mono text-[10px] uppercase tracking-widest text-slate-500">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          minLength={minLength}
          placeholder={placeholder}
          className="w-full bg-[#0f172a] border border-slate-800 rounded-sm text-slate-100 text-sm px-3 py-2.5 placeholder:text-slate-700 focus:outline-none focus:border-amber-500/50 transition-colors pr-10"
        />
        {showToggle && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
          >
            <EyeIcon show={type === 'text'} />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function RegistrationForm() {
  const [accountType, setAccountType] = useState<AccountType>('cruiser');
  const [showPwd, setShowPwd]         = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [success, setSuccess]         = useState(false);
  const [loading, setLoading]         = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form     = new FormData(e.currentTarget);
    const email    = form.get('email') as string;
    const password = form.get('password') as string;
    const fullName = form.get('fullName') as string;

    const result = await signUp(email, password, fullName);

    setLoading(false);
    if (!result.success) {
      setError(result.error ?? 'Registration failed. Please try again.');
      return;
    }
    setSuccess(true);
  }

  // ── Success state ───────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto">
            <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-amber-500 mb-2">Confirmation Sent</p>
            <p className="text-slate-400 text-sm leading-relaxed">
              Check your inbox and confirm your email address to activate your GLYDN account.
            </p>
          </div>
          <a
            href="/login"
            className="inline-block font-mono text-[11px] uppercase tracking-widest text-slate-500 hover:text-amber-500 transition-colors"
          >
            ← Back to Login
          </a>
        </div>
      </div>
    );
  }

  // ── Main layout ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#090d16] flex">

      {/* LEFT PANEL — Form */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 py-12 max-w-lg w-full mx-auto lg:mx-0">

        {/* Wordmark */}
        <a href="/" className="font-black tracking-[0.22em] text-lg text-slate-200 mb-10 block">
          GLYDN
        </a>

        <div className="space-y-1 mb-8">
          <h1 className="font-black text-2xl tracking-tight text-slate-100 uppercase">
            Create Account
          </h1>
          <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
            Join the GLYDN network
          </p>
        </div>

        {/* Account type toggle */}
        <div className="flex items-center gap-1 p-0.5 bg-[#0f172a] border border-slate-800 rounded-sm mb-7">
          {(['cruiser', 'operator'] as AccountType[]).map(type => (
            <button
              key={type}
              type="button"
              onClick={() => setAccountType(type)}
              className="flex-1 py-2 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all"
              style={{
                backgroundColor: accountType === type ? '#f59e0b' : 'transparent',
                color: accountType === type ? '#020617' : '#64748b',
              }}
            >
              {type === 'cruiser' ? 'Cruiser' : 'Operator'}
            </button>
          ))}
        </div>

        {/* Note for operator */}
        {accountType === 'operator' && (
          <div className="mb-5 flex items-start gap-2 bg-amber-500/8 border border-amber-500/20 rounded-sm px-3 py-2.5">
            <span className="text-amber-500 mt-0.5">◈</span>
            <p className="font-mono text-[10px] text-amber-500/80 leading-relaxed">
              Operator onboarding requires document vetting. You will be contacted after registration for verification.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            id="fullName" name="fullName" label="Full Name"
            placeholder="Your legal name" autoComplete="name"
          />
          <Field
            id="email" name="email" type="email" label="Email Address"
            placeholder="you@email.com" autoComplete="email"
          />
          <Field
            id="password" name="password"
            type={showPwd ? 'text' : 'password'}
            label="Password" placeholder="Min. 8 characters"
            autoComplete="new-password" minLength={8}
            showToggle onToggle={() => setShowPwd(p => !p)}
          />

          {error && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/25 rounded-sm px-3 py-2.5">
              <span className="text-red-400 text-xs mt-0.5">✕</span>
              <p className="font-mono text-[11px] text-red-400">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 font-black text-[11px] uppercase tracking-widest rounded-sm transition-all disabled:cursor-not-allowed"
            style={{
              backgroundColor: loading ? '#1e293b' : '#f59e0b',
              color: loading ? '#64748b' : '#020617',
            }}
          >
            {loading ? 'Creating Account…' : `Register as ${accountType === 'cruiser' ? 'Cruiser' : 'Operator'} →`}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex-1 h-px bg-slate-800" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-700">account</span>
          <span className="flex-1 h-px bg-slate-800" />
        </div>

        <p className="mt-4 text-center font-mono text-[11px] text-slate-600">
          Already have an account?{' '}
          <a href="/login" className="text-amber-500 hover:text-amber-400 transition-colors font-bold uppercase tracking-widest">
            Log In
          </a>
        </p>

        {/* Terms */}
        <p className="mt-8 font-mono text-[10px] text-slate-700 text-center leading-relaxed">
          By registering you agree to GLYDN&apos;s{' '}
          <a href="/privacy" className="text-slate-500 hover:text-slate-400 underline underline-offset-2">Privacy Policy</a>
          {' '}and{' '}
          <a href="/terms" className="text-slate-500 hover:text-slate-400 underline underline-offset-2">Terms of Service</a>.
        </p>
      </div>

      {/* RIGHT PANEL — Brand / QR (hidden on mobile) */}
      <div className="hidden lg:flex flex-1 flex-col justify-between bg-[#0a0e1a] border-l border-slate-800/60 p-12">
        {/* Top: tagline */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-500">
            GLIDE IN THE FLIGHT-STYLE RIDE
          </p>
          <h2 className="font-black text-3xl uppercase leading-tight tracking-tight text-slate-100">
            THE GRID<br />
            <span className="text-slate-600">AWAITS</span>
          </h2>
          <p className="font-mono text-xs text-slate-500 max-w-xs leading-relaxed">
            Pre-schedule your Cruise. Select your Cabin. Board with precision. GLYDN operates on a structured departure model.
          </p>
        </div>

        {/* Middle: system stats */}
        <div className="space-y-3 border border-slate-800 rounded-sm p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-600">System Status</p>
          {[
            ["Vincenty Geodetic Engine", "ONLINE"],
            ["Escrow Ledger", "ACTIVE"],
            ["The Grid Network", "ONLINE"],
            ["KoraPay Gateway", "CONNECTED"],
          ].map(([label, status]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-slate-500">{label}</span>
              <span className="font-mono text-[9px] uppercase tracking-widest text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                {status}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom: QR codes */}
        <div className="space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-600">Download GLYDN</p>
          <div className="flex gap-8">
            <div className="flex items-center gap-3">
              <QRBlock label="iOS" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">App Store</p>
                <p className="font-mono text-[9px] text-slate-700 mt-0.5">iPhone & iPad</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <QRBlock label="Android" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Play Store</p>
                <p className="font-mono text-[9px] text-slate-700 mt-0.5">Android devices</p>
              </div>
            </div>
          </div>
          <p className="font-mono text-[10px] text-slate-700">
            Already registered?{' '}
            <a href="/login" className="text-amber-500/70 hover:text-amber-500 transition-colors">Log in</a>
          </p>
        </div>
      </div>
    </div>
  );
}