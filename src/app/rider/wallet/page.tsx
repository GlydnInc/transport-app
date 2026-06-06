// src/app/rider/wallet/page.tsx
import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import KoraPayFunding from '@/components/wallet/KoraPayFunding';
import WalletFundingWrapper from '@/components/wallet/WalletFundingWrapper';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react';

// ─── LOCAL TRANSACTION TYPE ───────────────────────────────────────────────────
// Matches the transactions table as written by processBooking.ts.
// Columns confirmed: id, user_id, amount_kobo, type, status, reference,
// created_at. `note` is optional metadata.

type TransactionType =
  | 'TOP_UP'
  | 'BOOKING_PAYMENT'
  | 'BOOKING_REFUND'
  | 'BOOKING_RELEASE'
  | 'LOYALTY_CREDIT'
  | 'DEBIT'
  | 'CREDIT';

type TransactionStatus =
  | 'PENDING'
  | 'ESCROW'
  | 'SETTLED'
  | 'REFUNDED'
  | 'FAILED';

interface TransactionRow {
  id:         string;
  created_at: string;
  type:       TransactionType;
  status:     TransactionStatus;
  amount_kobo: number;
  reference:  string;
  note?:      string | null;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function formatKobo(kobo: number): string {
  return (kobo / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

// ─── TX TYPE BADGE ────────────────────────────────────────────────────────────

function TxTypeBadge({ type }: { type: TransactionType }): JSX.Element {
  const CREDIT_TYPES: TransactionType[] = [
    'TOP_UP', 'BOOKING_REFUND', 'LOYALTY_CREDIT', 'BOOKING_RELEASE', 'CREDIT',
  ];
  const isCredit = CREDIT_TYPES.includes(type);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${
        isCredit
          ? 'border-green-600/40 bg-green-900/20 text-green-400'
          : 'border-red-600/40   bg-red-900/20   text-red-400'
      }`}
    >
      {isCredit
        ? <ArrowDownLeft className="h-2.5 w-2.5" />
        : <ArrowUpRight  className="h-2.5 w-2.5" />
      }
      {type.replace(/_/g, ' ')}
    </span>
  );
}

// ─── TX STATUS ICON ───────────────────────────────────────────────────────────

function TxStatusIcon({ status }: { status: TransactionStatus }): JSX.Element {
  const map: Record<TransactionStatus, React.ReactNode> = {
    PENDING:  <Clock         className="h-3.5 w-3.5 text-yellow-400" />,
    ESCROW:   <ShieldCheck   className="h-3.5 w-3.5 text-blue-400"   />,
    SETTLED:  <CheckCircle   className="h-3.5 w-3.5 text-green-400"  />,
    REFUNDED: <ArrowDownLeft className="h-3.5 w-3.5 text-indigo-400" />,
    FAILED:   <XCircle       className="h-3.5 w-3.5 text-red-400"    />,
  };
  return <>{map[status] ?? <AlertTriangle className="h-3.5 w-3.5 text-neutral-400" />}</>;
}

// ─── TRANSACTION ROW ──────────────────────────────────────────────────────────

function TransactionRow({ tx }: { tx: TransactionRow }): JSX.Element {
  const CREDIT_TYPES: TransactionType[] = [
    'TOP_UP', 'BOOKING_REFUND', 'LOYALTY_CREDIT', 'BOOKING_RELEASE', 'CREDIT',
  ];
  const isCredit = CREDIT_TYPES.includes(tx.type);
  const date = new Date(tx.created_at).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="flex items-center justify-between border-b border-neutral-800/60 py-3 last:border-0">
      <div className="flex items-center gap-3">
        <TxStatusIcon status={tx.status} />
        <div>
          <TxTypeBadge type={tx.type} />
          <p className="mt-0.5 font-mono text-[10px] text-neutral-500">{date}</p>
          {tx.note && (
            <p className="font-mono text-[10px] text-neutral-600 max-w-[180px] truncate">
              {tx.note}
            </p>
          )}
        </div>
      </div>
      <span className={`font-mono text-sm font-black ${isCredit ? 'text-green-400' : 'text-red-400'}`}>
        {isCredit ? '+' : '−'}₦{formatKobo(tx.amount_kobo)}
      </span>
    </div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default async function RiderWalletPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Fetch wallet balance
  const { data: walletRow } = await (supabase as any)
    .from('wallets')
    .select('balance_kobo, escrow_kobo, currency_code')
    .eq('user_id', user.id)
    .single();

  const balanceKobo = (walletRow?.balance_kobo as number | null) ?? 0;
  const escrowKobo  = (walletRow?.escrow_kobo  as number | null) ?? 0;
  const currency    = (walletRow?.currency_code as string | null) ?? 'NGN';

  // Fetch last 20 transactions
  const { data: txRows } = await (supabase as any)
    .from('transactions')
    .select('id, created_at, type, status, amount_kobo, reference, note')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  const transactions = (txRows ?? []) as TransactionRow[];

  return (
    <main className="min-h-screen bg-[#050810] px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-8">

        {/* Page Header */}
        <div className="border-b border-neutral-800 pb-4">
          <h1 className="font-mono text-xl font-black uppercase tracking-widest text-slate-100">
            Wallet
          </h1>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Manage your GLYDN balance and transaction history.
          </p>
        </div>

        {/* Balance Overview */}
        <div className="rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
          <div className="mb-4 flex items-center gap-2 border-b border-neutral-800 pb-3">
            <Wallet className="h-4 w-4 text-amber-500" />
            <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
              Account Balance
            </h2>
            <span className="ml-auto rounded border border-neutral-700 bg-neutral-800/40 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-slate-400">
              {currency}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded border border-green-600/20 bg-green-900/10 p-4 text-center">
              <p className="font-mono text-[10px] uppercase tracking-widest text-green-500/70">
                Available
              </p>
              <p className="mt-1 font-mono text-2xl font-black text-green-400">
                ₦{formatKobo(balanceKobo)}
              </p>
            </div>
            <div className="rounded border border-yellow-600/20 bg-yellow-900/10 p-4 text-center">
              <p className="font-mono text-[10px] uppercase tracking-widest text-yellow-500/70">
                In Escrow
              </p>
              <p className="mt-1 font-mono text-2xl font-black text-yellow-400">
                ₦{formatKobo(escrowKobo)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5 rounded border border-neutral-800 bg-neutral-900/40 px-3 py-2">
            <ShieldCheck className="h-3 w-3 text-blue-400" />
            <p className="font-mono text-[10px] text-neutral-500">
              Escrow funds are held securely and released upon trip completion.
            </p>
          </div>
        </div>

        {/* Funding Widget */}
        <WalletFundingWrapper userId={user.id} />

        {/* Transaction History */}
        <section>
          <h2 className="mb-4 font-mono text-sm font-bold uppercase tracking-widest text-slate-300">
            Transaction History
          </h2>

          {transactions.length === 0 ? (
            <div className="rounded-xl border border-neutral-800 bg-[#090d16] p-8 text-center">
              <Wallet className="mx-auto mb-3 h-8 w-8 text-neutral-700" />
              <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                No transactions yet
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-800 bg-[#090d16] px-5 py-1 shadow-lg">
              {transactions.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}