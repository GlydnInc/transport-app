'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-clients';

interface MapProps {
  bookingId: string;
  initialLat: number;
  initialLng: number;
}

export function ActiveTripMap({ bookingId, initialLat, initialLng }: MapProps) {
  const [driverPos, setDriverPos] = useState({ lat: initialLat, lng: initialLng });
  const supabase = createClient();

  useEffect(() => {
    // Listen for driver coordinate updates in real-time
    const channel = supabase
      .channel(`booking-${bookingId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'bookings', filter: `id=eq.${bookingId}` },
        (payload) => {
          if (payload.new.driver_lat && payload.new.driver_lng) {
            setDriverPos({ lat: payload.new.driver_lat, lng: payload.new.driver_lng });
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [bookingId]);

  return (
    <div className="w-full h-64 bg-slate-200 rounded-xl relative overflow-hidden flex items-center justify-center border-2 border-slate-300">
      <div className="text-center">
        <div className="animate-pulse bg-blue-500 w-4 h-4 rounded-full mx-auto mb-2"></div>
        <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Live Driver Tracking</p>
        <p className="text-[10px] text-slate-400">Lat: {driverPos.lat.toFixed(4)} | Lng: {driverPos.lng.toFixed(4)}</p>
      </div>
      {/* Note: Real Google Maps/Mapbox integration happens here later */}
    </div>
  );
}