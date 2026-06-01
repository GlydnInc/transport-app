// src/app/(dashboard)/dashboard/wallet/success/page.tsx
import { redirect }     from 'next/navigation';
import { requireUser }  from '@/lib/auth/requireUser';
import { createClient } from '@/lib/supabase/server';
import Link             from 'next/link';

interface TransactionRow {
  id:          string;
  amount_kobo: number;
  status:      string;
  reference:   string | null;
  created_at:  string;
  booking_id:  string | null;
}

function koboToNaira(k: number): string {
  return (k / 100).toLocaleString('en-NG', {
    style:    'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  });
}

export default async function WalletSuccessPage({
  searchParams,
}: {
  searchParams: { reference?: string };
}) {
  const user      = await requireUser();
  const supabase  = await createClient();
  const reference = searchParams.reference ?? null;

  if (!reference) redirect('/dashboard/wallet');

  // Fetch the matching transaction
  const { data: tx } = await (supabase as any)
    .from('transactions')
    .select('id, amount_kobo, status, reference, created_at, booking_id')
    .eq('user_id', user.id)
    .eq('reference', reference)
    .single() as { data: TransactionRow | null };

  // Fetch updated wallet balance
  const { data: profile } = await supabase
    .from('profiles')
    .select('wallet_balance, display_name')
    .eq('id', user.id)
    .single();

  const walletBalanceKobo = (profile?.wallet_balance ?? 0) * 100; // stored in naira

  const isPending  = !tx || tx.status === 'PENDING';
  const isPaid     = tx?.status === 'PAID';
  const isFailed   = tx?.status === 'FAILED';

  const statusConfig = {
    label: isPaid    ? 'Payment Successful'
         : isFailed  ? 'Payment Failed'
         : 'Payment Processing',
    icon:  isPaid    ? '✓'
         : isFailed  ? '✕'
         : '⏳',
    ring:  isPaid    ? 'bg-emerald-500/20 text-emerald-400'
         : isFailed  ? 'bg-rose-500/20 text-rose-400'
         : 'bg-amber-500/20 text-amber-400',
    desc:  isPaid    ? 'Your wallet has been credited successfully.'
         : isFailed  ? 'This payment could not be processed. No funds were deducted.'
         : 'Your payment is being verified. Your wallet will be credited shortly.',
  };

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100 px-4 py-12 max-w-md mx-auto">

      {/* Status icon */}
      <div className="flex flex-col items-center mb-8">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4 ${statusConfig.ring}`}>
          {statusConfig.icon}
        </div>
        <h1 className="text-xl font-bold text-slate-100">{statusConfig.label}</h1>
        <p className="text-sm text-slate-400 text-center mt-1 max-w-xs">{statusConfig.desc}</p>
      </div>

      {/* Transaction summary */}
      {tx && (
        <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-4 mb-4 space-y-3">
          <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Transaction Details</p>
          <Row label="Amount"    value={koboToNaira(tx.amount_kobo)} highlight />
          <Row label="Reference" value={tx.reference ?? '—'} mono />
          <Row label="Status"    value={tx.status} />
          <Row
            label="Date"
            value={new Date(tx.created_at).toLocaleString('en-NG', {
              day: 'numeric', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          />
        </div>
      )}

      {/* Wallet balance */}
      <div className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-4 mb-6 flex justify-between items-center">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest">Wallet Balance</p>
          <p className="text-xl font-bold text-amber-400 mt-0.5">{koboToNaira(walletBalanceKobo)}</p>
        </div>
        {isPending && (
          <span className="text-xs text-amber-400 border border-amber-500/30 px-2 py-1 rounded-full bg-amber-500/10">
            Pending credit
          </span>
        )}
      </div>

      {/* CTAs */}
      <div className="flex gap-3">
        <Link
          href="/dashboard/wallet"
          className="flex-1 text-center text-sm py-3 rounded-xl border border-slate-700 text-slate-300 hover:border-slate-500 transition-colors"
        >
          Wallet
        </Link>
        <Link
          href="/bookings"
          className="flex-1 text-center text-sm py-3 rounded-xl bg-amber-500 text-[#090D16] font-semibold hover:bg-amber-400 transition-colors"
        >
          My Bookings
        </Link>
      </div>
    </main>
  );
}

// ─── Sub-component ────────────────────────────────────────────────────────────

function Row({
  label, value, highlight, mono,
}: { label: string; value: string; highlight?: boolean; mono?: boolean }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-400">{label}</span>
      <span className={
        highlight ? 'font-bold text-amber-400'
        : mono    ? 'font-mono text-slate-300 text-xs'
        : 'text-slate-200'
      }>
        {value}
      </span>
    </div>
  );
}