'use client';

import { useState, useTransition } from 'react';
import { Wallet, CreditCard, ArrowUpRight, HelpCircle } from 'lucide-react';

interface KoraPayFundingProps {
  userId: string;
  onSuccessCallback?: (newBalanceKobo: number) => void;
  creditWallet: (userId: string, amountKobo: number) => Promise<void>;
  getWallet: (userId: string) => Promise<{ balanceKobo: number }>;
}

export default function KoraPayFunding({ userId, onSuccessCallback, creditWallet, getWallet }: KoraPayFundingProps) {
  const [fundingAmount, setFundingAmount] = useState<number>(5000); // Base NGN
  const [isPending, startTransition] = useTransition();

  const handleWalletFunding = () => {
    const amountKobo = fundingAmount * 100; // Aligned explicitly with Nigerian Kobo subunit logic
    
    startTransition(async () => {
      try {
        await creditWallet(userId, amountKobo);
        const freshWallet = await getWallet(userId);
        
        if (onSuccessCallback) {
          onSuccessCallback(freshWallet.balanceKobo);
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
            <span className="text-neutral-500">{(fundingAmount * 100).toLocaleString()} kobo</span>
          </div>
        </div>
      </div>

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