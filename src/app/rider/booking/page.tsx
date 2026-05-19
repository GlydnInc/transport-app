'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { previewFare, createBooking } from '@/lib/booking-engine';
import type { BookingRequest, BookingRecord } from '@/lib/booking-engine';
import { SeatClass, TripType, LuggageTier, VehicleModel } from '@/lib/pricingEngine';

// Korapay global type declaration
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
  amount: number; // kobo
  currency: string;
  customer: {
    name: string;
    email: string;
  };
  onSuccess: (data: { reference: string }) => void;
  onClose: () => void;
  onFailed: (data: { reference: string }) => void;
}

interface FarePreview {
  fareKobo: number;
  breakdown: {
    baseFareKobo: number;
    surchargeKobo: number;
    luggageFeeKobo: number;
    totalKobo: number;
  };
}

interface FormState {
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  seatClass: SeatClass;
  tripType: TripType;
  luggageTier: LuggageTier;
  vehicleModel: VehicleModel;
  passengerCount: number;
  returnDate: string;
  returnTime: string;
}

const INITIAL_FORM: FormState = {
  origin: '',
  destination: '',
  departureDate: '',
  departureTime: '',
  seatClass: SeatClass.ECONOMY,
  tripType: TripType.ONE_WAY,
  luggageTier: LuggageTier.NONE,
  vehicleModel: VehicleModel.STANDARD,
  passengerCount: 1,
  returnDate: '',
  returnTime: '',
};

