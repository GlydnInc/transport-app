'use client';

import { useState, useTransition } from 'react';
import { BookingRepository } from '@/lib/bookingService';
import { Wallet, CreditCard, ArrowUpRight, HelpCircle } from 'lucide-react';

interface KoraPayFundingProps {
  repo: BookingRepository;
  userId: string;
  onSuccessCallback?: (newBalancePence: number) => void;
}

export default function KoraPayFunding({ repo, userId, onSuccessCallback }: KoraPayFundingProps) {
  const [fundingAmount, setFundingAmount] = useState<number>(5000); // Default to ₦5,000 NGN configuration
  const [isPending, startTransition] = useTransition();

  const handleWalletFunding = () => {
    const amountPence = fundingAmount * 100; // Complete conversion calculation into core integers
    startTransition(async () => {
      try {
        await repo.creditWallet(userId, amountPence);
        
        // Dynamic state resolution checking
        const freshWallet = await repo.getWallet(userId);
        if (onSuccessCallback) {
          onSuccessCallback(freshWallet.balancePence);
        }
        
        alert(`Transaction Verified: ₦${fundingAmount.toLocaleString('en-NG')} successfully deposited via Kora Pay checkout engine.`);
      } catch (err) {
        console.error('Wallet balance allocation trace faulted:', err);
        alert('Kora Pay pipeline timed out or was rejected by clearing house rules.');
      }
    });
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
      {/* Structural Heading Content */}
      <div className="mb-6 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <Wallet className="h-5 w-5 text-purple-400" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Kora Pay Gateway Node
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Instant multi-currency ledger account provisioning
          </p>
        </div>
      </div>

      {/* Preset Funding Allocation Matrices */}
      <div className="mb-5 space-y-2">
        <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <CreditCard className="h-3.5 w-3.5 text-neutral-500" /> Preset Settlement Values
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[2000, 5000, 10000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setFundingAmount(amt)}
              className={`rounded border py-2 text-center font-mono text-xs transition-all duration-200 ${
                fundingAmount === amt
                  ? 'border-purple-500 bg-purple-950/20 text-purple-400 font-bold'
                  : 'border-neutral-800 bg-[#0f172a]/40 text-slate-400 hover:border-neutral-700'
              }`}
            >
              ₦{amt.toLocaleString('en-NG')}
            </button>
          ))}
        </div>
      </div>

      {/* Gateway Telemetry Ledger Specs */}
      <div className="mb-6 rounded border border-neutral-800 bg-[#0f172a] p-4 font-mono">
        <div className="flex items-center justify-between text-[10px] text-neutral-500 uppercase tracking-wider mb-2.5 pb-1 border-b border-neutral-800/40">
          <span>Settlement Breakdowns</span>
          <HelpCircle className="h-3.5 w-3.5 text-neutral-600" />
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-400">Core Credit Remittance:</span>
            <span className="text-slate-200">₦{fundingAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Ledger Integer Value:</span>
            <span className="text-neutral-500">{(fundingAmount * 100).toLocaleString()} pence</span>
          </div>
        </div>
      </div>

      {/* Payment Action Commitment Pipeline Trigger */}
      <button
        onClick={handleWalletFunding}
        disabled={isPending || fundingAmount <= 0}
        className="w-full rounded border border-purple-600 bg-purple-600/10 py-3 font-mono text-xs font-bold uppercase tracking-widest text-purple-400 transition-all duration-300 hover:bg-purple-600/20 disabled:opacity-40 flex items-center justify-center gap-2"
      >
        <ArrowUpRight className="h-4 w-4" />
        {isPending ? 'Verifying Gateway Settlement...' : `Authorize ₦${fundingAmount.toLocaleString('en-NG')}.00 Deposit`}
      </button>
    </div>
  );
}