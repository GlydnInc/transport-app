// src/app/(dashboard)/dashboard/wallet/success/page.tsx
// Post-KoraPay redirect landing page.
// Fixed: removed 'PAID' status check (not in canonical enum).
// Canonical statuses: PENDING | ESCROW | SETTLED | REFUNDED | FAILED
// Option-B design system. No amber. No banned backgrounds.

import { redirect }     from 'next/navigation';
import { requireUser }  from '@/lib/auth/requireUser';
import { createClient } from '@/lib/supabase/server';
import Link             from 'next/link';
import { CheckCircle, XCircle, Clock, ShieldCheck } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type TransactionStatus = 'PENDING' | 'ESCROW' | 'SETTLED' | 'REFUNDED' | 'FAILED';

interface TransactionRow {
  id:          string;
  amount_kobo: number;
  status:      TransactionStatus;
  reference:   string | null;
  created_at:  string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatKobo(k: number): string {
  return (k / 100).toLocaleString('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  });
}

function DetailRow({
  label, value, highlight, mono,
}: {
  label: string; value: string; highlight?: boolean; mono?: boolean;
}) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-400">{label}</span>
      <span className={
        highlight ? 'font-bold text-emerald-400'
        : mono    ? 'font-mono text-slate-300 text-xs'
        : 'text-slate-200'
      }>
        {value}
      </span>
    </div>
  );
}

// ─── Status config ────────────────────────────────────────────────────────────

function getStatusConfig(status: TransactionStatus | undefined) {
  if (status === 'SETTLED') return {
    label: 'Payment Successful',
    icon:  <CheckCircle className="h-8 w-8 text-emerald-400" />,
    ring:  'bg-emerald-500/20',
    desc:  'Your wallet has been credited successfully.',
  };
  if (status === 'FAILED') return {
    label: 'Payment Failed',
    icon:  <XCircle className="h-8 w-8 text-red-400" />,
    ring:  'bg-red-500/20',
    desc:  'This payment could not be processed. No funds were deducted.',
  };
  // PENDING / ESCROW / REFUNDED / undefined → processing state
  return {
    label: 'Payment Processing',
    icon:  <Clock className="h-8 w-8 text-sky-400" />,
    ring:  'bg-sky-500/20',
    desc:  'Your payment is being verified. Your wallet will be credited shortly.',
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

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
    .select('id, amount_kobo, status, reference, created_at')
    .eq('user_id', user.id)
    .eq('reference', reference)
    .single() as { data: TransactionRow | null };

  // Fetch current wallet balance (canonical table — balance_kobo)
  const { data: walletRow } = await (supabase as any)
    .from('wallets')
    .select('balance_kobo')
    .eq('user_id', user.id)
    .single();

  const balanceKobo = (walletRow?.balance_kobo as number | null) ?? 0;

  const statusConfig = getStatusConfig(tx?.status);
  const isPending    = !tx || tx.status === 'PENDING' || tx.status === 'ESCROW';

  return (
    <main className="min-h-screen bg-[#0f172a] text-slate-100 px-4 py-12 max-w-md mx-auto">

      {/* Status icon */}
      <div className="flex flex-col items-center mb-8">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${statusConfig.ring}`}>
          {statusConfig.icon}
        </div>
        <h1 className="text-xl font-bold text-slate-100">{statusConfig.label}</h1>
        <p className="text-sm text-slate-400 text-center mt-1 max-w-xs">{statusConfig.desc}</p>
      </div>

      {/* Transaction details */}
      {tx && (
        <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-4 mb-4 space-y-3">
          <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Transaction Details</p>
          <DetailRow label="Amount"    value={formatKobo(tx.amount_kobo)} highlight />
          <DetailRow label="Reference" value={tx.reference ?? '—'}        mono      />
          <DetailRow label="Status"    value={tx.status}                             />
          <DetailRow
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
          <p className="text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-blue-400" /> Wallet Balance
          </p>
          <p className="text-xl font-bold text-emerald-400 mt-0.5">{formatKobo(balanceKobo)}</p>
        </div>
        {isPending && (
          <span className="text-xs text-sky-400 border border-sky-500/30 px-2 py-1 rounded-full bg-sky-500/10 font-mono">
            Pending credit
          </span>
        )}
      </div>

      {/* CTAs */}
      <div className="flex gap-3">
        <Link
          href="/dashboard/wallet"
          className="flex-1 text-center text-sm py-3 rounded-xl border border-slate-700 text-slate-300 hover:border-slate-500 transition-colors font-mono"
        >
          Wallet
        </Link>
        <Link
          href="/bookings"
          className="flex-1 text-center text-sm py-3 rounded-xl bg-sky-500 text-slate-900 font-bold hover:bg-sky-400 transition-colors font-mono"
        >
          My Reservations
        </Link>
      </div>
    </main>
  );
}