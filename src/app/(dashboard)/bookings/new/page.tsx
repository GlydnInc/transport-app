import { requireUser } from '@/lib/auth/requireUser';
import { createClient } from '@/lib/supabase/server';
import type { RouteRecord } from '@/lib/booking-engine';
import RouteSearchShell from './_components/RouteSearchShell';

export default async function NewBookingPage() {
  const user = await requireUser('/bookings/new');
  const supabase = await createClient();

  const { data: routes } = await supabase
    .from('routes')
    .select('*')
    .eq('active', true)
    .order('departure_time', { ascending: true });

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Book a Trip</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Select your route, class, and luggage preference.
        </p>
      </div>
      <RouteSearchShell
        routes={(routes ?? []) as RouteRecord[]}
        userId={user.id}
      />
    </main>
  );
}
