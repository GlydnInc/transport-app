// src/app/(auth)/register/_components/RegistrationForm.tsx
'use client';

import { useState } from 'react';
import { signUp }   from '@/lib/auth/actions';

type AccountType = 'cruiser' | 'operator';

// ── Option-B tokens, strict — no accent colour used anywhere in this file ──
const CANVAS  = '#0f172a';
const SURFACE = '#1e293b';
const BORDER  = '#334155';
const PRIMARY = '#f1f5f9';
const MUTED   = '#94a3b8';
const SUB     = '#64748b';

function QRBlock({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="w-14 h-14 rounded border p-1 flex items-center justify-center" style={{ borderColor: BORDER, backgroundColor: CANVAS }}>
        <svg viewBox="0 0 21 21" className="w-full h-full" fill={PRIMARY}>
          <rect x="0" y="0" width="9" height="9" rx="1"/>
          <rect x="12" y="0" width="9" height="9" rx="1"/>
          <rect x="0" y="12" width="9" height="9" rx="1"/>
          <rect x="4" y="4" width="1" height="1" fill={CANVAS}/>
          <rect x="16" y="4" width="1" height="1" fill={CANVAS}/>
          <rect x="4" y="16" width="1" height="1" fill={CANVAS}/>
          <rect x="12" y="12" width="3" height="3"/>
          <rect x="16" y="12" width="2" height="2"/>
          <rect x="12" y="16" width="2" height="2"/>
          <rect x="16" y="16" width="2" height="2"/>
          <rect x="11" y="5" width="2" height="2"/>
          <rect x="5" y="11" width="2" height="2"/>
          <rect x="8" y="8" width="2" height="2"/>
        </svg>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: SUB }}>{label}</span>
    </div>
  );
}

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
      <label htmlFor={id} className="block font-mono text-[10px] uppercase tracking-widest" style={{ color: MUTED }}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id} name={name} type={type} required={required}
          autoComplete={autoComplete} minLength={minLength} placeholder={placeholder}
          style={{ backgroundColor: CANVAS, borderColor: BORDER, color: PRIMARY }}
          className="w-full border rounded-sm text-sm px-3 py-2.5 placeholder:text-slate-600 focus:outline-none transition-colors pr-10"
          onFocus={e => (e.currentTarget.style.borderColor = PRIMARY)}
          onBlur={e => (e.currentTarget.style.borderColor = BORDER)}
        />
        {showToggle && onToggle && (
          <button type="button" onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
            style={{ color: SUB }}>
            <EyeIcon show={type === 'text'} />
          </button>
        )}
      </div>
    </div>
  );
}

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
    const result   = await signUp(email, password, fullName);
    setLoading(false);
    if (!result.success) { setError(result.error ?? 'Registration failed. Please try again.'); return; }
    setSuccess(true);
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: CANVAS }}>
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="w-12 h-12 rounded-full border flex items-center justify-center mx-auto" style={{ borderColor: BORDER, backgroundColor: SURFACE }}>
            <svg className="w-5 h-5" style={{ color: PRIMARY }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: PRIMARY }}>Confirmation Sent</p>
            <p className="text-sm leading-relaxed" style={{ color: MUTED }}>
              Check your inbox and confirm your email address to activate your GLYDN account.
            </p>
          </div>
          <a href="/login" className="inline-block font-mono text-[11px] uppercase tracking-widest transition-opacity hover:opacity-70" style={{ color: SUB }}>
            ← Back to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: CANVAS }}>

      {/* LEFT — Form */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 py-12 max-w-lg w-full mx-auto lg:mx-0">
        <a href="/" className="font-black tracking-[0.22em] text-lg mb-10 block" style={{ color: PRIMARY }}>GLYDN</a>
        <div className="space-y-1 mb-8">
          <h1 className="font-black text-2xl tracking-tight uppercase" style={{ color: PRIMARY }}>Create Account</h1>
          <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: MUTED }}>Join the GLYDN network</p>
        </div>

        <div className="flex items-center gap-1 p-0.5 border rounded-sm mb-7" style={{ backgroundColor: CANVAS, borderColor: BORDER }}>
          {(['cruiser', 'operator'] as AccountType[]).map(type => (
            <button key={type} type="button" onClick={() => setAccountType(type)}
              className="flex-1 py-2 font-mono font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all"
              style={{ backgroundColor: accountType === type ? PRIMARY : 'transparent', color: accountType === type ? CANVAS : MUTED }}>
              {type === 'cruiser' ? 'Cruiser' : 'Operator'}
            </button>
          ))}
        </div>

        {accountType === 'operator' && (
          <div className="mb-5 flex items-start gap-2 border rounded-sm px-3 py-2.5" style={{ borderColor: BORDER, backgroundColor: SURFACE }}>
            <span className="mt-0.5" style={{ color: MUTED }}>◈</span>
            <p className="font-mono text-[10px] leading-relaxed" style={{ color: MUTED }}>
              Operator onboarding requires document vetting. You will be contacted after registration for verification.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="fullName" name="fullName" label="Full Name" placeholder="Your legal name" autoComplete="name" />
          <Field id="email" name="email" type="email" label="Email Address" placeholder="you@email.com" autoComplete="email" />
          <Field id="password" name="password" type={showPwd ? 'text' : 'password'}
            label="Password" placeholder="Min. 8 characters" autoComplete="new-password"
            minLength={8} showToggle onToggle={() => setShowPwd(p => !p)} />

          {error && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/25 rounded-sm px-3 py-2.5">
              <span className="text-red-400 text-xs mt-0.5">✕</span>
              <p className="font-mono text-[11px] text-red-400">{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3 font-black text-[11px] uppercase tracking-widest rounded-sm transition-all disabled:cursor-not-allowed"
            style={{ backgroundColor: loading ? SURFACE : PRIMARY, color: loading ? MUTED : CANVAS }}>
            {loading ? 'Creating Account…' : `Register as ${accountType === 'cruiser' ? 'Cruiser' : 'Operator'} →`}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex-1 h-px" style={{ backgroundColor: BORDER }} />
          <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: SUB }}>account</span>
          <span className="flex-1 h-px" style={{ backgroundColor: BORDER }} />
        </div>
        <p className="mt-4 text-center font-mono text-[11px]" style={{ color: SUB }}>
          Already have an account?{' '}
          <a href="/login" className="font-bold uppercase tracking-widest transition-opacity hover:opacity-70" style={{ color: PRIMARY }}>Log In</a>
        </p>
        <p className="mt-8 font-mono text-[10px] text-center leading-relaxed" style={{ color: SUB }}>
          By registering you agree to GLYDN&apos;s{' '}
          <a href="/privacy" className="underline underline-offset-2" style={{ color: MUTED }}>Privacy Policy</a>{' '}and{' '}
          <a href="/terms" className="underline underline-offset-2" style={{ color: MUTED }}>Terms of Service</a>.
        </p>
      </div>

      {/* RIGHT — Brand panel (desktop only) */}
      <div className="hidden lg:flex flex-1 flex-col justify-between border-l p-12" style={{ backgroundColor: CANVAS, borderColor: BORDER }}>
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: PRIMARY }}>
            GLIDE IN THE FLIGHT-STYLE RIDE
          </p>
          <h2 className="font-black text-3xl uppercase leading-tight tracking-tight" style={{ color: PRIMARY }}>
            THE GRID<br/>
            <span style={{ color: SUB }}>AWAITS</span>
          </h2>
          <p className="font-mono text-xs max-w-xs leading-relaxed" style={{ color: MUTED }}>
            Pre-schedule your Cruise. Select your Cabin. Board with precision.
            GLYDN operates on a structured departure model.
          </p>
        </div>

        {/* System status */}
        <div className="space-y-3 border rounded-sm p-5" style={{ borderColor: BORDER }}>
          <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: SUB }}>System Status</p>
          {[
            ["Escrow Ledger",   "ACTIVE"],
            ["KoraPay Gateway", "CONNECTED"],
            ["Safety Network",  "ONLINE"],
          ].map(([label, status]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="font-mono text-[11px]" style={{ color: MUTED }}>{label}</span>
              <span className="font-mono text-[9px] uppercase tracking-widest text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                {status}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: SUB }}>Download GLYDN</p>
          <div className="flex gap-8">
            <div className="flex items-center gap-3">
              <QRBlock label="iOS" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: MUTED }}>App Store</p>
                <p className="font-mono text-[9px] mt-0.5" style={{ color: SUB }}>iPhone & iPad</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <QRBlock label="Android" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: MUTED }}>Play Store</p>
                <p className="font-mono text-[9px] mt-0.5" style={{ color: SUB }}>Android devices</p>
              </div>
            </div>
          </div>
          <p className="font-mono text-[10px]" style={{ color: SUB }}>
            Already registered?{' '}
            <a href="/login" className="transition-opacity hover:opacity-70" style={{ color: MUTED }}>Log in</a>
          </p>
        </div>
      </div>
    </div>
  );
}