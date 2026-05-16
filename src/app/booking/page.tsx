'use client';
import { useState } from "react";
import { getBookingQuote, initiateBooking, type BookingQuote, type BookingRequest } from "@/lib/booking-engine";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import ActiveTripMap from "@/components/maps/ActiveTripMap";

export const dynamic = "force-dynamic";

export default function BookingPage() {
  const [quote, setQuote] = useState<BookingQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const userId = "user_123_test"; 

  // Capture parameters locally so confirmation has access to full routing details
  const [currentRequest, setCurrentRequest] = useState<BookingRequest | null>(null);

  const handleRideRequest = async () => {
    setLoading(true);
    try {
      const requestParams: BookingRequest = {
        riderId: userId,
        tripClass: "economy", 
        pickupAddress: "Current Location",
        pickupLat: 6.5244,
        pickupLng: 3.3792,
        dropoffAddress: "Destination",
        dropoffLat: 6.5164,
        dropoffLng: 3.3842
      };

      setCurrentRequest(requestParams);
      const res = await getBookingQuote(requestParams);
      setQuote(res);
    } catch (error) {
      console.error("Ride request failed:", error);
    }
    setLoading(false);
  };

  const handleConfirmRide = async () => {
    if (!quote || !currentRequest) return;
    setLoading(true);
    try {
      const result = await initiateBooking(currentRequest);
      if (result.success && result.booking) {
        setBookingId(result.booking.id ?? null);
      }
    } catch (error) {
      console.error("Confirmation failed:", error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto p-6 space-y-6 min-h-screen bg-slate-50 pt-20 md:pt-0">
      <div className="flex justify-between items-center bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-black tracking-tighter">GLYDN</h1>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Network Active</p>
          </div>
        </div>
        <NotificationBell userId={userId} />
      </div>

      {!bookingId ? (
        <div className="space-y-4">
          {!quote ? (
            <div className="relative group overflow-hidden bg-black rounded-[2.5rem] p-8 shadow-2xl transition-all">
              <div className="relative z-10">
                <h2 className="text-2xl font-bold text-white mb-2">Where to?</h2>
                <p className="text-slate-400 text-sm mb-8">Secure, tracked, and vetted transport at your fingertips.</p>
                
                <button 
                  onClick={handleRideRequest}
                  disabled={loading}
                  className="w-full bg-white text-black py-5 rounded-2xl font-black text-lg hover:bg-slate-100 active:scale-95 transition-all"
                >
                  {loading ? "Sourcing Drivers..." : "Ride"}
                </button>
              </div>
              <div className="absolute -right-4 -bottom-4 text-8xl opacity-10 grayscale">🚗</div>
            </div>
          ) : (
            <div className="bg-white border-2 border-slate-900 rounded-[2.5rem] p-6 shadow-xl space-y-6 animate-in slide-in-from-bottom-5">
              <div className="flex justify-between items-center">
                <p className="text-3xl font-black">₦{quote.fare.total_fare.toLocaleString()}</p>
                <span className="bg-slate-100 px-3 py-1 rounded-full text-[10px] font-bold text-slate-600">
                  REF: {quote.bookingRef}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                  <p className="text-sm font-medium text-slate-600">Standard Service</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <p className="text-sm font-medium text-slate-600">Marshal Monitoring Active</p>
                </div>
              </div>

              <button 
                onClick={handleConfirmRide}
                disabled={loading || !quote.walletCheck}
                className={`w-full py-5 rounded-2xl font-black text-lg transition-all shadow-xl ${
                  quote.walletCheck 
                    ? "bg-black text-white hover:shadow-slate-400" 
                    : "bg-red-50 text-red-500 cursor-not-allowed border border-red-200"
                }`}
              >
                {quote.walletCheck ? "Confirm Ride" : "Insufficient Funds"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
          <div className="bg-white border-2 border-black p-6 rounded-[2.5rem] text-center shadow-2xl">
            <h2 className="text-2xl font-black text-black">Booking Active</h2>
            <p className="text-xs text-slate-500 font-bold mt-1">ID: {bookingId}</p>
          </div>
          
          {/* Grouped flat coordinates into the expected tuple array type */}
          <ActiveTripMap currentLocation={[6.5244, 3.3792]} />
          
          <div className="grid grid-cols-2 gap-4">
            <button className="bg-white border-2 border-slate-200 p-4 rounded-2xl font-bold text-sm hover:bg-slate-50">
              Chat Marshal
            </button>
            <button className="bg-red-600 text-white p-4 rounded-2xl font-bold text-sm shadow-lg shadow-red-200">
              SOS Signal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
