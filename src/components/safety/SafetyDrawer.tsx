'use client';
import React from 'react';
import PanicButton from './PanicButton';
import EscortToggle from './EscortToggle';
import EmergencyContacts from './EmergencyContacts';
import TelemetryBadge from './TelemetryBadge';

export default function SafetyDrawer() {
  return (
    <div className="flex flex-col gap-4 bg-black p-4 border-t border-slate-900">
      <TelemetryBadge />
      <PanicButton />
      <EscortToggle />
      <EmergencyContacts />
    </div>
  );
}
