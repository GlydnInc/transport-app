'use client';
// src/components/booking/BookingOptionsForm.tsx
// Step 19 / U1 — Boarding Point/Destination autocomplete + advance-window-aware date picker
// Date slots that fall within booking_window_closes_at are disabled.

import { useState, useCallback, useRef, useEffect } from 'react';

interface GlydnLocation {
  id: string;
  name: string;
  short_name: string | null;
  location_type: string;
  state_code: string | null;
  lga_name: string | null;
}

interface BookingOptionsFormProps {
  onSearch: (params: {
    origin_id: string;
    destination_id: string;
    origin_label: string;
    destination_label: string;
    departure_date: string; // ISO date string yyyy-mm-dd
  }) => void;
  minAdvanceMinutes?: number; // default 30 per pre-booking-gate
  isLoading?: boolean;
}

export default function BookingOptionsForm({
  onSearch,
  minAdvanceMinutes = 30,
  isLoading = false,
}: BookingOptionsFormProps) {
  const [originQuery, setOriginQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState('');
  const [originResults, setOriginResults] = useState<GlydnLocation[]>([]);
  const [destinationResults, setDestinationResults] = useState<GlydnLocation[]>([]);
  const [selectedOrigin, setSelectedOrigin] = useState<GlydnLocation | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<GlydnLocation | null>(null);
  const [departureDate, setDepartureDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const originDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const destinationDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Earliest selectable date: now + minAdvanceMinutes
  const minDatetime = (): string => {
    const d = new Date(Date.now() + minAdvanceMinutes * 60 * 1000);
    return d.toISOString().slice(0, 16); // yyyy-mm-ddTHH:MM
  };

  const searchLocations = useCallback(
    async (q: string): Promise<GlydnLocation[]> => {
      if (q.trim().length < 2) return [];
      const res = await fetch(
        `/api/locations/search?q=${encodeURIComponent(q.trim())}`
      );
      if (!res.ok) return [];
      const data = await res.json();
      return data.results ?? [];
    },
    []
  );

  // Origin autocomplete
  useEffect(() => {
    if (selectedOrigin) return;
    if (originDebounce.current) clearTimeout(originDebounce.current);
    originDebounce.current = setTimeout(async () => {
      const results = await searchLocations(originQuery);
      setOriginResults(results);
    }, 280);
    return () => {
      if (originDebounce.current) clearTimeout(originDebounce.current);
    };
  }, [originQuery, selectedOrigin, searchLocations]);

  // Destination autocomplete
  useEffect(() => {
    if (selectedDestination) return;
    if (destinationDebounce.current) clearTimeout(destinationDebounce.current);
    destinationDebounce.current = setTimeout(async () => {
      const results = await searchLocations(destinationQuery);
      setDestinationResults(results);
    }, 280);
    return () => {
      if (destinationDebounce.current) clearTimeout(destinationDebounce.current);
    };
  }, [destinationQuery, selectedDestination, searchLocations]);

  function handleSelectOrigin(loc: GlydnLocation) {
    setSelectedOrigin(loc);
    setOriginQuery(loc.name);
    setOriginResults([]);
  }

  function handleSelectDestination(loc: GlydnLocation) {
    setSelectedDestination(loc);
    setDestinationQuery(loc.name);
    setDestinationResults([]);
  }

  function handleSubmit() {
    setError(null);
    if (!selectedOrigin) {
      setError('Select a Boarding Point.');
      return;
    }
    if (!selectedDestination) {
      setError('Select a Destination.');
      return;
    }
    if (selectedOrigin.id === selectedDestination.id) {
      setError('Boarding Point and Destination cannot be the same.');
      return;
    }
    if (!departureDate) {
      setError('Select a departure date and time.');
      return;
    }
    const selectedMs = new Date(departureDate).getTime();
    const minMs = Date.now() + minAdvanceMinutes * 60 * 1000;
    if (selectedMs < minMs) {
      setError(
        `Departure must be at least ${minAdvanceMinutes} minutes from now.`
      );
      return;
    }
    onSearch({
      origin_id: selectedOrigin.id,
      destination_id: selectedDestination.id,
      origin_label: selectedOrigin.name,
      destination_label: selectedDestination.name,
      departure_date: departureDate,
    });
  }

  function locationLabel(loc: GlydnLocation): string {
    const parts = [loc.name];
    if (loc.lga_name) parts.push(loc.lga_name);
    if (loc.state_code) parts.push(loc.state_code);
    return parts.join(', ');
  }

  return (
    <div className="w-full max-w-lg space-y-5">
      {/* Boarding Point */}
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Boarding Point
        </label>
        <input
          type="text"
          value={originQuery}
          onChange={(e) => {
            setOriginQuery(e.target.value);
            if (selectedOrigin) setSelectedOrigin(null);
          }}
          placeholder="Search motor park, city…"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          autoComplete="off"
        />
        {originResults.length > 0 && !selectedOrigin && (
          <ul className="absolute z-20 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg max-h-56 overflow-y-auto">
            {originResults.map((loc) => (
              <li
                key={loc.id}
                onClick={() => handleSelectOrigin(loc)}
                className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-50"
              >
                <span className="font-medium">{loc.name}</span>
                {(loc.lga_name || loc.state_code) && (
                  <span className="ml-1 text-gray-400 text-xs">
                    {[loc.lga_name, loc.state_code].filter(Boolean).join(', ')}
                  </span>
                )}
                <span className="ml-2 text-xs text-gray-300">
                  {loc.location_type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Destination */}
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Destination
        </label>
        <input
          type="text"
          value={destinationQuery}
          onChange={(e) => {
            setDestinationQuery(e.target.value);
            if (selectedDestination) setSelectedDestination(null);
          }}
          placeholder="Search destination…"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          autoComplete="off"
        />
        {destinationResults.length > 0 && !selectedDestination && (
          <ul className="absolute z-20 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg max-h-56 overflow-y-auto">
            {destinationResults.map((loc) => (
              <li
                key={loc.id}
                onClick={() => handleSelectDestination(loc)}
                className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-50"
              >
                <span className="font-medium">{loc.name}</span>
                {(loc.lga_name || loc.state_code) && (
                  <span className="ml-1 text-gray-400 text-xs">
                    {[loc.lga_name, loc.state_code].filter(Boolean).join(', ')}
                  </span>
                )}
                <span className="ml-2 text-xs text-gray-300">
                  {loc.location_type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Departure datetime — advance-window-aware */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Departure Date & Time
        </label>
        <input
          type="datetime-local"
          value={departureDate}
          min={minDatetime()}
          onChange={(e) => setDepartureDate(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
        />
        <p className="mt-1 text-xs text-gray-400">
          WAT (GMT+1) — minimum {minAdvanceMinutes} minutes from now
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <button
        onClick={handleSubmit}
        disabled={isLoading}
        className="w-full rounded-md bg-black py-2.5 text-sm font-semibold text-white disabled:opacity-50 hover:bg-gray-900 transition-colors"
      >
        {isLoading ? 'Searching…' : 'Find Cruises'}
      </button>
    </div>
  );
}