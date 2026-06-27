"use client";
export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import RiderSOSButton from "@/components/safety/RiderSOSButton";

interface ActiveBookingContext {
  bookingId: string;
  cruiseId: string | null;
}

export default function SafetyPage() {
  const supabase = createClient();

  const [cruiserId, setCruiserId] = useState<string | null>(null);
  const [activeBooking, setActiveBooking] = useState<ActiveBookingContext | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadContext() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setCruiserId(user.id);

      const { data: booking } = await supabase
        .from('bookings' as any)
        .select('id')
        .eq('cruiser_id', user.id)
        .in('status', ['CONFIRMED', 'IN_PROGRESS'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (booking) {
        setActiveBooking({ bookingId: booking.id, cruiseId: booking.id });
      }

      setLoading(false);
    }
    loadContext();
  }, [supabase]);

  return (
    <div className="space-y-6 bg-[#0f172a] min-h-screen p-4 sm:p-6">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">
          GLYDN Security Network
        </p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">SAFETY OPERATIONS</h1>
      </div>

      {loading && (
        <div className="text-slate-500 text-sm font-mono">Loading safety controls…</div>
      )}

      {!loading && !cruiserId && (
        <div className="text-red-400 text-sm font-mono">
          Unable to verify identity. Please sign in again.
        </div>
      )}

      {!loading && cruiserId && (
        <RiderSOSButton
          cruiserId={cruiserId}
          bookingId={activeBooking?.bookingId}
          cruiseId={activeBooking?.cruiseId ?? undefined}
        />
      )}
    </div>
  );
}