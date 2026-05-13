'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-client';

export const dynamic = 'force-dynamic';

export default function ActivitiesMonitor() {
  const [activeRides, setActiveRides] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const loadRides = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (data) setActiveRides(data);
    };
    loadRides();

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
  }, [supabase]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8 space-y-8">
      {/* Header Section */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Activities</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Real-time system intelligence</p>
        </div>
        <div className="bg-white border border-slate-200 px-6 py-3 rounded-2xl shadow-sm text-right">
          <p className="text-2xl font-bold text-blue-600">{activeRides.length}</p>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Live Requests</p>
        </div>
      </div>

      {/* Activities Grid */}
      <div className="grid gap-4">
        {activeRides.map((ride) => (
          <div key={ride.id} className="bg-white border border-slate-100 p-6 rounded-2xl flex justify-between items-center shadow-sm hover:shadow-md transition-all group">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${ride.status === 'completed' ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></span>
                <span className="font-medium text-sm text-slate-400">Ref: {ride.id.slice(0, 8)}</span>
              </div>
              <p className="font-extrabold text-2xl text-slate-800">₦{ride.total_fare?.toLocaleString()}</p>
              <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-[10px] rounded-full font-bold uppercase">
                {ride.trip_class || 'Standard'}
              </span>
            </div>
            
            <div className="text-right space-y-3">
              <div className="text-[10px] font-bold text-slate-400 uppercase">
                Status: <span className="text-blue-600">Awaiting Assignment</span>
              </div>
              <button className="bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-slate-200">
                View Details
              </button>
            </div>
          </div>
        ))}

        {activeRides.length === 0 && (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-24 text-center">
             <p className="text-slate-400 font-medium italic">Scanning for ride activities...</p>
          </div>
        )}
      </div>
    </div>
  );
}