const LAGOS_TERMINALS = [
  'Lekki Phase 1 Terminal',
  'Victoria Island Hub',
  'Ikeja Aviation Hub',
  'Surulere Central',
  'Yaba Tech Gate',
  'Ajah Lakeside Terminal',
  'Ikorodu North Gate',
  'Apapa Port Terminal',
  'Maryland Express Hub',
  'Oshodi Interchange',
];

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function BookingPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [farePreview, setFarePreview] = useState<FarePreview | null>(null);
  const [isKycVerified, setIsKycVerified] = useState<boolean>(false);
  const [kycChecked, setKycChecked] = useState<boolean>(false);
  const [isLoadingFare, setIsLoadingFare] = useState<boolean>(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [bookingRecord, setBookingRecord] = useState<BookingRecord | null>(null);
  const [riderEmail, setRiderEmail] = useState<string>('');
  const [riderName, setRiderName] = useState<string>('');

  // KYC guard: SSR-safe localStorage check
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const kycStatus = localStorage.getItem('glydn_kyc_status');
      const email = localStorage.getItem('glydn_rider_email') ?? '';
      const name = localStorage.getItem('glydn_rider_name') ?? '';
      setIsKycVerified(kycStatus === 'verified');
      setRiderEmail(email);
      setRiderName(name);
      setKycChecked(true);
    }
  }, []);

  // Redirect unverified riders after KYC check resolves
  useEffect(() => {
    if (kycChecked && !isKycVerified) {
      router.replace('/rider/kyc');
    }
  }, [kycChecked, isKycVerified, router]);

  const fetchFarePreview = useCallback(async () => {
    if (!form.origin || !form.destination || !form.departureDate || !form.departureTime) return;
    setIsLoadingFare(true);
    setError(null);
    try {
      const req: BookingRequest = {
        origin: form.origin,
        destination: form.destination,
        departureDate: form.departureDate,
        departureTime: form.departureTime,
        seatClass: form.seatClass,
        tripType: form.tripType,
        luggageTier: form.luggageTier,
        vehicleModel: form.vehicleModel,
        passengerCount: form.passengerCount,
        ...(form.tripType === TripType.ROUND_TRIP && {
          returnDate: form.returnDate,
          returnTime: form.returnTime,
        }),
      };
      const preview = await previewFare(req);
      setFarePreview(preview);
    } catch (err) {
      setError('Unable to retrieve fare. Please check your route and try again.');
    } finally {
      setIsLoadingFare(false);
    }
  }, [form]);

  // Auto-preview fare when step 1 is complete
  useEffect(() => {
    if (activeStep === 2 && form.origin && form.destination) {
      fetchFarePreview();
    }
  }, [activeStep, fetchFarePreview]);

  function handleField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
    // Reset fare preview when route/class changes
    if (['origin', 'destination', 'seatClass', 'luggageTier', 'vehicleModel', 'passengerCount'].includes(key)) {
      setFarePreview(null);
    }
  }

  function validateStep1(): boolean {
    if (!form.origin || !form.destination) {
      setError('Please select origin and destination terminals.');
      return false;
    }
    if (form.origin === form.destination) {
      setError('Origin and destination cannot be the same terminal.');
      return false;
    }
    if (!form.departureDate || !form.departureTime) {
      setError('Please select a departure date and time.');
      return false;
    }
    if (form.tripType === TripType.ROUND_TRIP && (!form.returnDate || !form.returnTime)) {
      setError('Please select a return date and time for round trips.');
      return false;
    }
    setError(null);
    return true;
  }

  function handleNextStep() {
    if (activeStep === 1 && validateStep1()) setActiveStep(2);
    else if (activeStep === 2 && farePreview) setActiveStep(3);
  }

  // Korapay payment handler
  const handleConfirmAndPay = useCallback(async () => {
    if (!farePreview || isProcessingPayment) return;
    if (typeof window === 'undefined' || !window.Korapay) {
      setError('Payment gateway is not available. Please refresh and try again.');
      return;
    }

    setIsProcessingPayment(true);
    setError(null);

    try {
      // Create booking record (status: PENDING) before opening payment modal
      const req: BookingRequest = {
        origin: form.origin,
        destination: form.destination,
        departureDate: form.departureDate,
        departureTime: form.departureTime,
        seatClass: form.seatClass,
        tripType: form.tripType,
        luggageTier: form.luggageTier,
        vehicleModel: form.vehicleModel,
        passengerCount: form.passengerCount,
        ...(form.tripType === TripType.ROUND_TRIP && {
          returnDate: form.returnDate,
          returnTime: form.returnTime,
        }),
      };
      const record = await createBooking(req);
      setBookingRecord(record);

      // Fire Korapay modal
      window.Korapay.initialize({
        key: process.env.NEXT_PUBLIC_KORAPAY_PUBLIC_KEY ?? '',
        reference: record.id,
        amount: farePreview.breakdown.totalKobo, // integer kobo
        currency: 'NGN',
        customer: {
          name: riderName || 'Glydn Rider',
          email: riderEmail,
        },
        onSuccess: ({ reference }) => {
          setIsProcessingPayment(false);
          router.push(`/rider/booking/confirmation?ref=${reference}`);
        },
        onClose: () => {
          setIsProcessingPayment(false);
          setError('Payment was cancelled. Your booking is held for 10 minutes.');
        },
        onFailed: ({ reference }) => {
          setIsProcessingPayment(false);
          setError(`Payment failed (ref: ${reference}). Please try again.`);
        },
      });
    } catch (err) {
      setIsProcessingPayment(false);
      setError('Booking creation failed. Please try again.');
    }
  }, [farePreview, form, riderEmail, riderName, isProcessingPayment, router]);

  // Don't render until KYC check resolves to prevent flash
  if (!kycChecked) {
    return (
      <div style={styles.loadingScreen}>
        <div style={styles.spinner} />
      </div>
    );
  }

  if (!isKycVerified) return null; // router.replace is in flight

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={() => router.back()} aria-label="Go back">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 style={styles.headerTitle}>Book a Journey</h1>
        <div style={{ width: 36 }} />
      </header>

      {/* Step indicator */}
      <div style={styles.stepBar}>
        {(['Route', 'Class & Fare', 'Review'] as const).map((label, i) => {
          const step = (i + 1) as 1 | 2 | 3;
          const isActive = activeStep === step;
          const isDone = activeStep > step;
          return (
            <div key={label} style={styles.stepItem}>
              <div style={{
                ...styles.stepDot,
                background: isDone ? '#C9A84C' : isActive ? '#1A1A2E' : '#E5E5E5',
                color: isDone || isActive ? '#fff' : '#999',
              }}>
                {isDone ? '✓' : step}
              </div>
              <span style={{ ...styles.stepLabel, color: isActive ? '#1A1A2E' : '#999' }}>{label}</span>
              {i < 2 && <div style={{ ...styles.stepLine, background: isDone ? '#C9A84C' : '#E5E5E5' }} />}
            </div>
          );
        })}
      </div>

      <main style={styles.main}>
        {error && (
          <div style={styles.errorBanner} role="alert">
            <span>⚠️ {error}</span>
            <button style={styles.errorClose} onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {/* ─── STEP 1: Route Selection ─── */}
        {activeStep === 1 && (
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>Select Your Route</h2>

            <div style={styles.field}>
              <label style={styles.label}>Trip Type</label>
              <div style={styles.toggleRow}>
                {[TripType.ONE_WAY, TripType.ROUND_TRIP].map(tt => (
                  <button
                    key={tt}
                    style={{ ...styles.toggleBtn, ...(form.tripType === tt ? styles.toggleBtnActive : {}) }}
                    onClick={() => handleField('tripType', tt)}
                  >
                    {tt === TripType.ONE_WAY ? 'One Way' : 'Round Trip'}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label} htmlFor="origin">From</label>
              <select
                id="origin"
                style={styles.select}
                value={form.origin}
                onChange={e => handleField('origin', e.target.value)}
              >
                <option value="">Select departure terminal</option>
                {LAGOS_TERMINALS.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label} htmlFor="destination">To</label>
              <select
                id="destination"
                style={styles.select}
                value={form.destination}
                onChange={e => handleField('destination', e.target.value)}
              >
                <option value="">Select arrival terminal</option>
                {LAGOS_TERMINALS.filter(t => t !== form.origin).map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div style={styles.rowFields}>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label} htmlFor="depDate">Departure Date</label>
                <input
                  id="depDate"
                  type="date"
                  style={styles.input}
                  value={form.departureDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => handleField('departureDate', e.target.value)}
                />
              </div>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label} htmlFor="depTime">Departure Time</label>
                <input
                  id="depTime"
                  type="time"
                  style={styles.input}
                  value={form.departureTime}
                  onChange={e => handleField('departureTime', e.target.value)}
                />
              </div>
            </div>

            {form.tripType === TripType.ROUND_TRIP && (
              <div style={styles.rowFields}>
                <div style={{ ...styles.field, flex: 1 }}>
                  <label style={styles.label} htmlFor="retDate">Return Date</label>
                  <input
                    id="retDate"
                    type="date"
                    style={styles.input}
                    value={form.returnDate}
                    min={form.departureDate || new Date().toISOString().split('T')[0]}
                    onChange={e => handleField('returnDate', e.target.value)}
                  />
                </div>
                <div style={{ ...styles.field, flex: 1 }}>
                  <label style={styles.label} htmlFor="retTime">Return Time</label>
                  <input
                    id="retTime"
                    type="time"
                    style={styles.input}
                    value={form.returnTime}
                    onChange={e => handleField('returnTime', e.target.value)}
                  />
                </div>
              </div>
            )}

            <div style={styles.field}>
              <label style={styles.label} htmlFor="pax">Passengers</label>
              <div style={styles.counterRow}>
                <button
                  style={styles.counterBtn}
                  onClick={() => handleField('passengerCount', Math.max(1, form.passengerCount - 1))}
                  aria-label="Decrease passengers"
                >−</button>
                <span style={styles.counterVal}>{form.passengerCount}</span>
                <button
                  style={styles.counterBtn}
                  onClick={() => handleField('passengerCount', Math.min(8, form.passengerCount + 1))}
                  aria-label="Increase passengers"
                >+</button>
              </div>
            </div>

            <button style={styles.primaryBtn} onClick={handleNextStep}>
              Continue to Class Selection →
            </button>
          </section>
        )}

        {/* ─── STEP 2: Class & Fare Preview ─── */}
        {activeStep === 2 && (
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>Journey Class & Options</h2>

            <div style={styles.field}>
              <label style={styles.label}>Seat Class</label>
              <div style={styles.classGrid}>
                {Object.values(SeatClass).map(sc => (
                  <button
                    key={sc}
                    style={{
                      ...styles.classCard,
                      ...(form.seatClass === sc ? styles.classCardActive : {}),
                    }}
                    onClick={() => handleField('seatClass', sc)}
                  >
                    <span style={styles.classIcon}>
                      {sc === SeatClass.ECONOMY ? '🪑' : sc === SeatClass.BUSINESS ? '💼' : '👑'}
                    </span>
                    <span style={styles.className}>{sc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Vehicle Type</label>
              <div style={styles.toggleRow}>
                {Object.values(VehicleModel).map(vm => (
                  <button
                    key={vm}
                    style={{ ...styles.toggleBtn, ...(form.vehicleModel === vm ? styles.toggleBtnActive : {}) }}
                    onClick={() => handleField('vehicleModel', vm)}
                  >
                    {vm}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Luggage</label>
              <div style={styles.luggageRow}>
                {Object.values(LuggageTier).map(lt => (
                  <button
                    key={lt}
                    style={{
                      ...styles.luggageBtn,
                      ...(form.luggageTier === lt ? styles.luggageBtnActive : {}),
                    }}
                    onClick={() => handleField('luggageTier', lt)}
                  >
                    {lt === LuggageTier.NONE ? 'None' : lt === LuggageTier.CABIN ? 'Cabin' : lt === LuggageTier.CHECKED ? 'Checked' : 'Extra'}
                  </button>
                ))}
              </div>
            </div>

            {/* Fare Preview Panel */}
            <div style={styles.fareBox}>
              {isLoadingFare ? (
                <div style={styles.fareLoading}>
                  <div style={styles.spinner} />
                  <span>Calculating fare…</span>
                </div>
              ) : farePreview ? (
                <>
                  <div style={styles.fareRow}>
                    <span style={styles.fareLabel}>Base Fare</span>
                    <span style={styles.fareVal}>{formatNaira(farePreview.breakdown.baseFareKobo)}</span>
                  </div>
                  <div style={styles.fareRow}>
                    <span style={styles.fareLabel}>Service Surcharge</span>
                    <span style={styles.fareVal}>{formatNaira(farePreview.breakdown.surchargeKobo)}</span>
                  </div>
                  <div style={styles.fareRow}>
                    <span style={styles.fareLabel}>Luggage Fee</span>
                    <span style={styles.fareVal}>{formatNaira(farePreview.breakdown.luggageFeeKobo)}</span>
                  </div>
                  <div style={styles.fareDivider} />
                  <div style={{ ...styles.fareRow, ...styles.fareTotal }}>
                    <span>Total</span>
                    <span>{formatNaira(farePreview.breakdown.totalKobo)}</span>
                  </div>
                </>
              ) : (
                <button style={styles.recalcBtn} onClick={fetchFarePreview}>
                  Get Fare Estimate
                </button>
              )}
            </div>

            <div style={styles.btnRow}>
              <button style={styles.ghostBtn} onClick={() => setActiveStep(1)}>← Back</button>
              <button
                style={{ ...styles.primaryBtn, flex: 1, opacity: farePreview ? 1 : 0.5 }}
                onClick={handleNextStep}
                disabled={!farePreview}
              >
                Review Booking →
              </button>
            </div>
          </section>
        )}

        {/* ─── STEP 3: Review & Pay ─── */}
        {activeStep === 3 && farePreview && (
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>Review & Confirm</h2>

            <div style={styles.summaryBlock}>
              <SummaryRow label="From" value={form.origin} />
              <SummaryRow label="To" value={form.destination} />
              <SummaryRow label="Departure" value={`${form.departureDate} at ${form.departureTime}`} />
              {form.tripType === TripType.ROUND_TRIP && (
                <SummaryRow label="Return" value={`${form.returnDate} at ${form.returnTime}`} />
              )}
              <SummaryRow label="Seat Class" value={form.seatClass} />
              <SummaryRow label="Vehicle" value={form.vehicleModel} />
              <SummaryRow label="Luggage" value={form.luggageTier} />
              <SummaryRow label="Passengers" value={String(form.passengerCount)} />
            </div>

            <div style={styles.fareBox}>
              <div style={{ ...styles.fareRow, ...styles.fareTotal }}>
                <span>Total Amount Due</span>
                <span>{formatNaira(farePreview.breakdown.totalKobo)}</span>
              </div>
            </div>

            <p style={styles.termsNote}>
              By confirming, you agree to Glydn's{' '}
              <a href="/terms" style={styles.termsLink}>Terms of Service</a> and{' '}
              <a href="/refund-policy" style={styles.termsLink}>Refund Policy</a>.
            </p>

            <div style={styles.btnRow}>
              <button style={styles.ghostBtn} onClick={() => setActiveStep(2)}>← Back</button>
              <button
                style={{
                  ...styles.primaryBtn,
                  flex: 1,
                  opacity: isProcessingPayment ? 0.6 : 1,
                  cursor: isProcessingPayment ? 'not-allowed' : 'pointer',
                }}
                onClick={handleConfirmAndPay}
                disabled={isProcessingPayment}
              >
                {isProcessingPayment ? 'Processing…' : `Confirm & Pay ${formatNaira(farePreview.breakdown.totalKobo)}`}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={styles.summaryRow}>
      <span style={styles.summaryLabel}>{label}</span>
      <span style={styles.summaryValue}>{value}</span>
    </div>
  );
}

// ─── Styles ────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: '#F7F5F0',
    fontFamily: "'Cormorant Garamond', 'Georgia', serif",
    color: '#1A1A2E',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    background: '#1A1A2E',
    color: '#fff',
  },
  headerTitle: {
    fontSize: '18px',
    fontWeight: 600,
    letterSpacing: '0.04em',
    margin: 0,
    color: '#C9A84C',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
  },
  stepBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px 24px',
    gap: 0,
    background: '#fff',
    borderBottom: '1px solid #E5E5E5',
  },
  stepItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 700,
    flexShrink: 0,
  },
  stepLabel: {
    fontSize: '12px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  stepLine: {
    width: 32,
    height: 2,
    margin: '0 8px',
  },
  main: {
    padding: '20px 16px 40px',
    maxWidth: 480,
    margin: '0 auto',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  cardTitle: {
    fontSize: '22px',
    fontWeight: 700,
    margin: 0,
    color: '#1A1A2E',
    letterSpacing: '-0.02em',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#888',
  },
  select: {
    padding: '12px 14px',
    border: '1.5px solid #E5E5E5',
    borderRadius: '10px',
    fontSize: '15px',
    background: '#FAFAFA',
    color: '#1A1A2E',
    outline: 'none',
    width: '100%',
  },
  input: {
    padding: '12px 14px',
    border: '1.5px solid #E5E5E5',
    borderRadius: '10px',
    fontSize: '15px',
    background: '#FAFAFA',
    color: '#1A1A2E',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  rowFields: {
    display: 'flex',
    gap: '12px',
  },
  toggleRow: {
    display: 'flex',
    gap: '8px',
  },
  toggleBtn: {
    flex: 1,
    padding: '10px',
    border: '1.5px solid #E5E5E5',
    borderRadius: '10px',
    background: '#FAFAFA',
    color: '#888',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center',
  },
  toggleBtnActive: {
    background: '#1A1A2E',
    color: '#C9A84C',
    borderColor: '#1A1A2E',
  },
  classGrid: {
    display: 'flex',
    gap: '10px',
  },
  classCard: {
    flex: 1,
    padding: '14px 8px',
    border: '1.5px solid #E5E5E5',
    borderRadius: '12px',
    background: '#FAFAFA',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  },
  classCardActive: {
    border: '2px solid #C9A84C',
    background: '#FBF8F0',
  },
  classIcon: {
    fontSize: '22px',
  },
  className: {
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#555',
  },
  luggageRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  luggageBtn: {
    padding: '8px 14px',
    border: '1.5px solid #E5E5E5',
    borderRadius: '20px',
    background: '#FAFAFA',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    color: '#888',
  },
  luggageBtnActive: {
    background: '#1A1A2E',
    color: '#C9A84C',
    borderColor: '#1A1A2E',
  },
  counterRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  counterBtn: {
    width: 36,
    height: 36,
    border: '1.5px solid #E5E5E5',
    borderRadius: '50%',
    background: '#FAFAFA',
    fontSize: '20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 300,
    color: '#1A1A2E',
  },
  counterVal: {
    fontSize: '20px',
    fontWeight: 700,
    minWidth: '24px',
    textAlign: 'center',
  },
  fareBox: {
    background: '#F7F5F0',
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  fareLoading: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#888',
    fontSize: '14px',
  },
  fareRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#555',
  },
  fareLabel: {
    color: '#888',
  },
  fareVal: {
    fontWeight: 500,
    color: '#1A1A2E',
  },
  fareDivider: {
    height: 1,
    background: '#E5E5E5',
    margin: '4px 0',
  },
  fareTotal: {
    fontWeight: 700,
    fontSize: '16px',
    color: '#1A1A2E',
  },
  recalcBtn: {
    background: 'none',
    border: '1.5px dashed #C9A84C',
    borderRadius: '8px',
    padding: '10px',
    color: '#C9A84C',
    fontWeight: 600,
    fontSize: '14px',
    cursor: 'pointer',
    width: '100%',
  },
  primaryBtn: {
    padding: '15px',
    background: '#1A1A2E',
    color: '#C9A84C',
    border: 'none',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: 700,
    cursor: 'pointer',
    letterSpacing: '0.02em',
    width: '100%',
  },
  ghostBtn: {
    padding: '15px 18px',
    background: 'none',
    border: '1.5px solid #E5E5E5',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    color: '#888',
    whiteSpace: 'nowrap',
  },
  btnRow: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  summaryBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    background: '#F7F5F0',
    borderRadius: '12px',
    padding: '16px',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  summaryLabel: {
    color: '#888',
    fontWeight: 500,
  },
  summaryValue: {
    color: '#1A1A2E',
    fontWeight: 600,
    textAlign: 'right',
    maxWidth: '60%',
  },
  termsNote: {
    fontSize: '12px',
    color: '#aaa',
    textAlign: 'center',
    lineHeight: 1.6,
    margin: 0,
  },
  termsLink: {
    color: '#C9A84C',
    textDecoration: 'none',
    fontWeight: 600,
  },
  errorBanner: {
    background: '#FFF0F0',
    border: '1px solid #FFCDD2',
    borderRadius: '10px',
    padding: '12px 16px',
    fontSize: '14px',
    color: '#C62828',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  errorClose: {
    background: 'none',
    border: 'none',
    color: '#C62828',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '0 0 0 8px',
  },
  loadingScreen: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#F7F5F0',
  },
  spinner: {
    width: 28,
    height: 28,
    border: '3px solid #E5E5E5',
    borderTop: '3px solid #C9A84C',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
};

// Force Next.js Canonical Default Export
export default BookingPage;
