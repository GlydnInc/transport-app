'use client';
import React, { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export default function EscortToggle() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function loadPrefs() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('escort_preferences').select('enabled').eq('user_id', user.id).single();
      if (data) setEnabled(data.enabled);
      setLoading(false);
    }
    loadPrefs();
  }, [supabase]);

  const toggleEscort = async () => {
    const newState = !enabled;
    setEnabled(newState);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('escort_preferences').upsert({ user_id: user.id, enabled: newState, updated_at: new Date().toISOString() });
      await fetch('/api/safety/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permission_type: 'escort_feature', action: newState ? 'granted' : 'revoked', device_platform: 'web', user_agent: navigator.userAgent })
      });
    }
  };

  if (loading) return null;

  return (
    <div className="flex items-center justify-between p-4 border border-slate-800 bg-zinc-950">
      <div>
        <h4 className="font-mono text-sm font-bold text-slate-200 uppercase tracking-wide">Escort Module</h4>
        <p className="text-[10px] text-slate-400 mt-1">Background encrypted vehicle blackbox.</p>
      </div>
      <button onClick={toggleEscort} className={`px-4 py-2 text-xs font-bold tracking-widest uppercase border transition-colors ${enabled ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800' : 'bg-slate-900 text-slate-400 border-slate-700'}`}>
        {enabled ? 'Active' : 'Standby'}
      </button>
    </div>
  );
}
