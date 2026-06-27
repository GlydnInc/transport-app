// src/app/(dashboard)/bookings/page.tsx
import { redirect }  from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import BookingsList  from '@/components/booking/BookingsList';
import { Plus }      from 'lucide-react';
import Link          from 'next/link';

export const dynamic = 'force-dynamic';

export default async function BookingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.id) redirect('/login');

  return (
    <main className="min-h-screen bg-[#0f172a] text-slate-100">
      <header className="sticky top-0 z-30 bg-[#0f172a]/90 backdrop-blur border-b border-[#334155] px-4 py-3 flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-widest text-slate-300">
          My Reservations
        </span>
        <Link
          href="/bookings/new"
          className="flex items-center gap-1.5 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-400 font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded transition-colors"
        >
          <Plus className="h-3 w-3" />
          New Reservation
        </Link>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <BookingsList cruiserId={user.id} />
      </div>
    </main>
  );
}