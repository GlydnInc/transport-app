// src/app/(dashboard)/bookings/new/page.tsx
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { processBooking } from '@/app/actions/processBooking';
import { AlertTriangle, Zap, Clock, MapPin, Navigation } from 'lucide-react';

interface FormState {
  origin_address: string;
  origin_lat: string;
  origin_lng: string;
  destination_address: string;
  destination_lat: string;
  destination_lng: string;
  category: 'CHARTER' | 'SHARE';
  is_priority: boolean;
  scheduled_at: string;       // ISO datetime-local value
  negotiated_fare: string;    // naira string, shown only when PRIORITY
}

const INITIAL: FormState = {
  origin_address: '',
  origin_lat: '',
  origin_lng: '',
  destination_address: '',
  destination_lat: '',
  destination_lng: '',
  category: 'SHARE',
  is_priority: false,
  scheduled_at: '',
  negotiated_fare: '',
};

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  'bg-[#0d1220] border border-neutral-800 rounded text-slate-100 text-sm px-3 py-2.5 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50 transition-colors';

export default function NewBookingPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof FormState, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
    setError(null);

    // Basic client-side validation
    if (!form.origin_address || !form.destination_address) {
      setError('Origin and destination addresses are required.');
      return;
    }
    const oLat = parseFloat(form.origin_lat);
    const oLng = parseFloat(form.origin_lng);
    const dLat = parseFloat(form.destination_lat);
    const dLng = parseFloat(form.destination_lng);
    if ([oLat, oLng, dLat, dLng].some(isNaN)) {
      setError('All coordinate fields must be valid numbers.');
      return;
    }
    if (form.is_priority && !form.negotiated_fare) {
      setError('A negotiated fare is required for PRIORITY bookings.');
      return;
    }

    const fareKobo = form.is_priority
      ? Math.round(parseFloat(form.negotiated_fare) * 100)
      : undefined;

    startTransition(async () => {
      try {
        const result = await processBooking({
          origin_address: form.origin_address,
          origin_lat: oLat,
          origin_lng: oLng,
          destination_address: form.destination_address,
          destination_lat: dLat,
          destination_lng: dLng,
          category: form.category,
          is_priority: form.is_priority,
          scheduled_at: form.scheduled_at || undefined,
          negotiated_fare_kobo: fareKobo,
        });

        if (result?.error) {
          setError(result.error);
        } else {
          router.push('/bookings');
        }
      } catch (e: any) {
        setError(e.message ?? 'Booking submission failed.');
      }
    });
  };

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100">
      {/* Sticky header */}
      <header className="sticky top-0 z-30 bg-[#090D16]/90 backdrop-blur border-b border-neutral-800 px-4 py-3 flex items-center gap-3">
        <Navigation className="h-4 w-4 text-amber-500" />
        <span className="font-mono text-xs uppercase tracking-widest text-slate-300">
          New Booking
        </span>
      </header>

      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">

        {/* PRIORITY toggle */}
        <div
          className={`flex items-center justify-between p-4 rounded-lg border transition-colors cursor-pointer select-none ${
            form.is_priority
              ? 'bg-amber-500/10 border-amber-500/40'
              : 'bg-[#0d1220] border-neutral-800'
          }`}
          onClick={() => set('is_priority', !form.is_priority)}
        >
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-slate-200 flex items-center gap-2">
              <Zap className={`h-3.5 w-3.5 ${form.is_priority ? 'text-amber-400' : 'text-neutral-500'}`} />
              Priority Booking
            </p>
            <p className="font-mono text-[10px] text-slate-500 mt-0.5">
              Guaranteed seat assignment · Negotiated fare · 25% escrow reserve
            </p>
          </div>
          {/* Toggle pill */}
          <div
            className={`w-10 h-5 rounded-full transition-colors relative ${
              form.is_priority ? 'bg-amber-500' : 'bg-neutral-700'
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#090D16] transition-transform ${
                form.is_priority ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </div>
        </div>

        {/* Service class */}
        <Field label="Service Class" id="category">
          <div className="grid grid-cols-2 gap-2">
            {(['SHARE', 'CHARTER'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set('category', c)}
                className={`py-2 rounded border font-mono text-xs uppercase tracking-wider transition-colors ${
                  form.category === c
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                    : 'bg-[#0d1220] border-neutral-800 text-slate-400 hover:border-neutral-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Field>

        {/* Origin */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-amber-500" /> Origin
          </p>
          <Field label="Origin Address" id="origin_address">
            <input
              id="origin_address"
              className={inputCls}
              placeholder="e.g. Ikeja Under Bridge, Lagos"
              value={form.origin_address}
              onChange={(e) => set('origin_address', e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitude" id="origin_lat">
              <input
                id="origin_lat"
                className={inputCls}
                placeholder="6.5244"
                value={form.origin_lat}
                onChange={(e) => set('origin_lat', e.target.value)}
                inputMode="decimal"
              />
            </Field>
            <Field label="Longitude" id="origin_lng">
              <input
                id="origin_lng"
                className={inputCls}
                placeholder="3.3792"
                value={form.origin_lng}
                onChange={(e) => set('origin_lng', e.target.value)}
                inputMode="decimal"
              />
            </Field>
          </div>
        </div>

        {/* Destination */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <Navigation className="h-3 w-3 text-amber-500" /> Destination
          </p>
          <Field label="Destination Address" id="destination_address">
            <input
              id="destination_address"
              className={inputCls}
              placeholder="e.g. Lekki Phase 1, Lagos"
              value={form.destination_address}
              onChange={(e) => set('destination_address', e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitude" id="destination_lat">
              <input
                id="destination_lat"
                className={inputCls}
                placeholder="6.4698"
                value={form.destination_lat}
                onChange={(e) => set('destination_lat', e.target.value)}
                inputMode="decimal"
              />
            </Field>
            <Field label="Longitude" id="destination_lng">
              <input
                id="destination_lng"
                className={inputCls}
                placeholder="3.5852"
                value={form.destination_lng}
                onChange={(e) => set('destination_lng', e.target.value)}
                inputMode="decimal"
              />
            </Field>
          </div>
        </div>

        {/* Scheduled departure */}
        <Field label="Scheduled Departure (optional)" id="scheduled_at">
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500 pointer-events-none" />
            <input
              id="scheduled_at"
              type="datetime-local"
              className={`${inputCls} pl-9`}
              value={form.scheduled_at}
              onChange={(e) => set('scheduled_at', e.target.value)}
            />
          </div>
        </Field>

        {/* Negotiated fare — only when PRIORITY */}
        {form.is_priority && (
          <Field label="Negotiated Fare (₦)" id="negotiated_fare">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 font-mono text-sm pointer-events-none">
                ₦
              </span>
              <input
                id="negotiated_fare"
                className={`${inputCls} pl-7 border-amber-500/30`}
                placeholder="0.00"
                value={form.negotiated_fare}
                onChange={(e) => set('negotiated_fare', e.target.value)}
                inputMode="decimal"
              />
            </div>
            <p className="font-mono text-[10px] text-amber-500/70 mt-1">
              25% installment escrow auto-applied at booking confirmation.
            </p>
          </Field>
        )}

        {/* Error banner */}
        {error && (
          <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded px-3 py-2.5">
            <AlertTriangle className="h-3.5 w-3.5 text-red-400 mt-0.5 shrink-0" />
            <p className="font-mono text-[11px] text-red-400">{error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/40 disabled:cursor-not-allowed text-[#090D16] font-mono font-bold text-xs uppercase tracking-widest py-3.5 rounded transition-colors"
        >
          {isPending ? 'Submitting Reservation…' : 'Confirm Booking'}
        </button>
      </div>
    </main>
  );
}