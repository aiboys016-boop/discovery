import React from 'react';
import {
  ShieldCheck, Lock, KeyRound, CheckCircle2, CreditCard, Smartphone,
  Building2, ChevronRight, QrCode, Tag, Phone
} from 'lucide-react';

export function CheckoutPaymentSelector({
  paymentMethod,
  setPaymentMethod,
  upiApp,
  setUpiApp,
  totalAmount,
}) {
  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-black text-stone-900 tracking-tight">Select Payment &amp; Escrow Guarantee Mode</h3>
          <p className="text-xs text-stone-500 mt-0.5">All modes are backed by Uttarakhand Tourism Escrow Protection</p>
        </div>
        <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/70 flex items-center gap-1.5">
          <Lock size={12} className="text-emerald-700" /> 256-Bit Encrypted
        </span>
      </div>

      <div className="space-y-3">
        {/* 1. Cash On Arrival (Handshake) */}
        <label className={`block p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
          paymentMethod === 'cash'
            ? 'border-emerald-700 bg-emerald-50/60 shadow-md ring-2 ring-emerald-600/20'
            : 'border-stone-200 hover:border-stone-300 bg-white'
        }`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'cash'}
                onChange={() => setPaymentMethod('cash')}
                className="w-4 h-4 text-emerald-700 focus:ring-emerald-600"
              />
              <div>
                <div className="text-xs sm:text-sm font-black text-stone-900 flex items-center gap-2 flex-wrap">
                  <span>💵 Pay on Arrival (Cash Handshake with 4-Digit OTP)</span>
                  <span className="text-[10px] font-black text-emerald-950 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300/70">
                    ★ Zero Advance
                  </span>
                </div>
                <div className="text-xs text-stone-600 mt-0.5">
                  Inspect stay or test drive keys first • Hand cash only when fully satisfied &amp; exchange secret 4-digit OTP
                </div>
              </div>
            </div>
            <span className="text-xs font-black text-emerald-950 bg-emerald-100/90 px-3 py-1 rounded-full border border-emerald-300/70 shrink-0 hidden sm:inline-block">
              100% Risk-Free
            </span>
          </div>

          {paymentMethod === 'cash' && (
            <div className="mt-3.5 pt-3 border-t border-emerald-200/70 text-xs text-emerald-950 flex items-center gap-2 font-semibold">
              <ShieldCheck size={16} className="text-emerald-700 shrink-0" />
              <span>Zero upfront payment required today. Your 4-digit booking voucher is issued instantly!</span>
            </div>
          )}
        </label>

        {/* 2. UPI Instant Escrow */}
        <label className={`block p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
          paymentMethod === 'upi'
            ? 'border-emerald-700 bg-emerald-50/60 shadow-md ring-2 ring-emerald-600/20'
            : 'border-stone-200 hover:border-stone-300 bg-white'
        }`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'upi'}
                onChange={() => setPaymentMethod('upi')}
                className="w-4 h-4 text-emerald-700 focus:ring-emerald-600"
              />
              <div>
                <div className="text-xs sm:text-sm font-black text-stone-900 flex items-center gap-2 flex-wrap">
                  <span>⚡ UPI Instant Escrow (GPay / PhonePe / Paytm / QR)</span>
                  <span className="text-[10px] font-bold text-blue-900 bg-blue-100 px-2.5 py-0.5 rounded-full border border-blue-200">
                    Fastest
                  </span>
                </div>
                <div className="text-xs text-stone-500">RBI-Compliant Digital Escrow vault hold • Instant release upon OTP</div>
              </div>
            </div>
            <Smartphone size={20} className="text-emerald-800 shrink-0" />
          </div>

          {paymentMethod === 'upi' && (
            <div className="mt-3.5 pt-3 border-t border-emerald-200/70 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'gpay', label: 'Google Pay', icon: '🟢' },
                  { id: 'phonepe', label: 'PhonePe', icon: '🟣' },
                  { id: 'paytm', label: 'Paytm UPI', icon: '🔵' },
                  { id: 'qr', label: 'Instant QR Code', icon: '📱' }
                ].map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setUpiApp(app.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      upiApp === app.id
                        ? 'bg-emerald-950 text-white border-emerald-950 shadow-xs'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <span>{app.icon}</span>
                    <span>{app.label}</span>
                  </button>
                ))}
              </div>

              {upiApp === 'qr' && (
                <div className="bg-white p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                  <div className="w-24 h-24 bg-stone-100 border border-stone-300 rounded-xl p-2 flex items-center justify-center shrink-0">
                    <QrCode size={64} className="text-stone-900" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-stone-900 block">Scan with any UPI App</span>
                    <span className="text-[11px] text-stone-500 block mt-0.5">
                      Amount: <strong className="text-emerald-950">₹{totalAmount?.toLocaleString('en-IN')}</strong> will be held in Escrow until check-in.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </label>

        {/* 3. Cards */}
        <label className={`block p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
          paymentMethod === 'card'
            ? 'border-emerald-700 bg-emerald-50/60 shadow-md ring-2 ring-emerald-600/20'
            : 'border-stone-200 hover:border-stone-300 bg-white'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'card'}
                onChange={() => setPaymentMethod('card')}
                className="w-4 h-4 text-emerald-700 focus:ring-emerald-600"
              />
              <div>
                <div className="text-xs sm:text-sm font-black text-stone-900">Credit / Debit Card (Visa, Mastercard, RuPay, Amex)</div>
                <div className="text-xs text-stone-500">3D Secure RBI Two-Factor Authentication</div>
              </div>
            </div>
            <CreditCard size={20} className="text-stone-500" />
          </div>
        </label>

        {/* 4. Net Banking */}
        <label className={`block p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
          paymentMethod === 'netbanking'
            ? 'border-emerald-700 bg-emerald-50/60 shadow-md ring-2 ring-emerald-600/20'
            : 'border-stone-200 hover:border-stone-300 bg-white'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'netbanking'}
                onChange={() => setPaymentMethod('netbanking')}
                className="w-4 h-4 text-emerald-700 focus:ring-emerald-600"
              />
              <div>
                <div className="text-xs sm:text-sm font-black text-stone-900">Net Banking (50+ Indian Banks)</div>
                <div className="text-xs text-stone-500">SBI, HDFC, ICICI, Axis, PNB &amp; more</div>
              </div>
            </div>
            <Building2 size={20} className="text-stone-500" />
          </div>
        </label>
      </div>
    </div>
  );
}

