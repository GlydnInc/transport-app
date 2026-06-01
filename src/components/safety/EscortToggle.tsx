'use client';
import React, { useState, useTransition } from 'react';
import { Shield, ShieldOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface EscortToggleProps {
  userId: string;
  initialEnabled: boolean;
}

export default function EscortToggle({ userId, initialEnabled }: EscortToggleProps) {
  const [isEnabled, setIsEnabled] = useState(initialEnabled);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    const nextState = !isEnabled;
    startTransition(async () => {
      const supabase = await createClient() as any;
      try {
        const { error } = await supabase
          .from('escort_preferences')
          .update({ enabled: nextState, updated_at: new Date().toISOString() })
          .eq('user_id', userId);
          
        if (error) throw error;
        setIsEnabled(nextState);
      } catch (err) {
        console.error('Failed to commit escort configuration preference state:', err);
        alert('Preference pipeline synchronization drop. Check network topology.');
      }
    });
  };

  return (
    <div className="flex items-center justify-between p-4 rounded-lg bg-[#0f172a]/60 border border-neutral-800">
      <div>
        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
          Continuous Escort Telemetry
        </h3>
        <p className="font-mono text-[10px] text-slate-400 mt-1">
          Automated audio tracking logic active during active trip gates
        </p>
      </div>
      <button
        onClick={handleToggle}
        disabled={isPending}
        className={`p-2 rounded-md border transition-all ${
          isEnabled 
            ? 'bg-amber-500/10 border-amber-500/40 text-amber-500' 
            : 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-neutral-400'
        }`}
      >
        {isEnabled ? <Shield className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
      </button>
    </div>
  );
}