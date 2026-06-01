// src/app/rider/history/page.tsx
import { redirect }             from 'next/navigation';
import { createClient }          from '@/lib/supabase/server';
import { getTransactionHistory } from '@/lib/transactionLogic';
import BookingHistoryShell       from './_components/BookingHistoryShell';

export const dynamic = 'force-dynamic';

export default async function RiderHistoryPage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) redirect('/login');

  const userId = session.user.id;

  // Fetch bookings directly — no missing bookingService export needed
  const { data: bookingRows } = await (supabase as any)
    .from('bookings')
    .select('*')
    .eq('passenger_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  const transactionsResult = await getTransactionHistory(userId, 50, 0);

  return (
    <main className="min-h-screen bg-[#090D16] px-4 py-8 max-w-2xl mx-auto space-y-6">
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