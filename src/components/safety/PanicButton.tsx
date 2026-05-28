'use client';
import React, { useState, useEffect } from 'react';
import { getPanicEngine } from '@/lib/safety/panic-engine';

export default function PanicButton() {
  const [status, setStatus] = useState<'inactive' | 'countdown' | 'active' | 'resolved'>('inactive');
  const engine = getPanicEngine();

  useEffect(() => {
    setStatus(engine.getStatus());
  }, []);

  const handlePress = () => {
    if (status === 'inactive') {
      engine.triggerPanicCountdown();
      setStatus('countdown');
    }
  };

  const handleCancel = () => {
    engine.cancelPanicCountdown();
    setStatus('inactive');
  };

  return (
    <div className="w-full p-4 border border-red-900/30 bg-zinc-950">
      <h3 className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-4">Emergency Protocol</h3>
      
      {status === 'inactive' && (
        <button onMouseDown={handlePress} className="w-full py-4 bg-red-950/40 border border-red-900 text-red-400 font-bold tracking-widest uppercase hover:bg-red-900/60 transition-colors">
          Initiate SOS
        </button>
      )}

      {status === 'countdown' && (
        <div className="text-center">
          <p className="text-red-400 font-mono text-sm animate-pulse mb-4">ACTIVATING IN 5 SECONDS...</p>
          <button onClick={handleCancel} className="w-full py-3 bg-slate-800 text-slate-200 font-bold uppercase tracking-wider">
            Abort Protocol
          </button>
        </div>
      )}

      {status === 'active' && (
        <div className="text-center p-4 bg-red-900/20 border border-red-500">
          <p className="text-red-500 font-bold tracking-widest uppercase mb-2">SOS ACTIVE</p>
          <p className="text-xs text-slate-400 mb-4">Live telemetry and audio broadcasting to emergency contacts.</p>
        </div>
      )}
    </div>
  );
}
