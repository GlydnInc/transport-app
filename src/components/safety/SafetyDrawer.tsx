'use client';
import React, { useState } from 'react';
import PanicButton        from './PanicButton';
import EscortToggle       from './EscortToggle';
import EmergencyContacts  from './EmergencyContacts';
import TelemetryBadge     from './TelemetryBadge';

// SafetyDrawer owns the passengerId context and seeds EmergencyContacts with required props
export default function SafetyDrawer({ passengerId }: { passengerId: string }) {
  const [contacts, setContacts] = useState<any[]>([]);

  return (
    <div className="flex flex-col gap-4 bg-black p-4 border-t border-slate-900">
      <TelemetryBadge />
      <PanicButton />
      <EscortToggle />
      <EmergencyContacts
        passengerId={passengerId}
        initialContacts={contacts}
        onUpsertSlot={(updated) => setContacts((prev) => {
          const idx = prev.findIndex((c) => c.slot === updated.slot);
          if (idx === -1) return [...prev, updated];
          const next = [...prev];
          next[idx] = updated;
          return next;
        })}
      />
    </div>
  );
}