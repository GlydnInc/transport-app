import { requireUser } from '@/lib/auth/requireUser';
import { getProfile } from '@/lib/auth/getProfile';
import { getUserBookings } from '@/lib/booking-engine';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [{ profile }, { bookings }] = await Promise.all([
    getProfile(user.id),
    getUserBookings(user.id),
  ]);

  const confirmed = bookings?.filter((b) => b.booking_status === 'CONFIRMED') ?? [];
  const pending   = bookings?.filter((b) => b.booking_status === 'PENDING') ?? [];
  const totalSpent = bookings
    ?.filter((b) => b.payment_status === 'PAID')
    .reduce((sum, b) => sum + b.fare_kobo, 0) ?? 0;

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Here&apos;s a summary of your Glydn account.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Confirmed', value: confirmed.length.toString() },
          { label: 'Pending',   value: pending.length.toString() },
          { label: 'Total Spent', value: formatNaira(totalSpent) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-md border border-border bg-card px-4 py-4 space-y-1 text-center"
          >
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-lg font-bold truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Recent bookings */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Recent Trips</p>
          <a
            href="/bookings"
            className="text-xs text-primary font-medium hover:underline"
          >
            View all
          </a>
        </div>

        {(bookings ?? []).length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <p className="text-3xl">🚌</p>
            <p className="text-sm text-muted-foreground">No trips yet.</p>
            <a
              href="/bookings/new"
              className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Book your first trip
            </a>
          </div>
        ) : (
          <ul className="space-y-2">
            {(bookings ?? []).slice(0, 5).map((b) => (
              <li key={b.id}>
                <a
                  href={`/bookings/${b.id}/confirmation`}
                  className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3 hover:border-primary hover:bg-accent transition-colors"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">
                      #{b.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {b.seat_class} · {b.passenger_count} pax ·{' '}
                      {new Date(b.created_at).toLocaleDateString('en-NG')}
                    </p>
                  </div>
                  <div className="text-right space-y-0.5">
                    <p className="text-sm font-bold">{formatNaira(b.fare_kobo)}</p>
                    <p className="text-xs text-muted-foreground">{b.booking_status}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* CTA */}
      <a
        href="/bookings/new"
        className="block w-full text-center rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        + Book a New Trip
      </a>
    </main>
  );
}
