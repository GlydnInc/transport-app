// src/app/(dashboard)/bookings/[id]/confirmation/CalendarButton.tsx
'use client';

import { CalendarPlus } from 'lucide-react';

interface CalendarButtonProps {
  title:       string;
  description: string;
  startISO:    string;  // ISO datetime string
  durationMin?: number; // defaults to 60
  location?:   string;
}

function buildGoogleCalUrl(p: CalendarButtonProps): string {
  const start = new Date(p.startISO);
  const end   = new Date(start.getTime() + (p.durationMin ?? 60) * 60000);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const params = new URLSearchParams({
    action:  'TEMPLATE',
    text:    p.title,
    details: p.description,
    dates:   `${fmt(start)}/${fmt(end)}`,
    ...(p.location ? { location: p.location } : {}),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function CalendarButton(props: CalendarButtonProps) {
  const url = buildGoogleCalUrl(props);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-[#0d1220] hover:bg-[#111827] border border-neutral-800 hover:border-neutral-700 text-slate-300 hover:text-amber-400 font-mono text-[10px] uppercase tracking-widest px-4 py-2.5 rounded transition-colors"
    >
      <CalendarPlus className="h-3.5 w-3.5" />
      Add to Calendar
    </a>
  );
}

export default CalendarButton;