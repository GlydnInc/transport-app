'use client';

import { useState } from 'react';
import type { BookingRecord } from '@/lib/booking-engine';
import BookingCard from './BookingCard';

export default function BookingsList({
  bookings,
  userId,
}: {
  bookings: BookingRecord[];
  userId: string;
}) {
  const [list, setList] = useState<BookingRecord[]>(bookings);

  function handleCancelled(bookingId: string) {
    setList((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, booking_status: 'CANCELLED' as const }
          : b
      )
    );
  }

  if (list.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-4xl">🚌</p>
        <p className="text-sm text-muted-foreground">
          No bookings yet. Book your first trip!
        </p>
        
        <a
          href="/bookings/new"
          className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Book a Trip
        </a>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {list.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          userId={userId}
          onCancelled={handleCancelled}
        />
      ))}
    </ul>
  );
}
