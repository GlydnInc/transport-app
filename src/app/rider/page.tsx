// src/app/rider/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

interface WalletSummary {
  balance_kobo: number;
  loyalty_tier: string;
}

interface RecentCruise {
  id: string;
  created_at: string;
  status: string;
  total_fare_pence: number; // pre-migration column name
  pickup_address: string | null;
  dropoff_address: string | null;
}

export default function RiderDashboardPage() {
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [recentCruises, setRecentCruises] = useState<RecentCruise[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: profile } = await (supabase as any)
        .from("profiles")
        .select("full_name, display_name, balance_kobo, loyalty_tier")
        .eq("id", user.id)
        .single();

      if (profile) {
        setUserName(profile.full_name || profile.display_name || "");
        setWallet({ balance_kobo: profile.balance_kobo ?? 0, loyalty_tier: profile.loyalty_tier ?? "standard" });
      }

      const { data: cruises } = await (supabase as any)
        .from("bookings")
        .select("id, created_at, status, total_fare_pence, pickup_address, dropoff_address")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);

      setRecentCruises(cruises ?? []);
      setLoading(false);
    }

    load();
  }, []);

  const formatKobo = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      confirmed: "bg-emerald-950 text-emerald-400 border-emerald-900",
      pending: "bg-amber-950 text-amber-400 border-amber-900",
      cancelled: "bg-red-950 text-red-400 border-red-900",
      completed: "bg-slate-800 text-slate-400 border-slate-700",
    };
    return map[status] ?? "bg-slate-800 text-slate-400 border-slate-700";
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-300 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Greeting */}
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">Rider Dashboard</p>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">
            {userName ? `Welcome, ${userName.split(" ")[0]}` : "Dashboard"}
          </h1>
        </div>

        {/* Wallet + CTA row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 flex flex-col justify-between gap-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Wallet Balance</p>
              {loading ? (
                <p className="text-2xl font-black text-slate-600 animate-pulse">₦—</p>
              ) : (
                <p className="text-2xl font-black text-amber-500">{wallet ? formatKobo(wallet.balance_kobo) : "₦0.00"}</p>
              )}
              {wallet && (
                <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase tracking-wider">
                  Tier: <span className="text-amber-500">{wallet.loyalty_tier}</span>
                </p>
              )}
            </div>
            <Link href="/rider/wallet" className="block w-full text-center rounded-lg border border-slate-700 py-2 text-xs font-bold uppercase tracking-widest text-slate-300 hover:border-amber-500 hover:text-amber-500 transition-colors">
              Manage Wallet
            </Link>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 flex flex-col justify-between gap-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-amber-500/70 mb-1">Ready to move?</p>
              <p className="text-sm font-bold text-slate-200">Reserve your next Cruise instantly.</p>
            </div>
            <Link href="/rider/booking" className="block w-full text-center rounded-lg bg-amber-500 py-3 text-xs font-black uppercase tracking-widest text-[#090d16] hover:bg-amber-400 transition-colors">
              Reserve a Cruise
            </Link>
          </div>
        </div>

        {/* Recent cruises */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Recent Cruises</h2>
            <Link href="/rider/history" className="text-[10px] font-mono uppercase tracking-widest text-amber-500 hover:text-amber-400 transition-colors">View All →</Link>
          </div>

          {loading ? (
            <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 text-center">
              <p className="text-xs text-slate-500 font-mono animate-pulse">Loading cruise history…</p>
            </div>
          ) : recentCruises.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center space-y-3">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">No cruises yet</p>
              <Link href="/rider/booking" className="inline-block text-[10px] font-mono uppercase tracking-widest text-amber-500 hover:text-amber-400 transition-colors">
                Book your first Cruise →
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#0f172a] divide-y divide-slate-800 overflow-hidden">
              {recentCruises.map((cruise) => (
                <div key={cruise.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-800/30 transition-colors">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-bold text-slate-200 truncate">{cruise.pickup_address ?? "—"} → {cruise.dropoff_address ?? "—"}</p>
                    <p className="text-[10px] font-mono text-slate-500">{new Date(cruise.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border ${statusBadge(cruise.status)}`}>{cruise.status}</span>
                    <span className="text-xs font-mono font-bold text-slate-300 tabular-nums">{formatKobo(cruise.total_fare_pence)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "History", href: "/rider/history" },
            { label: "Safety", href: "/rider/safety" },
            { label: "Profile", href: "/rider/profile" },
            { label: "Wallet", href: "/rider/wallet" },
          ].map((item) => (
            <Link key={item.href} href={item.href}
              className="rounded-lg border border-slate-800 bg-[#0f172a] p-4 text-center text-[10px] font-mono uppercase tracking-widest text-slate-400 hover:border-amber-500/40 hover:text-amber-500 transition-colors">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}