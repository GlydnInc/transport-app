import { requireUser } from '@/lib/auth/requireUser';
import { createClient } from '@/lib/supabase/server';
import type { BookingRecord } from '@/lib/booking-engine';
import { redirect } from 'next/navigation';
import ConfirmationCard from './_components/ConfirmationCard';

export default async function ConfirmationPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (error || !data) redirect('/bookings');

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-lg mx-auto">
      <ConfirmationCard booking={data as BookingRecord} />
    </main>
  );
}
