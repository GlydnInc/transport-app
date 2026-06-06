'use client';
// src/components/safety/SafetyDrawer.tsx
import React, { useState } from 'react';
import PanicButton       from './PanicButton';
import EscortToggle      from './EscortToggle';
import EmergencyContacts from './EmergencyContacts';
import TelemetryBadge    from './TelemetryBadge';

interface SafetyDrawerProps {
  passengerId:    string;
  passengerName:  string;
  tripId:         string;
  operatorId:     string;
  escortEnabled?: boolean; // pre-fetched preference; defaults false
}

export default function SafetyDrawer({
  passengerId,
  passengerName,
  tripId,
  operatorId,
  escortEnabled = false,
}: SafetyDrawerProps) {
  const [contacts, setContacts] = useState<any[]>([]);

  return (
    <div className="flex flex-col gap-4 bg-[#090D16] p-4 border-t border-slate-800">
      <TelemetryBadge />
      <PanicButton
        tripId={tripId}
        passengerId={passengerId}
        passengerName={passengerName}
        operatorId={operatorId}
      />
      <EscortToggle
        userId={passengerId}
        initialEnabled={escortEnabled}
      />
      <EmergencyContacts
        passengerId={passengerId}
        initialContacts={contacts}
        onUpsertSlot={(updated) =>
          setContacts((prev) => {
            const idx = prev.findIndex((c) => c.slot === updated.slot);
            if (idx === -1) return [...prev, updated];
            const next = [...prev];
            next[idx] = updated;
            return next;
          })
        }
      />
    </div>
  );
}