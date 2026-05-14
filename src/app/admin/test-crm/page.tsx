'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-client';

export const dynamic = 'force-dynamic';

export default function TestCRM() {
  const [logs, setLogs] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    // 1. Fetch existing bookings
    const fetchInitial = async () => {
      const { data } = await supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(5);
      if (data) setLogs(data);
    };
    fetchInitial();

    // 2. Listen for NEW bookings in real-time
    const channel = supabase
      .channel('crm-monitor')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, (payload) => {
        setLogs(prev => [payload.new, ...prev]);
        alert("🚨 NEW RIDE REQUESTED ON GLYDN!");
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="p-10 bg-black min-h-screen text-white font-mono">
      <h1 className="text-3xl font-black text-blue-500 mb-8 tracking-tighter italic">SYSTEM MONITOR: LIVE</h1>
      <div className="space-y-4">
        {logs.length === 0 && <p className="text-slate-500">Waiting for system activity...</p>}
        {logs.map((log) => (
          <div key={log.id} className="border border-slate-800 p-4 rounded bg-slate-900 animate-in fade-in">
            <div className="flex justify-between">
              <span className="text-green-400">[NEW_REQUEST]</span>
              <span className="text-slate-500">{new Date(log.created_at).toLocaleTimeString()}</span>
            </div>
            <p className="mt-2 text-sm text-slate-300">ID: {log.id}</p>
            <p className="text-sm text-slate-300">USER: {log.user_id}</p>
            <p className="text-blue-400 font-bold">FARE: ₦{log.total_fare?.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}