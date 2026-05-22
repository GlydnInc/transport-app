import { requireUser } from '@/lib/auth/requireUser';
import { getUserBookings } from '@/lib/booking-engine';
import BookingsList from './_components/BookingsList';

export default async function BookingsPage() {
  const user = await requireUser('/bookings');
  const { bookings, error } = await getUserBookings(user.id);

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            View and manage your trips.
          </p>
        </div>
        
        <a
          href="/bookings/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          + New Trip
        </a>
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <BookingsList bookings={bookings ?? []} userId={user.id} />
    </main>
  );
}
