'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-client';

export const dynamic = 'force-dynamic';

export default function AdminWarRoom() {
  const [activeRides, setActiveRides] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    // 1. Load current active rides
    const loadRides = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (data) setActiveRides(data);
    };
    loadRides();

    // 2. Real-time subscription for CRM Oversight
    const channel = supabase
      .channel('admin-global-monitor')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setActiveRides(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setActiveRides(prev => prev.map(r => r.id === payload.new.id ? payload.new : r));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">WAR ROOM</h1>
          <p className="text-blue-500 font-bold text-xs uppercase tracking-widest">Global Fleet Oversight</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-mono font-bold text-green-500">{activeRides.length}</p>
          <p className="text-[10px] text-slate-500 uppercase">Live Connections</p>
        </div>
      </div>

      <div className="grid gap-4">
        {activeRides.map((ride) => (
          <div key={ride.id} className="bg-slate-800 border border-slate-700 p-5 rounded-2xl flex justify-between items-center animate-in slide-in-from-right-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${ride.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></span>
                <span className="font-mono text-xs text-slate-400">{ride.id.slice(0, 8)}...</span>
              </div>
              <p className="font-bold text-lg">₦{ride.total_fare?.toLocaleString()}</p>
              <p className="text-[10px] text-slate-500 uppercase font-black">{ride.trip_class || 'Standard'}</p>
            </div>
            
            <div className="text-right space-y-2">
              <div className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-1 rounded">
                MARSHAL: UNASSIGNED
              </div>
              <button className="text-[10px] bg-white text-black font-bold px-3 py-2 rounded-lg hover:bg-slate-200 transition-all">
                INTERVENE
              </button>
            </div>
          </div>
        ))}
        {activeRides.length === 0 && (
          <div className="border-2 border-dashed border-slate-800 rounded-3xl p-20 text-center text-slate-600">
            No active ride signals detected.
          </div>
        )}
      </div>
    </div>
  );
}