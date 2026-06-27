// src/app/rider/history/page.tsx
import { redirect }             from 'next/navigation';
import { createClient }          from '@/lib/supabase/server';
import { getTransactionHistory } from '@/lib/transactionLogic';
import BookingHistoryShell       from './_components/BookingHistoryShell';

export const dynamic = 'force-dynamic';

export default async function RiderHistoryPage() {
  const supabase = await createClient();

  // FIX: was getSession() — trusts local cookie without re-validating against auth server.
  // getUser() re-validates with Supabase on every call; minor latency tradeoff, correct security posture.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.id) redirect('/login');

  const userId = user.id;

  const { data: bookingRows } = await (supabase as any)
    .from('bookings')
    .select('*')
    .eq('cruiser_id', userId) // FIX: was passenger_id (does not exist on bookings)
    .order('created_at', { ascending: false })
    .limit(50);

  const transactionsResult = await getTransactionHistory(userId, 50, 0);

  return (
    <main className="min-h-screen bg-[#0f172a] px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-mono text-xl font-bold uppercase tracking-widest text-slate-100">
          Journey History
        </h1>
        <p className="font-mono text-[11px] text-slate-400 mt-1">
          All past and upcoming reservations.
        </p>
      </div>
      <BookingHistoryShell
        bookings={bookingRows ?? []}
        transactions={transactionsResult.entries ?? []}
        userId={userId}
      />
    </main>
  );
}