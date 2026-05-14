"use client";

import { Wallet, PlusCircle } from "lucide-react";
import { cn, formatNaira } from "@/lib/utils";

interface WalletCardProps {
  balanceKobo: number;
  className?: string;
}

export default function WalletCard({ balanceKobo, className }: WalletCardProps) {
  return (
    <div className={cn(
      "bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl",
      className
    )}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-2 text-sky-400">
          <Wallet className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">GLYDN WALLET</span>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded text-[10px] font-bold text-emerald-400">
          ACTIVE
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <p className="text-slate-500 text-xs font-medium mb-1">Available Balance</p>
          <h2 className="text-3xl font-black text-white tracking-tighter">
            {formatNaira(balanceKobo)}
          </h2>
        </div>
        
        <button 
          onClick={() => alert("Korapay Checkout Coming Next!")}
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Top Up
        </button>
      </div>
    </div>
  );
}