'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  calculateFare,
  initializeWallet,
  updateWalletBalance,
  type FareBreakdown,
  type TripType,
  type LuggageTier,
} from '@/lib/fintech-engine';
import { getKYCStatus, type KYCStatus } from '@/lib/kyc';

export const dynamic = 'force-dynamic';

// ---------------------------------------------------------------------------
interface BookingFormState {
  tripType: TripType;
  pickupStreet: string;
  pickupBlock: string;
  destination: string;
  luggageTier: LuggageTier;
  passengerCount: number;
}

interface BookingMetadata {
  bookingId: string;
  userId: string;
  tripType: TripType;
  pickup: { block: string; street: string };
  destination: string;
  luggageTier: LuggageTier;
  passengerCount: number;
  fareBreakdown: FareBreakdown;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: string;
  transactionRef: string;
}

declare global {
  interface Window {
    Korapay: {
      initialize: (config: KorapayConfig) => void;
    };
  }
}

interface KorapayConfig {
  key: string;
  reference: string;
  amount: number;
  currency: string;
  customer: { name: string; email: string };
  notification_url?: string;
  onSuccess: (data: { reference: string; status: string }) => void;
  onError: (error: unknown) => void;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const KORAPAY_PUBLIC_KEY = process.env.NEXT_PUBLIC_KORAPAY_PUBLIC_KEY ?? '';

const TRIP_TYPE_OPTIONS: { value: TripType; label: string; tag: string }[] = [
  { value: 'standard', label: 'Standard', tag: 'Flat route, no detours' },
  { value: 'curvy', label: 'Curvy Trip', tag: 'Scenic / winding roads' },
  { value: 'express', label: 'Express', tag: 'Highway priority lane' },
];

const LUGGAGE_OPTIONS: { value: LuggageTier; label: string }[] = [
  { value: 'none', label: 'No luggage' },
  { value: 'cabin', label: 'Cabin bag (≤ 7 kg)' },
  { value: 'checked', label: 'Checked bag (≤ 23 kg)' },
  { value: 'oversized', label: 'Oversized / cargo' },
];

const STREET_SUGGESTIONS = [
  'Admiralty Way, Lekki Phase 1',
  'Ahmadu Bello Way, Victoria Island',
  'Borno Way, Ebute Metta',
  'Broad Street, Lagos Island',
  'Eko Atlantic Boulevard',
  'Mobolaji Bank-Anthony Way, Ikeja',
  'Ozumba Mbadiwe Ave, VI',
  'Sanusi Fafunwa Street, VI',
  'Tiamiyu Savage Street, VI',
];

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------
function generateRef(): string {
  return `GLYDN-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

async function persistBooking(metadata: BookingMetadata): Promise<void> {
  await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(metadata),
  });
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
function KYCAlert() {
  const router = useRouter();
  return (
    <div className="kyc-alert" role="alert" aria-live="assertive">
      <span className="kyc-alert__icon">⚠</span>
      <p className="kyc-alert__text">
        Please upload ID / Verify KYC to book your ride.
      </p>
      <button
        className="kyc-alert__cta"
        onClick={() => router.push('/dashboard/kyc')}
      >
        Verify now →
      </button>
    </div>
  );
}

interface PriceSummaryModalProps {
  breakdown: FareBreakdown;
  onClose: () => void;
  onConfirmPay: () => void;
  isPaying: boolean;
}

function PriceSummaryModal({
  breakdown,
  onClose,
  onConfirmPay,
  isPaying,
}: PriceSummaryModalProps) {
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(n);

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal">
        <button className="modal__close" onClick={onClose} aria-label="Close modal">✕</button>
        <h2 id="modal-title" className="modal__title">Price Summary</h2>

        <ul className="fare-list">
          <li className="fare-list__row">
            <span>Base Fare</span>
            <span>{fmt(breakdown.baseFare)}</span>
          </li>
          <li className="fare-list__row">
            <span>Trip Type Premium</span>
            <span>{fmt(breakdown.tripTypePremium)}</span>
          </li>
          <li className="fare-list__row">
            <span>Luggage Fee</span>
            <span>{fmt(breakdown.luggageFee)}</span>
          </li>
          <li className="fare-list__row">
            <span>Per-passenger Fee</span>
            <span>{fmt(breakdown.passengerFee)}</span>
          </li>
          <li className="fare-list__row fare-list__row--total">
            <span>Total</span>
            <strong>{fmt(breakdown.total)}</strong>
          </li>
        </ul>

        <button
          className="btn btn--primary"
          onClick={onConfirmPay}
          disabled={isPaying}
          aria-busy={isPaying}
        >
          {isPaying ? 'Processing…' : `Pay ${fmt(breakdown.total)}`}
        </button>
      </div>

      <style>{`
        .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:9999;padding:1rem}
        .modal{background:#0f1117;border:1px solid #2a2d3a;border-radius:16px;padding:2rem;width:100%;max-width:420px;position:relative;color:#e8eaf2;font-family:'DM Sans',sans-serif}
        .modal__close{position:absolute;top:1rem;right:1rem;background:transparent;border:none;color:#9095a8;font-size:1.1rem;cursor:pointer;line-height:1;padding:.25rem .5rem;border-radius:6px;transition:color .15s}
        .modal__close:hover{color:#e8eaf2}
        .modal__title{margin:0 0 1.5rem;font-size:1.25rem;font-weight:700;letter-spacing:-.01em;color:#ffffff}
        .fare-list{list-style:none;margin:0 0 1.75rem;padding:0;display:flex;flex-direction:column;gap:.75rem}
        .fare-list__row{display:flex;justify-content:space-between;font-size:.9rem;color:#9095a8}
        .fare-list__row--total{padding-top:.75rem;border-top:1px solid #2a2d3a;color:#e8eaf2;font-size:1rem}
        .fare-list__row--total strong{color:#6affc4;font-size:1.1rem}
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------
export default function BookingPage() {
  const router = useRouter();
  const [kycStatus, setKycStatus] = useState<KYCStatus | null>(null);
  const [loadingKYC, setLoadingKYC] = useState(true);

  const [form, setForm] = useState<BookingFormState>({
    tripType: 'standard',
    pickupStreet: '',
    pickupBlock: '',
    destination: '',
    luggageTier: 'none',
    passengerCount: 1,
  });

  const [streetSuggestions, setStreetSuggestions] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [fareBreakdown, setFareBreakdown] = useState<FareBreakdown | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Fetch KYC status and verify window hook
  useEffect(() => {
    (async () => {
      try {
        const status = await getKYCStatus();
        setKycStatus(status);
      } finally {
        setLoadingKYC(false);
      }
    })();
  }, []);

  // Inject Korapay script once dynamically
  useEffect(() => {
    if (document.getElementById('korapay-script')) return;
    const loadKorapay = () => {
      return new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.id = 'korapay-script';
        script.src = 'windows.net';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Korapay SDK failed to load'));
        document.body.appendChild(script);
      });
    };

    loadKorapay().catch((err) => console.error(err));
  }, []);

  const handleStreetInput = useCallback((val: string) => {
    setForm((f) => ({ ...f, pickupStreet: val }));
    if (val.length < 2) {
      setStreetSuggestions([]);
      return;
    }
    const lower = val.toLowerCase();
    setStreetSuggestions(
      STREET_SUGGESTIONS.filter((s) => s.toLowerCase().includes(lower)).slice(0, 5)
    );
  }, []);

  const handleCalculateFare = useCallback(() => {
    if (!form.pickupStreet.trim() || !form.destination.trim()) {
      setPaymentError('Pickup street and destination are required.');
      return;
    }
    if (form.passengerCount < 1 || form.passengerCount > 14) {
      setPaymentError('Passenger count must be between 1 and 14.');
      return;
    }
    setPaymentError(null);
    const breakdown = calculateFare({
      tripType: form.tripType,
      luggageTier: form.luggageTier,
      passengerCount: form.passengerCount,
    });
    setFareBreakdown(breakdown);
    setShowModal(true);
  }, [form]);

  const handleKorapayCheckout = useCallback(async () => {
    if (!fareBreakdown) return;
    setIsPaying(true);
    setPaymentError(null);

    const ref = generateRef();
    const walletSnapshot = initializeWallet({
      userId: 'usr_demo',
      currency: 'NGN',
    });

    try {
      await new Promise<void>((resolve, reject) => {
        if (!window.Korapay) {
          reject(new Error('Payment gateway interface missing. Refresh and retry.'));
          return;
        }

        window.Korapay.initialize({
          key: KORAPAY_PUBLIC_KEY,
          reference: ref,
          amount: Math.round(fareBreakdown.total * 100),
          currency: 'NGN',
          customer: {
            name: 'Glydn Passenger',
            email: 'passenger@glydn.com',
          },
          notification_url: '/api/payments/korapay-webhook',
          onSuccess: async (data) => {
            try {
              updateWalletBalance(walletSnapshot, -fareBreakdown.total, {
                ref: data.reference,
                description: `Booking ${ref}`,
              });

              const metadata: BookingMetadata = {
                bookingId: ref,
                userId: 'usr_demo',
                tripType: form.tripType,
                pickup: { block: form.pickupBlock, street: form.pickupStreet },
                destination: form.destination,
                luggageTier: form.luggageTier,
                passengerCount: form.passengerCount,
                fareBreakdown,
                status: 'confirmed',
                createdAt: new Date().toISOString(),
                transactionRef: data.reference,
              };

              await persistBooking(metadata);
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          onError: (err) => reject(err),
          onClose: () => reject(new Error('Payment closed by user')),
        });
      });

      setShowModal(false);
      router.push(`/dashboard/booking/confirmation?ref=${ref}`);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'Payment failed. Please try again.'
      );
    } finally {
      setIsPaying(false);
    }
  }, [fareBreakdown, form, router]);

  if (loadingKYC) {
    return (
      <main className="booking-page">
        <p className="booking-page__loading" aria-live="polite">Verifying identity…</p>
      </main>
    );
  }

  if (!kycStatus?.verified) {
    return (
      <main className="booking-page">
        <KYCAlert />
      </main>
    );
  }

  return (
    <main className="booking-page">
      <h1 className="booking-page__title">Book a Ride</h1>

      {paymentError && (
        <div className="booking-page__error" role="alert" aria-live="assertive">
          {paymentError}
        </div>
      )}

      <fieldset className="form-section">
        <legend className="form-section__label">Trip Type</legend>
        <div className="trip-type-grid">
          {TRIP_TYPE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`trip-type-card${form.tripType === opt.value ? ' trip-type-card--active' : ''}`}
            >
              <input
                type="radio"
                name="tripType"
                value={opt.value}
                checked={form.tripType === opt.value}
                onChange={() => setForm((f) => ({ ...f, tripType: opt.value }))}
                className="sr-only"
              />
              <span className="trip-type-card__label">{opt.label}</span>
              <span className="trip-type-card__tag">{opt.tag}</span>
            </label>
          ))}
        </div>

        {form.tripType === 'curvy' && (
          <p className="form-section__note" role="note">
            🌀 Curvy Trip routes include winding or scenic roads. Journey time may be
            30–60 % longer than standard. Fare reflects road complexity premium.
          </p>
        )}
      </fieldset>

      <div className="form-section">
        <label className="form-section__label" htmlFor="pickupStreet">
          Pickup Street
        </label>
        <div className="autocomplete-wrapper">
          <input
            id="pickupStreet"
            type="text"
            className="form-input"
            placeholder="e.g. Admiralty Way, Lekki Phase 1"
            value={form.pickupStreet}
            onChange={(e) => handleStreetInput(e.target.value)}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls="street-suggestions"
            aria-expanded={streetSuggestions.length > 0}
          />
          {streetSuggestions.length > 0 && (
            <ul id="street-suggestions" className="autocomplete-list" role="listbox">
              {streetSuggestions.map((s) => (
                <li
                  key={s}
                  className="autocomplete-list__item"
                  role="option"
                  aria-selected={form.pickupStreet === s}
                  onMouseDown={() => {
                    setForm((f) => ({ ...f, pickupStreet: s }));
                    setStreetSuggestions([]);
                  }}
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="form-section">
        <label className="form-section__label" htmlFor="pickupBlock">
          Block / Unit <span className="form-section__optional">(optional)</span>
        </label>
        <input
          id="pickupBlock"
          type="text"
          className="form-input"
          placeholder="e.g. Block 4B, Flat 12"
          value={form.pickupBlock}
          onChange={(e) => setForm((f) => ({ ...f, pickupBlock: e.target.value }))}
        />
      </div>

      <div className="form-section">
        <label className="form-section__label" htmlFor="destination">
          Destination
        </label>
        <input
          id="destination"
          type="text"
          className="form-input"
          placeholder="e.g. Murtala Muhammed Airport, Ikeja"
          value={form.destination}
          onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
        />
      </div>

      <div className="form-section">
        <label className="form-section__label" htmlFor="luggageTier">
          Luggage
        </label>
        <select
          id="luggageTier"
          className="form-select"
          value={form.luggageTier}
          onChange={(e) =>
            setForm((f) => ({ ...f, luggageTier: e.target.value as LuggageTier }))
          }
        >
          {LUGGAGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-section">
        <label className="form-section__label" htmlFor="passengerCount">
          Passengers
        </label>
        <input
          id="passengerCount"
          type="number"
          className="form-input form-input--narrow"
          min={1}
          max={14}
          value={form.passengerCount}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              passengerCount: Math.min(14, Math.max(1, Number(e.target.value))),
            }))
          }
        />
      </div>

      <button
        className="btn btn--primary btn--full"
        onClick={handleCalculateFare}
        disabled={isPaying}
        aria-busy={isPaying}
      >
        View Price Summary
      </button>

      {showModal && fareBreakdown && (
        <PriceSummaryModal
          breakdown={fareBreakdown}
          onClose={() => setShowModal(false)}
          onConfirmPay={handleKorapayCheckout}
          isPaying={isPaying}
        />
      )}

      <style>{`
        .booking-page{max-width:560px;margin:0 auto;padding:2rem 1rem 4rem;font-family:'DM Sans',sans-serif;color:#e8eaf2}
        .booking-page__title{font-size:1.6rem;font-weight:700;margin-bottom:1.75rem;letter-spacing:-.02em}
        .booking-page__loading{color:#9095a8;font-size:.95rem}
        .booking-page__error{background:#2d1b1b;border:1px solid #7f2020;color:#f88;border-radius:10px;padding:.75rem 1rem;margin-bottom:1.25rem;font-size:.875rem}
        .form-section{margin-bottom:1.5rem}
        .form-section__label{display:block;font-size:.8rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#9095a8;margin-bottom:.5rem}
        .form-section__note{margin-top:.75rem;font-size:.82rem;color:#f5c842;background:#1e1c0e;border:1px solid #3d3710;border-radius:8px;padding:.6rem .9rem;line-height:1.5}
        .form-section__optional{font-weight:400;color:#5a5f72;text-transform:none;letter-spacing:0}
        .form-input{width:100%;background:#13151f;border:1px solid #2a2d3a;border-radius:10px;padding:.65rem .9rem;color:#e8eaf2;font-size:.95rem;outline:none;transition:border-color .15s;box-sizing:border-box}
        .form-input:focus{border-color:#6affc4}
        .form-input--narrow{max-width:120px}
        .form-select{width:100%;background:#13151f;border:1px solid #2a2d3a;border-radius:10px;padding:.65rem .9rem;color:#e8eaf2;font-size:.95rem;outline:none;appearance:none;cursor:pointer;box-sizing:border-box;transition:border-color .15s}
        .form-select:focus{border-color:#6affc4}
        .autocomplete-wrapper{position:relative}
        .autocomplete-list{position:absolute;top:calc(100% + 4px);left:0;right:0;background:#1a1d2a;border:1px solid #2a2d3a;border-radius:10px;list-style:none;margin:0;padding:.35rem 0;z-index:100;max-height:200px;overflow-y:auto}
        .autocomplete-list__item{padding:.55rem 1rem;font-size:.9rem;color:#c8cad8;cursor:pointer;transition:background .1s}
        .autocomplete-list__item:hover{background:#252838;color:#e8eaf2}
        .trip-type-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:.75rem}
        .trip-type-card{display:flex;flex-direction:column;gap:.25rem;background:#13151f;border:1px solid #2a2d3a;border-radius:12px;padding:.75rem;cursor:pointer;transition:border-color .15s,background .15s}
        .trip-type-card--active{border-color:#6affc4;background:#0d1f1a}
        .trip-type-card__label{font-size:.9rem;font-weight:600;color:#e8eaf2}
        .trip-type-card__tag{font-size:.72rem;color:#9095a8;line-height:1.4}
        .btn{border:none;border-radius:12px;font-size:1rem;font-weight:600;cursor:pointer;transition:opacity .15s,transform .1s;padding:.8rem 1.5rem}
        .btn--primary{background:#6affc4;color:#0a0e1a}
        .btn--primary:hover:not(:disabled){opacity:.9}
        .btn--primary:active:not(:disabled){transform:scale(.98)}
        .btn--primary:disabled{opacity:.5;cursor:not-allowed}
        .btn--full{width:100%}
        .kyc-alert{background:#1a1200;border:1px solid #7a5c00;border-radius:14px;padding:1.5rem;display:flex;flex-direction:column;align-items:center;gap:.75rem;text-align:center}
        .kyc-alert__icon{font-size:2rem}
        .kyc-alert__text{color:#f5c842;font-size:.95rem;margin:0}
        .kyc-alert__cta{background:#f5c842;color:#0a0e1a;border:none;border-radius:10px;padding:.6rem 1.4rem;font-weight:700;cursor:pointer;font-size:.9rem;transition:opacity .15s}
        .kyc-alert__cta:hover{opacity:.85}
        .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}
      `}</style>
    </main>
  );
}
