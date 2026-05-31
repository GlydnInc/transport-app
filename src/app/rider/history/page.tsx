// src/app/rider/history/page.tsx

import { requireUser } from '@/lib/auth/requireUser';
import { listUserBookings } from '@/lib/bookingService';
import { getTransactionHistory } from '@/lib/transactionLogic';
import BookingHistoryShell from './_components/BookingHistoryShell';

export default async function RiderHistoryPage() {
  const user = await requireUser('/rider/history');

  const [bookingsResult, transactionsResult] = await Promise.all([
    listUserBookings(user.id),
    getTransactionHistory(user.id, 50, 0),
  ]);

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-slate-200">
          Trip History
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All your past and upcoming journeys.
        </p>
      </div>
      <BookingHistoryShell
        bookings={(bookingsResult as any)?.bookings ?? bookingsResult ?? []}
        transactions={transactionsResult.entries ?? []}
        userId={user.id}
      />
    </main>
  );
}