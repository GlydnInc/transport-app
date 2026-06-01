// src/app/(dashboard)/dashboard/wallet/_components/WalletFundingClient.tsx
'use client';

import { useState, useTransition } from 'react';
import {
  Wallet,
  AlertTriangle,
  Zap,
  CreditCard,
  Loader2,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  userId: string;
  userEmail: string;
  displayName: string;
  walletKobo: number;
  bonusKobo: number;
  deficitKobo: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function koboToNaira(kobo: number): string {
  return (kobo / 100).toLocaleString('en-NG', {
    style: 'currency', currency: 'NGN', minimumFractionDigits: 2,
  });
}

const PRESET_AMOUNTS_NAIRA = [1000, 2500, 5000, 10000, 25000, 50000];

// ─── Server Action: Initiate KoraPay Checkout ─────────────────────────────────

async function initiateWalletFunding(
  userId: string,
  userEmail: string,
  displayName: string,
  amountNaira: number
): Promise<{ checkoutUrl?: string; error?: string }> {
  try {
    const res = await fetch('/api/wallet/fund', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, userEmail, displayName, amountNaira }),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error ?? 'Funding initiation failed.' };
    return { checkoutUrl: json.checkoutUrl };
  } catch (e: any) {
    return { error: e.message ?? 'Network error.' };
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function WalletFundingClient({
  userId,
  userEmail,
  displayName,
  walletKobo,
  bonusKobo,
  deficitKobo,
}: Props) {
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const hasDeficit = deficitKobo > 0;
  const walletDisplay = hasDeficit
    ? `-${koboToNaira(deficitKobo)}`
    : koboToNaira(walletKobo);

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
      const result = await initiateWalletFunding(
        userId, userEmail, displayName, resolvedAmountNaira
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.checkoutUrl) {
        // Redirect to KoraPay hosted checkout
        window.location.href = result.checkoutUrl;
      }
    });
  };

  return (
    <div className="space-y-6">

      {/* Balance card */}
      <div className="rounded-xl border border-neutral-800 bg-gradient-to-br from-[#0d1220] to-[#0a0f1a] p-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500 flex items-center gap-1.5 mb-2">
          <Wallet className="h-3 w-3" /> Available Balance
        </p>
        <p className={`text-3xl font-bold tabular-nums ${hasDeficit ? 'text-red-400' : 'text-slate-100'}`}>
          {walletDisplay}
        </p>
        {bonusKobo > 0 && (
          <p className="font-mono text-xs text-amber-400 mt-2">
            + {koboToNaira(bonusKobo)} bonus credits
          </p>
        )}
      </div>

      {/* Deficit warning */}
      {hasDeficit && (
        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-red-400">
              Account Deficit: {koboToNaira(deficitKobo)}
            </p>
            <p className="font-mono text-[10px] text-slate-400 mt-0.5">
              Fund at least {koboToNaira(deficitKobo)} to clear your outstanding balance and unlock new reservations.
            </p>
          </div>
        </div>
      )}

      {/* Preset amounts */}
      <div className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
          Select Amount
        </p>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS_NAIRA.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                setSelectedPreset(amt);
                setCustomAmount('');
              }}
              className={`py-2.5 rounded border font-mono text-xs transition-colors ${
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
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 font-mono text-sm pointer-events-none">
            ₦
          </span>
          <input
            type="number"
            placeholder="Custom amount"
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setSelectedPreset(null);
            }}
            inputMode="decimal"
            className="w-full bg-[#0d1220] border border-neutral-800 rounded text-slate-100 text-sm pl-7 pr-3 py-2.5 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>

        {/* Deficit quick-fill */}
        {hasDeficit && (
          <button
            type="button"
            onClick={() => {
              setCustomAmount(String(Math.ceil(deficitKobo / 100)));
              setSelectedPreset(null);
            }}
            className="flex items-center gap-2 w-full font-mono text-[10px] uppercase tracking-widest text-red-400 hover:text-red-300 bg-red-500/5 border border-red-500/20 rounded px-3 py-2 transition-colors"
          >
            <Zap className="h-3 w-3" />
            Auto-fill deficit amount ({koboToNaira(deficitKobo)})
          </button>
        )}
      </div>

      {/* Amount summary */}
      {resolvedAmountNaira > 0 && (
        <div className="flex items-center justify-between bg-[#0d1220] border border-neutral-800 rounded px-4 py-3">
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
        className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/30 disabled:cursor-not-allowed text-[#090D16] font-mono font-bold text-xs uppercase tracking-widest py-3.5 rounded transition-colors"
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
      <p className="font-mono text-[10px] text-center text-neutral-600">
        Secured by KoraPay · PCI-DSS Compliant · 256-bit TLS
      </p>
    </div>
  );
}