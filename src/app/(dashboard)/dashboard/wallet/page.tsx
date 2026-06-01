// src/app/(dashboard)/dashboard/wallet/page.tsx
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import WalletFundingClient from './_components/WalletFundingClient';
import { Wallet, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function WalletPage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) redirect('/login');

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('wallet_balance, bonus_balance, email, display_name')
    .eq('id', session.user.id)
    .single();

  const walletKobo: number = profile?.wallet_balance ?? 0;
  const bonusKobo: number  = profile?.bonus_balance ?? 0;
  const hasDeficit = walletKobo < 0;
  const deficitKobo = hasDeficit ? Math.abs(walletKobo) : 0;

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100">
      <header className="sticky top-0 z-30 bg-[#090D16]/90 backdrop-blur border-b border-neutral-800 px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard" className="text-neutral-500 hover:text-slate-300 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <Wallet className="h-4 w-4 text-amber-500" />
        <span className="font-mono text-xs uppercase tracking-widest text-slate-300">
          Escrow Wallet
        </span>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8">
        <WalletFundingClient
          userId={session.user.id}
          userEmail={profile?.email ?? session.user.email ?? ''}
          displayName={profile?.display_name ?? 'Passenger'}
          walletKobo={walletKobo}
          bonusKobo={bonusKobo}
          deficitKobo={deficitKobo}
        />
      </div>
    </main>
  );
}