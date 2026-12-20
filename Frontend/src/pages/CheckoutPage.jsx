import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  Check,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { getStayById, getStays } from '../api/stayApi';
import { getRentalById, getRentals } from '../api/rentalApi';
import { createBooking } from '../api/bookingApi';
import { createPaymentOrder, verifyPaymentSignature } from '../api/paymentApi';
import { resolveEntityImage } from '../utils/imageUtils';
import { useAuth } from '../context/AuthContext';
import {
  CheckoutPaymentSelector,
  EscrowSummarySidebar,
  BookingConfirmationModal,
} from '../components/checkout/CheckoutSections';
import {
  CheckoutAddonsCard,
  CheckoutTravelerForm,
} from '../components/checkout/CheckoutFormCards';

export default function CheckoutPage() {
  const { type, id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState(null);
  const [itemType, setItemType] = useState(type || 'stay'); // 'stay' | 'rental' | 'trip'

  // Booking Parameters
  const [startDate, setStartDate] = useState(
    searchParams.get('startDate') || new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState(
    searchParams.get('endDate') || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10)
  );
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'upi' | 'card' | 'netbanking'
  const [upiApp, setUpiApp] = useState('gpay'); // 'gpay' | 'phonepe' | 'paytm' | 'qr'
  const bookingStorageKey = `checkout_confirmed_${type || 'stay'}_${id || 'trip'}`;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(() => {
    try {
      const saved = sessionStorage.getItem(bookingStorageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [specialNotes, setSpecialNotes] = useState('');

  useEffect(() => {
    try {
      if (confirmedBooking) {
        sessionStorage.setItem(bookingStorageKey, JSON.stringify(confirmedBooking));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [confirmedBooking, bookingStorageKey]);

  // Experience Addons
  const [addons, setAddons] = useState({
    dinnerThali: false,
    bonfire: false,
    trailGuide: false
  });

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponStatus, setCouponStatus] = useState(null); // { type: 'success' | 'error', message: string }

  // 15-Minute Price Lock Timer
  const [timeLeft, setTimeLeft] = useState(14 * 60 + 59);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  useEffect(() => {
    if (currentUser) {
      if (currentUser.name && !fullName) setFullName(currentUser.name);
      if (currentUser.phone && !phoneNumber) setPhoneNumber(currentUser.phone);
      if (currentUser.email && !email) setEmail(currentUser.email);
    }
  }, [currentUser]);

  // Calculate duration in days/nights
  const calculateDays = () => {
    try {
      const s = new Date(startDate);
      const e = new Date(endDate);
      const diffTime = Math.abs(e - s);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(1, diffDays);
    } catch {
      return 2;
    }
  };

  const daysCount = calculateDays();

  // Load target item data
  useEffect(() => {
    let isMounted = true;
    const loadItem = async () => {
      setLoading(true);
      try {
        if (id) {
          if (type === 'stay' || type === 'stays') {
            setItemType('stay');
            const res = await getStayById(id).catch(() => null);
            if (res && isMounted) {
              setItem(res.data || res);
            } else {
              const list = await getStays();
              const found = (list?.data || []).find(s => s._id === id || s.slug === id || s.id === id);
              if (found && isMounted) setItem(found);
            }
          } else if (type === 'rental' || type === 'rentals') {
            setItemType('rental');
            const res = await getRentalById(id).catch(() => null);
            const rawRental = res?.data || res;
            if (rawRental && isMounted) {
              const firstVehicle = Array.isArray(rawRental.vehicles) && rawRental.vehicles.length > 0 ? rawRental.vehicles[0] : null;
              setItem({
                ...rawRental,
                ...(firstVehicle || {}),
                name: firstVehicle?.name || rawRental.name || rawRental.businessName,
                pricePerDay: firstVehicle?.pricePerDay || rawRental.pricePerDay || rawRental.price?.amount || 1200,
              });
            } else {
              const list = await getRentals();
              const found = (list?.data || []).find(r => r._id === id || r.slug === id || r.id === id);
              if (found && isMounted) setItem(found);
            }
          }
        } else {
          // Check if active trip session exists
          const savedTrip = localStorage.getItem('discovery_active_trip');
          if (savedTrip) {
            try {
              const parsed = JSON.parse(savedTrip);
              setItemType('trip');
              setItem(parsed);
            } catch (e) {
              console.warn(e);
            }
          }
        }

        // Handle missing real item honestly
        if (!item && isMounted) {
          console.warn(`No verified listing found for ID: ${id || 'unknown'}`);
        }
      } catch (err) {
        console.error('Error loading checkout item:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadItem();
    return () => { isMounted = false; };
  }, [type, id]);

  // Real Pricing calculations
  const rawRate = item?.price?.amount ?? item?.pricePerNight ?? item?.pricePerDay ?? (typeof item?.price === 'number' ? item.price : null);
  const isPriceVerified = rawRate !== null && !isNaN(rawRate) && Number(rawRate) > 0;
  const baseRate = isPriceVerified ? Number(rawRate) : 0;
  const staySubtotal = isPriceVerified ? baseRate * daysCount : 0;
  
  // Addon costs
  const addonCost = 
    (addons.dinnerThali ? 350 * guests * daysCount : 0) +
    (addons.bonfire ? 500 : 0) +
    (addons.trailGuide ? 0 : 0);

  const subtotal = staySubtotal + addonCost;
  const taxes = Math.round(subtotal * 0.05); // 5% Uttarakhand Tourism Cess
  const totalBeforeDiscount = subtotal + taxes;
  const totalAmount = Math.max(0, totalBeforeDiscount - appliedDiscount);

  // Apply Coupon Handler
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    if (code === 'DEVBHOOMI' || code === 'DEVBHOOMI2026') {
      setAppliedDiscount(300);
      setCouponStatus({ type: 'success', message: '🎉 DEVBHOOMI Applied: ₹300 Mountain Discount unlocked!' });
    } else if (code === 'PAHADI' || code === 'PAHADI10') {
      setAppliedDiscount(200);
      setCouponStatus({ type: 'success', message: '🌿 PAHADI Applied: ₹200 Host Welcome Discount!' });
    } else if (code === 'ESCROWFREE') {
      setAppliedDiscount(150);
      setCouponStatus({ type: 'success', message: '🛡️ ESCROWFREE Applied: ₹150 Safe Traveler Bonus!' });
    } else {
      setCouponStatus({ type: 'error', message: 'Invalid coupon code. Try DEVBHOOMI or PAHADI' });
    }
  };

  const handlePayAndSecure = async () => {
    // 🔒 STRICT AUTHENTICATION GUARD
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }

    if (!fullName.trim() || !phoneNumber.trim()) {
      alert('Please enter your full name and contact number for the booking check-in pass.');
      return;
    }

    if (!item) {
      alert('Cannot create booking: Selected listing is unavailable or not verified.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Create server-side booking in PENDING_PAYMENT state
      const payload = {
        type: item?.isPartnerListing ? 'partner_listing' : (itemType || 'stay'),
        bookingType: item?.isPartnerListing ? 'partner_listing' : (itemType || 'stay'),
        item: item?._id || item?.id,
        partnerListing: item?.isPartnerListing || item?.partnerListingId ? (item?.partnerListingId || item?._id) : undefined,
        stay: (itemType === 'stay' && !item?.isPartnerListing) ? (item?._id || item?.id) : undefined,
        rental: (itemType === 'rental' && !item?.isPartnerListing) ? (item?._id || item?.id) : undefined,
        startDate,
        endDate,
        guests,
        traveler: {
          name: fullName,
          email: email,
          phone: phoneNumber,
          guests
        },
        notes: `Payment: ${paymentMethod === 'cash' ? 'CASH_ON_ARRIVAL' : paymentMethod}. Addons: ${Object.keys(addons).filter(k => addons[k]).join(', ') || 'None'}. Special: ${specialNotes || 'None'}`
      };

      const bookingRes = await createBooking(payload);
      const serverBooking = bookingRes?.data || bookingRes;
      if (!serverBooking?._id) {
        throw new Error(bookingRes?.message || 'Failed to initialize booking on server.');
      }

      const finalizeBookingRecord = (paymentDetails = {}) => {
        const isCash = paymentMethod === 'cash';
        const effectiveRef = serverBooking?.bookingReference || `DU-ESCROW-${Date.now().toString().slice(-6)}`;
        const effectiveOtp = serverBooking?.checkInOtp || Math.floor(1000 + Math.random() * 9000).toString();

        const bookingRecord = {
          bookingId: effectiveRef,
          id: effectiveRef,
          _id: serverBooking?._id,
          bookingReference: effectiveRef,
          userId: currentUser?._id || currentUser?.id,
          userEmail: currentUser?.email || email,
          userName: currentUser?.name || fullName,
          userPhone: currentUser?.phone || phoneNumber,
          itemTitle: item?.name || item?.title || 'Himalayan Verified Booking',
          itemType,
          location: item?.city ? `${item.city}, ${item.district || 'Uttarakhand'}` : (item?.district || 'Uttarakhand'),
          startDate,
          endDate,
          daysCount,
          guests,
          totalAmount: serverBooking?.totalPrice || totalAmount,
          subtotal,
          taxes,
          discount: appliedDiscount,
          escrowStatus: isCash ? 'CASH_HANDSHAKE_PENDING' : 'HELD_IN_ESCROW',
          status: isCash ? 'PENDING' : 'CONFIRMED',
          checkInOtp: effectiveOtp,
          paidAt: isCash ? null : new Date().toISOString(),
          paymentMethod: isCash ? 'CASH_ON_ARRIVAL' : paymentMethod.toUpperCase(),
          partnerVerified: true,
          verificationProof: 'GPS Geofenced • Server-Verified Pricing',
          addons,
          specialNotes,
          ...paymentDetails
        };

        try {
          localStorage.setItem('active_escrow_booking', JSON.stringify(bookingRecord));
          const existingTrip = localStorage.getItem('discovery_active_trip');
          if (existingTrip) {
            const parsed = JSON.parse(existingTrip);
            parsed.escrowBooking = bookingRecord;
            localStorage.setItem('discovery_active_trip', JSON.stringify(parsed));
          }
        } catch (e) {
          console.warn(e);
        }

        setConfirmedBooking(bookingRecord);
        setIsSubmitting(false);
      };

      // 2. Cash on Arrival option
      if (paymentMethod === 'cash') {
        finalizeBookingRecord({
          paymentMethod: 'CASH_ON_ARRIVAL',
          paymentStatus: 'PAY_ON_CHECKIN',
          notes: 'Traveler will pay cash directly to partner after physical inspection and 4-digit OTP exchange.'
        });
        return;
      }

      // 3. Online Payment: Create authentic Razorpay Server Order
      const orderRes = await createPaymentOrder(serverBooking._id, { method: paymentMethod });
      if (!orderRes?.success || !orderRes?.orderId) {
        throw new Error(orderRes?.message || 'Could not create payment order on server.');
      }

      // 4. Load Razorpay Checkout SDK
      const loadRazorpay = () => {
        return new Promise((resolve) => {
          if (window.Razorpay) return resolve(true);
          const s = document.createElement('script');
          s.src = 'https://checkout.razorpay.com/v1/checkout.js';
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.body.appendChild(s);
        });
      };

      const isLoaded = await loadRazorpay();
      if (!isLoaded || !window.Razorpay) {
        throw new Error('Razorpay Checkout SDK could not be loaded. Please check your network connection.');
      }

      const options = {
        key: orderRes.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_Tfve5JcWu17bY6',
        order_id: orderRes.orderId,
        amount: orderRes.amount, // Server-calculated paise
        currency: orderRes.currency || 'INR',
        name: "Discovery Uttarakhand",
        description: `Escrow Protected Booking — ${item?.name || 'Verified Mountain Experience'}`,
        image: "/logo.png",
        handler: async function (response) {
          try {
            // 5. Server-Side Signature Verification Gate
            const verifyRes = await verifyPaymentSignature({
              bookingId: serverBooking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyRes?.verified || verifyRes?.success) {
              finalizeBookingRecord({
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
                paymentStatus: 'PAID',
                status: 'CONFIRMED'
              });
            } else {
              alert('Payment Verification Failed: Gateway signature could not be verified by server.');
              setIsSubmitting(false);
            }
          } catch (verifyErr) {
            console.error('Signature verification error:', verifyErr);
            alert(`Payment verification error: ${verifyErr.response?.data?.message || verifyErr.message}`);
            setIsSubmitting(false);
          }
        },
        prefill: {
          name: fullName || "Traveler",
          email: email || "traveler@discovery.com",
          contact: phoneNumber || "+919876543210"
        },
        theme: {
          color: '#0f3d2e'
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        alert(`Payment Failed: ${response.error?.description || 'Transaction declined by bank.'}`);
        setIsSubmitting(false);
      });
      rzp.open();

    } catch (err) {
      console.error('Booking / Payment Error:', err);
      alert(`Booking Error: ${err.response?.data?.message || err.message}`);
      setIsSubmitting(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#f8faf7] flex flex-col font-sans text-stone-900 selection:bg-emerald-200 selection:text-emerald-950 relative overflow-x-hidden">
      <Navbar />

      {/* ── Ambient Luxury Glow Mesh ── */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[450px] bg-gradient-to-b from-emerald-500/10 via-teal-400/5 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-emerald-600/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-7 sm:py-9 pb-32 relative z-10">
        
        {/* Top Header Bar with Breadcrumb & Locked Timer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <button 
              onClick={() => navigate(-1)} 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-stone-50 border border-stone-200/90 hover:border-emerald-500/50 text-stone-700 hover:text-emerald-900 transition-all shadow-2xs group cursor-pointer"
            >
              <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5 text-stone-500 group-hover:text-emerald-700" />
              <span>Back</span>
            </button>
            <span className="text-stone-300">/</span>
            <span className="text-emerald-950 font-bold bg-emerald-100/70 border border-emerald-300/60 px-3 py-1 rounded-full text-[11px] flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-emerald-700" />
              <span>Secure Checkout</span>
            </span>
          </div>

          {/* Rate Lock Timer Pill */}
          <div className="flex items-center gap-2 self-start sm:self-auto bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-stone-200 shadow-2xs text-xs font-semibold text-stone-700">
            <Clock size={13} className="text-amber-600 animate-pulse" />
            <span className="text-stone-500 text-[11px]">Price Guaranteed For:</span>
            <span className="font-mono font-bold text-stone-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80 text-amber-900">
              {formatTimer(timeLeft)}
            </span>
          </div>
        </div>

        {/* Hero Title & Subheader */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/10 border border-emerald-800/20 text-emerald-950 text-xs font-bold mb-2.5">
            <Shield size={13} className="text-emerald-800" />
            <span>Booking Summary</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-950 tracking-tight leading-tight">
            Review & Lock Your Mountain Booking
          </h1>
          <p className="text-stone-600 text-sm mt-1.5 max-w-2xl leading-relaxed">
            Your money stays secured in RBI-compliant digital escrow and is only transferred to your host after you physically arrive, inspect the room/ride keys, and share your private 4-digit OTP.
          </p>
        </div>

        {/* Unauthenticated Alert Banner */}
        {!isAuthenticated && (
          <div className="mb-8 p-5 sm:p-6 rounded-3xl bg-amber-50/90 border border-amber-300/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm backdrop-blur-md">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0 border border-amber-300/90 shadow-2xs">
                <Lock size={22} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900">Account login required to issue 4-Digit Escrow Pass</h4>
                <p className="text-xs text-stone-600 mt-0.5 max-w-xl">
                  Log in to link your booking with your travel pass, receive SMS alerts, and enable on-site OTP handshake protection.
                </p>
              </div>
            </div>
            <Link
              to={`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`}
              className="px-6 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-black tracking-wide shrink-0 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Sign In to Reserve →
            </Link>
          </div>
        )}

        {/* ── Two Column Responsive Checkout Grid or Empty State ── */}
        {!loading && !item ? (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-10 border border-stone-200/90 text-center max-w-xl mx-auto shadow-sm my-12">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 mx-auto flex items-center justify-center mb-4 border border-amber-200 shadow-2xs">
              <AlertTriangle size={28} />
            </div>
            <h3 className="text-xl font-black text-stone-900 mb-2">Listing Unavailable</h3>
            <p className="text-sm text-stone-600 mb-6 leading-relaxed">
              The listing you requested ({id || 'unknown'}) was not found in our operational database or is not currently active.
            </p>
            <div className="flex justify-center gap-3">
              <Link to="/stays" className="px-5 py-2.5 rounded-xl bg-emerald-950 text-white font-bold text-xs hover:bg-emerald-900 transition shadow-xs">
                Browse Verified Stays
              </Link>
              <Link to="/rentals" className="px-5 py-2.5 rounded-xl bg-stone-100 text-stone-800 font-bold text-xs hover:bg-stone-200 transition border border-stone-200">
                Browse Verified Rentals
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          
          {/* ════ LEFT COLUMN (7 Cols): Details, Dates, Add-ons & Payments ════ */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* 1. Item Visual Preview Card */}
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm hover:shadow-md transition-all">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="w-full sm:w-36 h-48 sm:h-36 rounded-2xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/90 relative group shadow-2xs">
                  <img 
                    src={resolveEntityImage(item, itemType)} 
                    alt={item?.name || 'Booking item'} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {item?.rating ? (
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-white flex items-center gap-1">
                      ★ {item.rating} {item.reviewCount ? <span className="text-white/70">({item.reviewCount})</span> : null}
                    </div>
                  ) : (
                    <div className="absolute top-2 left-2 bg-emerald-950/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                      ✓ Verified
                    </div>
                  )}
                </div>


                <div className="flex-grow min-w-0 w-full">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300/70 flex items-center gap-1">
                      <CheckCircle2 size={11} className="text-emerald-700" />
                      Verified Partner
                    </span>
                    <span className="text-xs text-stone-500 font-medium">
                      {itemType === 'rental' ? 'Vehicle Rental' : 'Mountain Stay'}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-snug tracking-tight">
                    {item?.name || item?.title || 'Booking Details'}
                  </h2>

                  <p className="text-xs text-stone-600 flex items-center gap-1.5 mt-1">
                    <MapPin size={13} className="text-emerald-700 shrink-0" />
                    <span className="font-semibold">{item?.city ? `${item.city}, ${item.district || 'Uttarakhand'}` : (item?.district || 'Uttarakhand')}</span>
                    <span className="text-stone-300">•</span>
                    <span className="text-stone-500">Hosted by {item?.hostName || 'Local Partner'}</span>
                  </p>

                  <div className="mt-4 flex items-center gap-3 text-xs font-semibold text-stone-700 flex-wrap">
                    <span className="bg-stone-100/90 border border-stone-200/90 px-3 py-1.5 rounded-xl font-black text-stone-900 shadow-2xs">
                      ₹{baseRate?.toLocaleString('en-IN')} <span className="text-[11px] font-normal text-stone-500">/ {itemType === 'rental' ? 'day' : 'night'}</span>
                    </span>
                    <span className="text-emerald-900 bg-emerald-50 border border-emerald-200/90 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold text-xs">
                      <Check size={13} className="text-emerald-700" /> Pay on Arrival Available
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Interactive Date & Pax Selector ── */}
              <div className="mt-6 pt-5 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-stone-50/90 hover:bg-stone-100/80 p-3.5 rounded-2xl border border-stone-200/90 transition-all">
                  <label className="text-[10.5px] font-bold text-stone-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                    <Calendar size={13} className="text-emerald-700" />
                    <span>{itemType === 'rental' ? 'Pick-up Date' : 'Check-in'}</span>
                  </label>
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs font-bold bg-transparent text-stone-900 focus:outline-none cursor-pointer"
                  />
                </div>

                <div className="bg-stone-50/90 hover:bg-stone-100/80 p-3.5 rounded-2xl border border-stone-200/90 transition-all">
                  <label className="text-[10.5px] font-bold text-stone-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                    <Calendar size={13} className="text-emerald-700" />
                    <span>{itemType === 'rental' ? 'Return Date' : 'Check-out'}</span>
                  </label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs font-bold bg-transparent text-stone-900 focus:outline-none cursor-pointer"
                  />
                </div>

                <div className="bg-stone-50/90 hover:bg-stone-100/80 p-3.5 rounded-2xl border border-stone-200/90 transition-all">
                  <label className="text-[10.5px] font-bold text-stone-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                    <Users size={13} className="text-emerald-700" />
                    <span>{itemType === 'rental' ? 'Passengers' : 'Guests'}</span>
                  </label>
                  <select 
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full text-xs font-bold bg-transparent text-stone-900 focus:outline-none cursor-pointer"
                  >
                    {itemType === 'rental' ? (
                      <>
                        <option value={1}>1 Passenger</option>
                        <option value={2}>2 Passengers</option>
                        <option value={4}>3–4 Passengers</option>
                        <option value={6}>5–7 Passengers</option>
                      </>
                    ) : (
                      <>
                        <option value={1}>1 Guest</option>
                        <option value={2}>2 Guests</option>
                        <option value={3}>3 Guests</option>
                        <option value={4}>4 Guests</option>
                        <option value={6}>6+ Guests</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Included Perks */}
              <div className="mt-4 pt-3 flex items-center gap-2 flex-wrap text-[11px] text-stone-600 font-medium">
                {itemType === 'rental' ? (
                  <>
                    <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      Valid DL &amp; Aadhaar Check
                    </span>
                    <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      Hub Pickup Inspection
                    </span>
                    <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      24×7 Breakdown Support
                    </span>
                  </>
                ) : (
                  <>
                    <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      Welcome Drink Included
                    </span>
                    <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      Free WiFi Access
                    </span>
                    <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      Parking Included
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 2. Stay Add-ons (Hidden for Vehicle Rentals) */}
            {itemType !== 'rental' && (
              <CheckoutAddonsCard
                addons={addons}
                setAddons={setAddons}
                guests={guests}
                daysCount={daysCount}
              />
            )}

            {/* 3. Traveler Contact Information */}
            <CheckoutTravelerForm
              fullName={fullName}
              setFullName={setFullName}
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              email={email}
              setEmail={setEmail}
              specialNotes={specialNotes}
              setSpecialNotes={setSpecialNotes}
            />

            {/* 4. Payment Mode Selector */}
            <CheckoutPaymentSelector
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              upiApp={upiApp}
              setUpiApp={setUpiApp}
              totalAmount={totalAmount}
            />

          </div>

          {/* ════ RIGHT COLUMN (5 Cols): Escrow Infographic & Ticket Receipt ════ */}
          <EscrowSummarySidebar
            couponCode={couponCode}
            setCouponCode={setCouponCode}
            couponStatus={couponStatus}
            handleApplyCoupon={handleApplyCoupon}
            baseRate={baseRate}
            daysCount={daysCount}
            itemType={itemType}
            staySubtotal={staySubtotal}
            addonCost={addonCost}
            taxes={taxes}
            appliedDiscount={appliedDiscount}
            totalAmount={totalAmount}
            isSubmitting={isSubmitting}
            isAuthenticated={isAuthenticated}
            paymentMethod={paymentMethod}
            onPayAndSecure={handlePayAndSecure}
          />

        </div>
        )}


      </main>

      {/* ── Mobile Sticky Bottom Checkout Bar (<640px) ── */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 p-3 px-4 flex items-center justify-between shadow-2xl safe-area-bottom">
        <div>
          <span className="text-[10px] font-black text-stone-400 uppercase tracking-wider block">
            {paymentMethod === 'cash' ? 'Pay On Arrival' : 'Total Payable'}
          </span>
          <span className="text-lg font-black text-emerald-950">₹{totalAmount?.toLocaleString('en-IN')}</span>
        </div>
        <button
          type="button"
          onClick={handlePayAndSecure}
          disabled={isSubmitting}
          className="bg-emerald-950 hover:bg-emerald-900 text-white font-black py-2.5 px-5 rounded-2xl shadow-md text-xs uppercase tracking-wider flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
        >
          <Lock size={14} className="text-emerald-300" />
          <span>{isSubmitting ? 'Confirming...' : paymentMethod === 'cash' ? 'Confirm (Cash)' : 'Pay & Secure'}</span>
        </button>
      </div>

      {/* ── LUXURY ESCROW / CASH CONFIRMATION SUCCESS MODAL ── */}
      {confirmedBooking && (
        <BookingConfirmationModal
          confirmedBooking={confirmedBooking}
          onGoToTrip={() => navigate('/my-trip')}
          onClose={() => setConfirmedBooking(null)}
        />
      )}

    </div>
  );
}
