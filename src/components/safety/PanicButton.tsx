'use client';
import React, { useTransition } from 'react';
import { ShieldAlert } from 'lucide-react';
import { broadcastSOS } from '@/hooks/useTelemetry';

interface PanicButtonProps {
  tripId: string;
  passengerId: string;
  passengerName: string;
  operatorId: string;
}

export default function PanicButton({ tripId, passengerId, passengerName, operatorId }: PanicButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handlePanic = () => {
    if (!confirm('CONFIRM IMMEDIATE CRISIS ESCALATION: This will dispatch emergency dispatch, transmit telemetry, and alert your configured emergency contacts.')) return;
    
    startTransition(async () => {
      try {
        await broadcastSOS({
          tripId,
          passengerId,
          passengerName,
          operatorId,
          audioTrackingActive: true,
          videoTrackingActive: false
        });
        alert('SOS Broadcast successfully routed to emergency infrastructure.');
      } catch (err: any) {
        alert(`SOS Escalation Interrupted: ${err.message}`);
      }
    });
  };

  return (
    <button
      onClick={handlePanic}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs uppercase tracking-widest py-4 px-6 rounded-lg border border-red-500 transition-all active:scale-[0.98] disabled:opacity-50"
    >
      <ShieldAlert className="h-5 w-5 animate-pulse" />
      {isPending ? 'Escalating Crisis Node...' : 'Trigger Immediate SOS'}
    </button>
  );
}