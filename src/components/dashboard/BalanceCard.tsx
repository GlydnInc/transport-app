import { formatNaira, cn } from "@/lib/utils";

interface BalanceCardProps {
  balanceKobo: number;
  className?: string;
}

export default function BalanceCard({ balanceKobo, className }: BalanceCardProps) {
  return (
    <div className={cn(
      "bg-black text-white p-6 rounded-2xl shadow-xl border border-zinc-800",
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-zinc-400 text-[10px] uppercase tracking-widest font-bold">
            Available Balance
          </p>
          <h2 className="text-3xl font-black mt-1 tracking-tight">
            {formatNaira(balanceKobo)}
          </h2>
        </div>
        <div className="bg-zinc-800 px-3 py-1 rounded-full text-[10px] font-bold border border-zinc-700 text-zinc-300">
          GLYDN WALLET
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button className="flex-1 bg-white text-black py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform">
          Top Up
        </button>
        <button className="flex-1 bg-zinc-800 text-white py-3 rounded-xl font-bold text-sm border border-zinc-700 active:scale-95 transition-transform">
          History
        </button>
      </div>
    </div>
  );
}