// src/components/wallet/WalletFundingWrapper.tsx
// Pure client component — no server imports. Funding is delegated to /api/wallet/fund.
'use client';

import React, { useState, useTransition } from 'react';
import { CreditCard, Loader2, AlertTriangle, ArrowRight } from 'lucide-react';

const PRESET_AMOUNTS_NAIRA = [1000, 2500, 5000, 10000, 25000, 50000];

interface WalletFundingWrapperProps {
  userId: string;
  onSuccessCallback?: (newBalanceKobo: number) => void;
}

export default function WalletFundingWrapper({
  userId,
  onSuccessCallback,
}: WalletFundingWrapperProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const resolvedAmount = customAmount
    ? parseFloat(customAmount)
    : selectedPreset ?? 0;

  const handleFund = () => {
    setError(null);
    if (!resolvedAmount || resolvedAmount < 100) {
      setError('Minimum funding amount is ₦100.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/wallet/fund', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            userEmail:   '',   // server resolves from session
            displayName: '',   // server resolves from profile
            amountNaira: resolvedAmount,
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
    <div className="rounded-xl border border-neutral-800 bg-[#090d16] p-5 space-y-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
        Fund Wallet
      </p>

      {/* Preset grid */}
      <div className="grid grid-cols-3 gap-2">
        {PRESET_AMOUNTS_NAIRA.map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => { setSelectedPreset(amt); setCustomAmount(''); }}
            className={`py-2 rounded border font-mono text-xs transition-colors ${
              selectedPreset === amt && !customAmount
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                : 'bg-[#0d1220] border-neutral-800 text-slate-400 hover:border-neutral-700'
            }`}
          >
            ₦{amt.toLocaleString()}
          </button>
        ))}
      </div>

      {/* Custom amount */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 font-mono text-sm pointer-events-none">₦</span>
        <input
          type="number"
          placeholder="Custom amount"
          value={customAmount}
          onChange={(e) => { setCustomAmount(e.target.value); setSelectedPreset(null); }}
          inputMode="decimal"
          className="w-full bg-[#0d1220] border border-neutral-800 rounded text-slate-100 text-sm pl-7 pr-3 py-2.5 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50 transition-colors"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded px-3 py-2">
          <AlertTriangle className="h-3 w-3 text-red-400 shrink-0" />
          <p className="font-mono text-[11px] text-red-400">{error}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleFund}
        disabled={isPending || resolvedAmount < 100}
        className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/30 disabled:cursor-not-allowed text-[#090D16] font-mono font-bold text-xs uppercase tracking-widest py-3 rounded transition-colors"
      >
        {isPending ? (
          <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Connecting…</>
        ) : (
          <><CreditCard className="h-3.5 w-3.5" /> Fund via KoraPay <ArrowRight className="h-3 w-3" /></>
        )}
      </button>
    </div>
  );
}