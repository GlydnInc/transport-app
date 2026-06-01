// src/app/(dashboard)/bookings/page.tsx
import { requireUser } from '@/lib/auth/requireUser';
import BookingsList from './_components/BookingsList';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function BookingsPage() {
  // Option 1's best practice: Cleanly leverage the return value of requireUser
  const user = await requireUser('/bookings');

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100">
      {/* Sticky header from Option 2 with enhanced title hierarchy inspired by Option 1 */}
      <header className="sticky top-0 z-30 bg-[#090D16]/90 backdrop-blur border-b border-neutral-800 px-4 py-3 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="font-mono text-xs uppercase tracking-widest text-slate-300 font-bold">
            My Reservations
          </h1>
        </div>
        <Link
          href="/bookings/new"
          className="flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded transition-colors"
        >
          <Plus className="h-3 w-3" />
          New Booking
        </Link>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* BookingsList fetches from /api/bookings using the secure passengerId */}
        <BookingsList passengerId={user.id} />
      </div>
    </main>
  );
}