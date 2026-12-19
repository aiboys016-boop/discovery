import React from 'react';
import { Sparkles, Utensils, Flame, Compass, User, Phone, Mail } from 'lucide-react';

export function CheckoutAddonsCard({ addons, setAddons, guests, daysCount }) {
  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-black text-stone-900 tracking-tight flex items-center gap-2">
            <Sparkles size={16} className="text-amber-500" />
            <span>Enhance Your Mountain Stay</span>
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">Authentic local experiences hosted directly by your Pahadi host</p>
        </div>
        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/70">
          Optional Add-ons
        </span>
      </div>

      <div className="space-y-3">
        <label className={`flex items-start justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
          addons.dinnerThali ? 'bg-emerald-50/80 border-emerald-600 ring-1 ring-emerald-600/30' : 'bg-stone-50/60 border-stone-200 hover:bg-stone-50'
        }`}>
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={addons.dinnerThali}
              onChange={(e) => setAddons({ ...addons, dinnerThali: e.target.checked })}
              className="w-4 h-4 mt-0.5 text-emerald-700 rounded-md focus:ring-emerald-600 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Utensils size={13} className="text-amber-600" />
                <span>Authentic Pahadi Thali Dinner (Kafuli, Mandua Roti & Jhangora Kheer)</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">Fresh organic farm ingredients prepared by host family</div>
            </div>
          </div>
          <span className="text-xs font-black text-stone-900 shrink-0 ml-2">
            +₹{350 * guests * daysCount} <span className="text-[10px] font-normal text-stone-500">({guests} pax)</span>
          </span>
        </label>

        <label className={`flex items-start justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
          addons.bonfire ? 'bg-emerald-50/80 border-emerald-600 ring-1 ring-emerald-600/30' : 'bg-stone-50/60 border-stone-200 hover:bg-stone-50'
        }`}>
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={addons.bonfire}
              onChange={(e) => setAddons({ ...addons, bonfire: e.target.checked })}
              className="w-4 h-4 mt-0.5 text-emerald-700 rounded-md focus:ring-emerald-600 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Flame size={13} className="text-orange-500" />
                <span>Private Night Star-gazing Bonfire & Pine Logs</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">Wood log arrangement under the Himalayan starry skies</div>
            </div>
          </div>
          <span className="text-xs font-black text-stone-900 shrink-0 ml-2">+₹500</span>
        </label>

        <label className={`flex items-start justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
          addons.trailGuide ? 'bg-emerald-50/80 border-emerald-600 ring-1 ring-emerald-600/30' : 'bg-stone-50/60 border-stone-200 hover:bg-stone-50'
        }`}>
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={addons.trailGuide}
              onChange={(e) => setAddons({ ...addons, trailGuide: e.target.checked })}
              className="w-4 h-4 mt-0.5 text-emerald-700 rounded-md focus:ring-emerald-600 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Compass size={13} className="text-teal-600" />
                <span>Local Sunrise Pine Forest Nature Walk</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">Complimentary 45-min guided walk to scenic valley viewpoint</div>
            </div>
          </div>
          <span className="text-xs font-black text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-md shrink-0 ml-2">FREE</span>
        </label>
      </div>
    </div>
  );
}

export function CheckoutTravelerForm({
  fullName,
  setFullName,
  phoneNumber,
  setPhoneNumber,
  email,
  setEmail,
  specialNotes,
  setSpecialNotes,
}) {
  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-black text-stone-900 tracking-tight">Primary Traveler & Check-in Pass</h3>
          <p className="text-xs text-stone-500 mt-0.5">Your secret 4-Digit Escrow OTP will be delivered here via SMS</p>
        </div>
        <span className="text-[11px] font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/70">
          📱 SMS OTP Enabled
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-stone-700 block mb-1.5 flex items-center gap-1.5">
            <User size={13} className="text-emerald-700" />
            <span>Full Name (Govt ID Match)</span>
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Deepanshu Negi"
            className="w-full px-4 py-3 bg-stone-50/90 border border-stone-200 rounded-2xl text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 focus:bg-white transition-all"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-stone-700 block mb-1.5 flex items-center gap-1.5">
            <Phone size={13} className="text-emerald-700" />
            <span>Mobile Number (SMS Delivery)</span>
          </label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full px-4 py-3 bg-stone-50/90 border border-stone-200 rounded-2xl text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 focus:bg-white transition-all"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-bold text-stone-700 block mb-1.5 flex items-center gap-1.5">
            <Mail size={13} className="text-emerald-700" />
            <span>Email Address (For PDF Voucher & Invoice)</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="traveler@domain.com"
            className="w-full px-4 py-3 bg-stone-50/90 border border-stone-200 rounded-2xl text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 focus:bg-white transition-all"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-bold text-stone-700 block mb-1.5">
            Special Requests for Host (Optional)
          </label>
          <input
            type="text"
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            placeholder="e.g. Late check-in after 7 PM, extra heater, vegetarian food"
            className="w-full px-4 py-2.5 bg-stone-50/90 border border-stone-200 rounded-2xl text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 focus:bg-white transition-all"
          />
        </div>
      </div>
    </div>
  );
}
