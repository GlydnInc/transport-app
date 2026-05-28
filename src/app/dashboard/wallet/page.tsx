'use client';
import React, { useState } from 'react';

export default function DigitalWalletModule() {
  const [fundingAmount, setFundingAmount] = useState('15000');
  {/* == HIGHLIGHTED UPDATE: Financial Axiom Calculation Mock Properties == */}
  const [walletBalance] = useState(4525000); // ₦45,250.00 represented in Pence
  const systemMinimumBuffer = 50000;          // ₦500.00 represented in Pence

  return (
    <main className="min-h-screen bg-black p-6 font-sans text-neutral-300">
      <div className="mx-auto max-w-md border border-neutral-900 bg-zinc-950 p-8 shadow-2xl">
        <header className="border-b border-neutral-900 pb-4 text-center">
          <h1 className="font-mono text-xs uppercase tracking-widest text-neutral-500">Financial Clearing Node</h1>
          <h2 className="text-2xl font-light text-white">GLYDN Secure Wallet</h2>
          <div className="mt-4 bg-zinc-900 py-3 border border-neutral-800">
            <span className="block text-[10px] uppercase font-mono text-neutral-500">Available Checkout Capital</span>
            <span className="mt-1 block text-3xl font-mono font-light text-emerald-400">
              ₦{(walletBalance / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </header>

        <div className="mt-6 space-y-4">
          {/* == HIGHLIGHTED UPDATE: Absolute Ledger Axiom Rule Readout == */}
          <div className="bg-neutral-950 border border-neutral-900 p-3 rounded-sm font-mono text-[11px] text-neutral-400 space-y-1">
            <div className="flex justify-between">
              <span>System Safety Buffer:</span>
              <span className="text-neutral-200">₦{(systemMinimumBuffer / 100).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[10px] border-t border-neutral-900 pt-1 text-neutral-500">
              <span>Transactional Threshold:</span>
              <span>Available - ₦500.00 Floor Limit</span>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Funding Amount (NGN)</label>
            <input type="number" value={fundingAmount} onChange={e => setFundingAmount(e.target.value)} className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 font-mono text-white focus:outline-none focus:border-neutral-600" />
          </div>
          <button className="w-full bg-emerald-600 py-3 font-mono text-xs font-bold uppercase tracking-widest text-white hover:bg-emerald-500 transition-colors">
            EXECUTE KORA PAY TRANSFER
          </button>
          <p className="text-center text-[10px] text-neutral-600 leading-relaxed">
            Direct gateway processing restricted to wallet capital funding execution only. Bookings rely purely on pre-cleared balances.
          </p>
        </div>
      </div>
    </main>
  );
}