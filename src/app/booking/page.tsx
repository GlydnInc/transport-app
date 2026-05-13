// src/app/booking/page.tsx
'use client';
import { useState } from 'react';
import { getBookingQuote, initiateBooking, type BookingQuote } from '@/lib/booking-engine';
import { NotificationBell } from '@/components/dashboard/NotificationBell';
import { ActiveTripMap } from '@/components/maps/ActiveTripMap';

export default function BookingPage() {
  const [quote, setQuote] = useState<BookingQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);

  // Mock User ID - In a live environment, this is handled by Supabase Auth
  const userId = "user_123_test"; 

  const handleGetQuote = async () => {
    setLoading(true);
    try {
      const res = await getBookingQuote({
        riderId: userId,
        tripClass: 'standard',
        pickupAddress: "123 Glydn Way, Lagos",
        pickupLat: 6.5244,
        pickupLng: 3.3792,
        dropoffAddress: "456 Tech Hub, Yaba",
        dropoffLat: 6.5164,
        dropoffLng: 3.3842
      });
      setQuote(res);
    } catch (error) {
      console.error("Quote failed:", error);
    }
    setLoading(false);
  };

  const handleConfirm = async () => {
    if (!quote) return;
    setLoading(true);
    try {
      const result = await initiateBooking(userId, quote);
      if (result.success) {
        setBookingId(result.bookingId ?? null);
      }
    } catch (error) {
      console.error("Booking failed:", error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto p-6 space-y-6 min-h-screen bg-slate-50">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">GLYDN</h1>
          <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Premium Mobility</p>
        </div>
        <NotificationBell userId={userId} />
      </div>

      {!bookingId ? (
        <div className="space-y-4">
          {!quote ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xl shadow-slate-200/50">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚗</span>
              </div>
              <h2 className="text-lg font-bold text-slate-800 mb-2">Ready to move?</h2>
              <p className="text-sm text-slate-500 mb-6">Get an instant quote for your security-first ride.</p>
              <button 
                onClick={handleGetQuote}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-200"
              >
                {loading ? 'Analyzing Route...' : 'Get Ride Quote'}
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">Estimated Fare</p>
                  <p className="text-3xl font-black text-slate-900">₦{quote.fare.total_fare.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono text-slate-400">REF: {quote.bookingRef}</p>
                  <span className="inline-block px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-md mt-1">
                    Standard Class
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <div className="flex items-center text-sm">
                  <span className="text-green-500 mr-2">●</span>
                  <p className="text-slate-600 truncate">{quote.pricingConfig.region} Pickup</p>
                </div>
                <div className="flex items-center text-sm">
                  <span className="text-blue-500 mr-2">●</span>
                  <p className="text-slate-600 truncate">Destination Hub</p>
                </div>
              </div>

              <button 
                onClick={handleConfirm}
                disabled={loading || !quote.walletCheck.sufficient}
                className={`w-full py-4 rounded-2xl font-bold transition-all shadow-lg ${
                  quote.walletCheck.sufficient 
                    ? 'bg-black text-white hover:bg-slate-800 active:scale-[0.98] shadow-slate-300' 
                    : 'bg-red-50 text-red-400 cursor-not-allowed border border-red-100'
                }`}
              >
                {quote.walletCheck.sufficient ? 'Confirm & Request Driver' : `Insufficient Balance (Short ₦${quote.walletCheck.shortfall})`}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="bg-white border-2 border-green-500 p-6 rounded-3xl text-center shadow-xl shadow-green-100">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">✅</span>
            </div>
            <h2 className="text-xl font-black text-slate-900">Driver Dispatched</h2>
            <p className="text-xs text-slate-500 mt-1">Your Security Marshal has been assigned.</p>
          </div>
          
          <ActiveTripMap bookingId={bookingId} initialLat={6.5244} initialLng={3.3792} />
          
          <div className="bg-slate-900 p-6 rounded-3xl text-white">
            <div className="flex justify-between items-center mb-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Safety Tools</p>
              <span className="px-2 py-1 bg-red-500 text-[10px] font-bold rounded animate-pulse">SATELLITE ACTIVE</span>
            </div>
            <button className="w-full bg-red-600/20 border border-red-600/50 text-red-500 py-3 rounded-xl font-bold text-sm hover:bg-red-600 hover:text-white transition-all">
              Trigger Emergency SOS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}