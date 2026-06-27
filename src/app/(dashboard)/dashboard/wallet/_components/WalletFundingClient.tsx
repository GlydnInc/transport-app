// src/app/(dashboard)/dashboard/wallet/_components/WalletFundingClient.tsx
// Canonical funding component. Option-B colors only.
// No amber. No banned backgrounds. No stubs.
// Calls /api/wallet/fund → returns checkoutUrl → redirects to KoraPay.
'use client';

import { useState, useTransition } from 'react';
import {
  Wallet,
  AlertTriangle,
  Zap,
  CreditCard,
  Loader2,
  ArrowRight,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  userId:      string;
  userEmail:   string;
  displayName: string;
  walletKobo:  number;
  escrowKobo:  number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatKobo(kobo: number): string {
  return (kobo / 100).toLocaleString('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  });
}

const PRESET_AMOUNTS_NAIRA = [1000, 2500, 5000, 10000, 25000, 50000];

// ─── Component ────────────────────────────────────────────────────────────────

export default function WalletFundingClient({
  userId,
  userEmail,
  displayName,
  walletKobo,
  escrowKobo,
}: Props) {
  const [customAmount,    setCustomAmount]    = useState('');
  const [selectedPreset,  setSelectedPreset]  = useState<number | null>(null);
  const [error,           setError]           = useState<string | null>(null);
  const [isPending,       startTransition]    = useTransition();

  const resolvedAmountNaira: number =
    customAmount ? parseFloat(customAmount) : selectedPreset ?? 0;

  const handleFund = () => {
    setError(null);
    if (!resolvedAmountNaira || resolvedAmountNaira < 100) {
      setError('Minimum funding amount is ₦100.');
      return;
    }
    if (resolvedAmountNaira > 5_000_000) {
      setError('Maximum single transaction is ₦5,000,000.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/wallet/fund', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({
            userId,
            userEmail,
            displayName,
            amountNaira: resolvedAmountNaira,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? 'Funding initiation failed.');
          return;
        }
        if (json.checkoutUrl) {
          window.location.href = json.checkoutUrl;
        }
      } catch (e: any) {
        setError(e.message ?? 'Network error. Please try again.');
      }
    });
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-[#1e293b] p-5 space-y-5">

      {/* Section label */}
      <div className="flex items-center gap-2 border-b border-slate-700 pb-3">
        <Wallet className="h-4 w-4 text-sky-400" />
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-slate-300">
          Fund Wallet
        </p>
      </div>

      {/* Balance summary (read-only context) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded border border-slate-600/40 bg-slate-800/40 px-3 py-2 text-center">
          <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">Available</p>
          <p className="font-mono text-sm font-black text-emerald-400 mt-0.5">
            {formatKobo(walletKobo)}
          </p>
        </div>
        <div className="rounded border border-slate-600/40 bg-slate-800/40 px-3 py-2 text-center">
          <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">In Escrow</p>
          <p className="font-mono text-sm font-black text-sky-400 mt-0.5">
            {formatKobo(escrowKobo)}
          </p>
        </div>
      </div>

      {/* Preset grid */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
          Select Amount
        </p>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS_NAIRA.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => { setSelectedPreset(amt); setCustomAmount(''); }}
              className={`py-2.5 rounded border font-mono text-xs transition-colors ${
                selectedPreset === amt && !customAmount
                  ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                  : 'bg-slate-800/60 border-slate-600 text-slate-400 hover:border-slate-500 hover:text-slate-300'
              }`}
            >
              ₦{amt.toLocaleString()}
            </button>
          ))}
        </div>
      </div>

      {/* Custom amount */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-sm pointer-events-none">
          ₦
        </span>
        <input
          type="number"
          placeholder="Custom amount"
          value={customAmount}
          onChange={(e) => { setCustomAmount(e.target.value); setSelectedPreset(null); }}
          inputMode="decimal"
          className="w-full bg-slate-800/60 border border-slate-600 rounded text-slate-100 text-sm pl-7 pr-3 py-2.5 placeholder:text-slate-600 focus:outline-none focus:border-sky-500/50 transition-colors"
        />
      </div>

      {/* Amount summary */}
      {resolvedAmountNaira > 0 && (
        <div className="flex items-center justify-between bg-slate-800/40 border border-slate-600/40 rounded px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Funding Amount
          </p>
          <p className="font-mono text-sm font-bold text-slate-200 tabular-nums">
            ₦{resolvedAmountNaira.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded px-3 py-2.5">
          <AlertTriangle className="h-3.5 w-3.5 text-red-400 mt-0.5 shrink-0" />
          <p className="font-mono text-[11px] text-red-400">{error}</p>
        </div>
      )}

      {/* CTA */}
      <button
        type="button"
        onClick={handleFund}
        disabled={isPending || resolvedAmountNaira < 100}
        className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/30 disabled:cursor-not-allowed text-slate-900 font-mono font-bold text-xs uppercase tracking-widest py-3.5 rounded transition-colors"
      >
        {isPending ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Connecting to Payment Gateway…
          </>
        ) : (
          <>
            <CreditCard className="h-3.5 w-3.5" />
            Fund via KoraPay
            <ArrowRight className="h-3.5 w-3.5" />
          </>
        )}
      </button>

      {/* Security note */}
      <p className="font-mono text-[10px] text-center text-slate-600">
        Secured by KoraPay · PCI-DSS Compliant · 256-bit TLS
      </p>
    </div>
  );
}