"use client";

import { useState, useEffect } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { estimateFare } from "@/lib/pricingEngine";
import {
  Wallet, ArrowUpRight, ArrowDownLeft, Receipt, ChevronRight, Plus
} from "lucide-react";

// Mock recent rides for layout context
const RECENT_RIDES = [
  { id: "R-20010", date: "26 May 2026", from: "VI", to: "Lekki Phase 1", routeClass: "business", basePence: 350000 },
  { id: "R-19988", date: "24 May 2026", from: "Ikeja", to: "Airport", routeClass: "economy", basePence: 550000 },
];

export default function WalletPage() {
  const [balance, setBalance] = useState<number>(14250.0);
  const [activeReceipt, setActiveReceipt] = useState<string | null>(null);
  const [config, setConfig] = useState<any>(null);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function loadConfig() {
      const { data } = await supabase.from('pricing_configurations').select('*').single();
      setConfig(data || { admin_baseline_pence: 1000000 }); // Fallback
    }
    loadConfig();
  }, [supabase]);

  const fmt = (v: number) => `₦${(v / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6 bg-[#090d16] min-h-screen p-4 sm:p-6">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">
          GLYDN Capital Ledger
        </p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">DIGITAL WALLET</h1>
      </div>

      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-slate-400 select-none pointer-events-none">
          <Wallet size={120} />
        </div>
        <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">Available Balance</p>
        <h2 className="text-3xl font-bold font-mono text-slate-100 tracking-tight mb-6">
          {fmt(balance * 100)} {/* Display wrapper expects pence */}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-[#020617] text-xs font-bold uppercase tracking-wider rounded-xl transition">
            <Plus size={14} strokeWidth={2.5} /> Fund Wallet
          </button>
        </div>
      </div>

      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 space-y-4">
        <p className="text-slate-400 text-xs uppercase tracking-widest mb-2 font-mono flex items-center gap-1.5">
          <Receipt size={14} /> Transaction History
        </p>
        <div className="space-y-2">
          {RECENT_RIDES.map((ride) => {
            const fareData = estimateFare({
              baseRouteFarePence: ride.basePence,
              bookedSeats: 1,
              totalSeats: 4,
              departureAt: new Date(),
              adminBaseline: config?.admin_baseline_pence || 1000000
            } as any);
            const isOpen = activeReceipt === ride.id;
            const absoluteFare = typeof fareData === "number" ? fareData : (fareData as any)?.farePence || ride.basePence;

            return (
              <div key={ride.id} className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-900/20">
                <button
                  onClick={() => setActiveReceipt(isOpen ? null : ride.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/40 transition outline-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700/60 text-slate-400">
                      <ArrowUpRight size={15} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{ride.from} → {ride.to}</p>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">{ride.date} · {ride.routeClass}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-sm font-semibold text-slate-300">{fmt(absoluteFare)}</span>
                    <ChevronRight size={14} className={`text-slate-500 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-800/60 bg-slate-900/40 font-mono text-xs text-slate-400">
                    <p className="text-[10px] leading-relaxed text-slate-500">
                      {typeof fareData === "object" && (fareData as any)?.breakdown ? (fareData as any).breakdown : `Base route fare processing verified at ${fmt(absoluteFare)}.`}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}