export function EscrowSummarySidebar({
  couponCode,
  setCouponCode,
  couponStatus,
  handleApplyCoupon,
  baseRate,
  daysCount,
  itemType,
  staySubtotal,
  addonCost,
  taxes,
  appliedDiscount,
  totalAmount,
  isSubmitting,
  isAuthenticated,
  paymentMethod,
  onPayAndSecure,
}) {
  return (
    <div className="lg:col-span-5 space-y-6">
      {/* Visual Escrow + OTP Handshake Graphic */}
      <div className="bg-gradient-to-br from-[#06241a] via-[#0b3829] to-[#041912] text-white rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden border border-emerald-700/60">
        <div className="absolute -right-8 -top-8 w-56 h-56 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-8 -bottom-8 w-56 h-56 bg-teal-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-400/40 flex items-center gap-1.5 shadow-2xs">
            <ShieldCheck size={13} className="text-emerald-300" />
            Safe Traveler Guarantee
          </span>
          <span className="text-[10px] font-mono text-emerald-200/80 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/20">
            Verified Node
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white mb-1.5">
          How Escrow + OTP Handshake Works
        </h3>
        <p className="text-xs text-emerald-100/80 mb-5 leading-relaxed">
          You never pay a stranger in advance. Your booking is 100% risk-free.
        </p>

        <div className="space-y-3.5 relative">
          <div className="flex items-start gap-3.5 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 hover:bg-white/15 transition-all">
            <div className="w-8 h-8 rounded-full bg-emerald-500/30 border border-emerald-400/60 text-emerald-300 flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-2xs">
              1
            </div>
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Lock size={13} className="text-emerald-300" />
                <span>Lock Funds in Escrow</span>
              </h4>
              <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                Your payment stays in an RBI-compliant vault. Host does not get paid yet.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 hover:bg-white/15 transition-all">
            <div className="w-8 h-8 rounded-full bg-amber-500/30 border border-amber-400/60 text-amber-300 flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-2xs">
              2
            </div>
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <KeyRound size={13} className="text-amber-300" />
                <span>Inspect Room / Ride &amp; Share 4-Digit OTP</span>
              </h4>
              <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                Check room cleanliness or bike conditions on-site. Only then give your partner the 4-digit code.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 hover:bg-white/15 transition-all">
            <div className="w-8 h-8 rounded-full bg-emerald-400/30 border border-emerald-300/60 text-emerald-200 flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-2xs">
              3
            </div>
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-300" />
                <span>Instant Release to Local Partner</span>
              </h4>
              <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                The OTP automatically executes payout to the host's UPI/Bank account.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Price Breakdown Card */}
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm">
        <h3 className="text-base font-black text-stone-900 mb-4 pb-3 border-b border-stone-100 flex items-center justify-between">
          <span>Price &amp; Tax Summary</span>
          <span className="text-[11px] font-bold text-emerald-950 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300/60">
            Guaranteed Rate
          </span>
        </h3>

        <form onSubmit={handleApplyCoupon} className="mb-4">
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Tag size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon Code (e.g. DEVBHOOMI)"
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold uppercase text-stone-900 placeholder:normal-case placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer"
            >
              Apply
            </button>
          </div>

          {couponStatus && (
            <p className={`text-[11px] mt-1.5 font-bold ${
              couponStatus.type === 'success' ? 'text-emerald-700' : 'text-red-600'
            }`}>
              {couponStatus.message}
            </p>
          )}
        </form>

        <div className="space-y-3 text-xs text-stone-600">
          <div className="flex items-center justify-between">
            <span>
              Base Rate (₹{baseRate?.toLocaleString('en-IN')} × {daysCount} {itemType === 'rental' ? 'Days' : 'Nights'})
            </span>
            <span className="font-bold text-stone-900">₹{staySubtotal?.toLocaleString('en-IN')}</span>
          </div>

          {addonCost > 0 && (
            <div className="flex items-center justify-between text-amber-900">
              <span>Experience Add-ons</span>
              <span className="font-bold">+₹{addonCost?.toLocaleString('en-IN')}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              Escrow Protection Vault Fee
              <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-950 px-2 py-0.5 rounded-full border border-emerald-300/70">100% FREE</span>
            </span>
            <span className="font-bold text-emerald-700">₹0</span>
          </div>

          <div className="flex items-center justify-between">
            <span>Uttarakhand Sustainable Tourism Cess (5%)</span>
            <span className="font-bold text-stone-900">₹{taxes?.toLocaleString('en-IN')}</span>
          </div>

          {appliedDiscount > 0 && (
            <div className="flex items-center justify-between text-emerald-700 font-bold bg-emerald-50/80 p-2 rounded-xl border border-emerald-200">
              <span>Coupon Discount</span>
              <span>-₹{appliedDiscount?.toLocaleString('en-IN')}</span>
            </div>
          )}

          <div className="pt-4 border-t border-stone-200 flex items-center justify-between text-base font-black text-stone-900">
            <span>Total Payable</span>
            <span className="text-2xl font-black text-emerald-950 tracking-tight">
              ₹{totalAmount?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onPayAndSecure}
          disabled={isSubmitting}
          className="w-full mt-6 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 hover:from-emerald-900 hover:to-emerald-800 active:scale-[0.99] text-white font-black py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-75 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>{paymentMethod === 'cash' ? 'Generating 4-Digit Check-in Voucher...' : 'Locking Funds in Escrow...'}</span>
            </>
          ) : !isAuthenticated ? (
            <>
              <Lock size={16} className="text-amber-300" />
              <span>Sign In to Complete &amp; Reserve</span>
            </>
          ) : (
            <>
              <ShieldCheck size={18} className="text-emerald-300" />
              <span>
                {paymentMethod === 'cash'
                  ? `Confirm Booking (Pay ₹${totalAmount?.toLocaleString('en-IN')} in Cash on Arrival)`
                  : `Pay & Lock Booking in Escrow (₹${totalAmount?.toLocaleString('en-IN')})`}
              </span>
            </>
          )}
        </button>

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-stone-500 text-center font-medium">
          <ShieldCheck size={14} className="text-emerald-700 shrink-0" />
          <span>
            {paymentMethod === 'cash'
              ? 'Pay cash only after test drive / key check • Verified local partner'
              : 'Zero advance transfer to partner • 100% Refundable prior to OTP'}
          </span>
        </div>
      </div>

      {/* 24x7 Escrow Helpline Badge */}
      <div className="bg-white/80 p-4 rounded-2xl border border-stone-200/80 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
            <Phone size={14} />
          </div>
          <div>
            <strong className="text-stone-900 block">24x7 Uttarakhand Escrow Desk</strong>
            <span className="text-[11px] text-stone-500">Toll-free Assistance &amp; On-Road Support</span>
          </div>
        </div>
        <span className="text-xs font-black text-emerald-950 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          1800-DEVBHOOMI
        </span>
      </div>
    </div>
  );
}

