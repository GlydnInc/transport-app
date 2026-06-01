// src/app/(dashboard)/dashboard/page.tsx
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import {
  Wallet,
  AlertTriangle,
  Navigation,
  ClipboardList,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function koboToNaira(kobo: number): string {
  return (kobo / 100).toLocaleString('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  });
}

interface QuickLinkProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  sublabel: string;
}

function QuickLink({ href, icon, label, sublabel }: QuickLinkProps) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between p-4 bg-[#0d1220] border border-neutral-800 rounded-lg hover:border-neutral-700 transition-colors group"
    >
      <div className="flex items-center gap-3">
        <div className="text-amber-500">{icon}</div>
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
            {label}
          </p>
          <p className="font-mono text-[10px] text-slate-500">{sublabel}</p>
        </div>
      </div>
      <ArrowRight className="h-3.5 w-3.5 text-neutral-600 group-hover:text-amber-500 transition-colors" />
    </Link>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user?.id) redirect('/login');

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('display_name, wallet_balance, bonus_balance, role, deficit_kobo')
    .eq('id', session.user.id)
    .single();

  // Fetch latest PENDING/active booking deficit if any exist
  const { data: deficitTx } = await (supabase as any)
    .from('transactions')
    .select('amount_kobo, type, status')
    .eq('user_id', session.user.id)
    .eq('type', 'DEBIT')
    .eq('status', 'PENDING')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Derive deficit from wallet (negative balance means user owes) using Option 1's explicit schema evaluation fallback
  const walletKobo: number = profile?.wallet_balance ?? 0;
  const bonusKobo: number = profile?.bonus_balance ?? 0;
  const deficitKobo = profile?.deficit_kobo ?? (walletKobo < 0 ? Math.abs(walletKobo) : (deficitTx?.amount_kobo ?? 0));
  const hasDeficit = deficitKobo > 0;

  const displayName = profile?.display_name ?? 'Traveller';

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100">
      {/* Sticky header */}
      <header className="sticky top-0 z-30 bg-[#090D16]/90 backdrop-blur border-b border-neutral-800 px-4 py-3 flex items-center gap-3">
        <TrendingUp className="h-4 w-4 text-amber-500" />
        <span className="font-mono text-xs uppercase tracking-widest text-slate-300">
          Command Centre
        </span>
      </header>

      <div className="max-w-xl mx-auto px-4 py-8 space-y-5">

        {/* Greeting */}
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Welcome back
          </p>
          <h1 className="text-xl font-bold text-slate-100 mt-1 uppercase tracking-tight">{displayName}</h1>
        </div>

        {/* Deficit banner — shown only when wallet is negative */}
        {hasDeficit && (
          <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
            <AlertTriangle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-red-400">
                Account Deficit Detected
              </p>
              <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                Outstanding balance of{' '}
                <span className="text-red-400 font-bold">{koboToNaira(deficitKobo)}</span>{' '}
                must be cleared before new reservations can be confirmed.
              </p>
              <Link
                href="/dashboard/wallet"
                className="inline-flex items-center gap-1 mt-2 font-mono text-[10px] uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors"
              >
                Fund Wallet <ArrowRight className="h-2.5 w-2.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Wallet balance card */}
        <div className="rounded-xl border border-neutral-800 bg-gradient-to-br from-[#0d1220] to-[#0a0f1a] overflow-hidden">
          <div className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                  <Wallet className="h-3 w-3" /> Escrow Wallet
                </p>
                <p
                  className={`text-3xl font-bold mt-2 tabular-nums ${
                    hasDeficit ? 'text-red-400' : 'text-slate-100'
                  }`}
                >
                  {hasDeficit ? '-' : ''}{koboToNaira(Math.abs(walletKobo))}
                </p>
              </div>
              {hasDeficit && (
                <span className="bg-red-500/20 border border-red-500/30 text-red-400 font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded">
                  Deficit
                </span>
              )}
            </div>

            {/* Bonus balance row */}
            {bonusKobo > 0 && (
              <div className="mt-3 flex items-center gap-2 pt-3 border-t border-neutral-800/60">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  Bonus Credits
                </span>
                <span className="font-mono text-xs text-amber-400 font-bold">
                  {koboToNaira(bonusKobo)}
                </span>
              </div>
            )}
          </div>

          {/* Card footer actions */}
          <div className="grid grid-cols-2 border-t border-neutral-800/60 divide-x divide-neutral-800/60">
            <Link
              href="/dashboard/wallet"
              className="py-3 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400 hover:text-amber-400 hover:bg-amber-500/5 transition-colors"
            >
              Fund Wallet
            </Link>
            <Link
              href="/bookings"
              className="py-3 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400 hover:text-amber-400 hover:bg-amber-500/5 transition-colors"
            >
              View Bookings
            </Link>
          </div>
        </div>

        {/* Quick links */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Quick Access
          </p>
          <QuickLink
            href="/bookings/new"
            icon={<Navigation className="h-4 w-4" />}
            label="New Reservation"
            sublabel="Schedule a departure · PRIORITY or STANDARD"
          />
          <QuickLink
            href="/bookings"
            icon={<ClipboardList className="h-4 w-4" />}
            label="Booking History"
            sublabel="View all reservations and status"
          />
        </div>
      </div>
    </main>
  );
}