export function BookingConfirmationModal({ confirmedBooking, onGoToTrip, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-100 text-center relative overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-900 flex items-center justify-center mx-auto mb-4 border border-emerald-300/80 shadow-md">
          <CheckCircle2 size={38} className="text-emerald-800" />
        </div>

        <span className="text-[11px] font-black uppercase tracking-wider text-emerald-950 bg-emerald-100/90 px-3.5 py-1 rounded-full border border-emerald-300">
          {confirmedBooking.paymentMethod === 'CASH_ON_ARRIVAL' ? '💵 Cash Handshake Reserved' : '🛡️ Escrow Active & Protected'}
        </span>

        <h3 className="text-2xl font-black text-stone-950 mt-3 mb-1">
          Mountain Booking Confirmed!
        </h3>
        <p className="text-xs text-stone-600 mb-6 max-w-sm mx-auto leading-relaxed">
          {confirmedBooking.paymentMethod === 'CASH_ON_ARRIVAL'
            ? `You will pay ₹${confirmedBooking.totalAmount?.toLocaleString('en-IN')} in cash directly to your host after inspecting the room/ride keys.`
            : 'Your funds are held safely in Escrow. Share the secret OTP below with your partner only upon satisfaction.'}
        </p>

        <div className="bg-gradient-to-b from-[#fbfdfa] to-[#f2f7f3] p-5 rounded-2xl border-2 border-dashed border-emerald-600/40 mb-6 shadow-xs relative">
          <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest block mb-1">
            Your Secret 4-Digit Handshake OTP
          </span>
          <div className="text-4xl sm:text-5xl font-mono font-black text-emerald-950 tracking-widest my-2 select-all">
            {confirmedBooking.checkInOtp}
          </div>
          <div className="flex items-center justify-center gap-3 text-[11px] text-stone-600 mt-2 font-medium">
            <span>Ref: <strong className="text-stone-900">{confirmedBooking.bookingId}</strong></span>
            <span className="text-stone-300">•</span>
            <span>Dates: <strong className="text-stone-900">{confirmedBooking.startDate} to {confirmedBooking.endDate}</strong></span>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onGoToTrip}
            className="w-full bg-emerald-950 hover:bg-emerald-900 text-white font-black py-3.5 px-6 rounded-2xl shadow-lg transition-all text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Go to On-Trip Dashboard</span>
            <ChevronRight size={14} />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
          >
            Close &amp; Return to Details
          </button>
        </div>
      </div>
    </div>
  );
}
