import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass, Briefcase, Home, Car, User, Mail, Phone, Crosshair,
  MapPin, KeyRound, Eye, EyeOff, Loader2, ArrowRight, ArrowLeft, ShieldCheck
} from 'lucide-react';
import { GoogleIcon } from './AuthStepPanels';

export default function AuthFormPanel({
  accountMode,
  setAccountMode,
  partnerSubRole,
  setPartnerSubRole,
  isPartner,
  isRegister,
  submitting,
  handleGoogleAuth,
  handleSubmit,
  fullName,
  setFullName,
  email,
  setEmail,
  mobile,
  setMobile,
  city,
  setCity,
  district,
  setDistrict,
  handleDetectGps,
  isDetectingGps,
  identifier,
  setIdentifier,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  handleRequestLoginOtp,
  switchToForgotPassword,
  switchToLogin,
  switchToRegister,
  setErrorMessage,
}) {
  return (
    <>
      {/* Segmented Mode Switcher: Traveler vs Partner Hub */}
      <div className="p-1 bg-stone-100 rounded-2xl flex items-center gap-1 border border-stone-200/80 mb-5">
        <button
          type="button"
          onClick={() => {
            setAccountMode('traveler');
            setErrorMessage('');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            accountMode === 'traveler'
              ? 'bg-[#0f3d2e] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Compass size={14} className={accountMode === 'traveler' ? 'text-emerald-300' : 'text-slate-400'} />
          <span>Traveler / Yatri</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAccountMode('partner');
            setErrorMessage('');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            accountMode === 'partner'
              ? 'bg-[#0f3d2e] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase size={14} className={accountMode === 'partner' ? 'text-emerald-300' : 'text-slate-400'} />
          <span>Partner Hub</span>
        </button>
      </div>

      {/* Partner Sub-Category Selection */}
      {isPartner && (
        <div className="mb-4 p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 animate-in fade-in duration-150">
          <span className="block text-[10px] font-black uppercase tracking-wider text-emerald-900 mb-2">
            Select Business Category:
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'homestay', label: 'Homestay / Hotel', icon: Home },
              { id: 'rental', label: 'Taxi & Bike Fleet', icon: Car },
              { id: 'guide', label: 'Local Guide', icon: Compass }
            ].map((item) => {
              const Icon = item.icon;
              const isSel = partnerSubRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPartnerSubRole(item.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl text-center text-[10px] font-bold transition cursor-pointer border ${
                    isSel
                      ? 'bg-[#0f3d2e] text-white border-[#0f3d2e] shadow-2xs'
                      : 'bg-white text-slate-700 hover:bg-emerald-100/50 border-emerald-200/60'
                  }`}
                >
                  <Icon size={14} className={`mb-1 shrink-0 ${isSel ? 'text-emerald-300' : 'text-emerald-800'}`} />
                  <span className="leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Google SSO Button */}
      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={submitting}
        className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-stone-50 border border-stone-200/90 rounded-xl py-2.5 px-4 text-xs sm:text-sm font-bold text-slate-700 transition duration-150 shadow-2xs hover:border-stone-300 cursor-pointer disabled:opacity-50 whitespace-nowrap"
      >
        <GoogleIcon />
        <span>Continue with Google ({isPartner ? 'Partner' : 'Traveler'})</span>
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 my-4">
        <div className="flex-grow border-t border-stone-200" />
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
          or with email
        </span>
        <div className="flex-grow border-t border-stone-200" />
      </div>

      {/* Standard Auth Form */}
      <form className="space-y-3.5" onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="fullname">
                {isPartner ? 'Business / Contact Name' : 'Full Name'}
              </label>
              <div className="relative">
                <input
                  id="fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isPartner ? 'e.g. Pahadi Heritage Homestay' : 'Enter your full name'}
                  className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
                />
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="regEmail">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="regEmail"
                  name="registration_email_field"
                  type="email"
                  required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
                />
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="regMobile">
                Mobile Number
              </label>
              <div className="relative">
                <input
                  id="regMobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
                />
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
              </div>
            </div>

            {!isPartner && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700" htmlFor="city">
                    Your Location / City (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    disabled={isDetectingGps}
                    className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                  >
                    <Crosshair size={11} className={isDetectingGps ? 'animate-spin' : 'text-emerald-600'} />
                    <span>{isDetectingGps ? 'Locating...' : 'Use current location'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      id="city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City (e.g. Nainital)"
                      className="w-full bg-stone-50 text-slate-900 text-xs sm:text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-8 pr-2.5 py-2 placeholder:text-slate-400 focus:outline-none transition"
                    />
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    </div>
                  </div>
                  <div>
                    <input
                      id="district"
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="District"
                      className="w-full bg-stone-50 text-slate-900 text-xs sm:text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl px-3 py-2 placeholder:text-slate-400 focus:outline-none transition"
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {!isRegister && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="identity">
              {isPartner ? 'Partner Email or Mobile' : 'Email or Mobile Number'}
            </label>
            <div className="relative">
              <input
                id="identity"
                name="login_identity_field"
                type="text"
                required
                autoComplete="off"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={isPartner ? 'partner@business.com or +91 98765 43210' : 'name@example.com or +91 98765 43210'}
                className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
              />
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-slate-700" htmlFor="password">
              Password
            </label>
            {!isRegister && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRequestLoginOtp}
                  className="text-xs text-emerald-800 hover:text-emerald-950 font-bold transition cursor-pointer"
                >
                  Sign In with OTP
                </button>
                <span className="text-slate-300">•</span>
                <button
                  type="button"
                  onClick={switchToForgotPassword}
                  className="text-xs text-[#0f3d2e] hover:underline font-semibold transition cursor-pointer"
                >
                  Forgot?
                </button>
              </div>
            )}
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? 'Min 8 chars, 1 uppercase, 1 number' : 'Enter your password'}
              className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-10 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
            />
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {isRegister && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="confirmPassword">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
              />
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="w-4 h-4" />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-black text-xs sm:text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-sm transition-all duration-200 mt-2 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-98 whitespace-nowrap"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin text-white" />
              <span>Signing In…</span>
            </>
          ) : (
            <>
              <span>
                {isRegister
                  ? (isPartner ? 'Register Partner Portal' : 'Register & Verify')
                  : (isPartner ? 'Sign In to Partner Portal' : 'Sign In to Account')}
              </span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-4 pt-3 border-t border-stone-100">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="font-medium">Secure Encrypted Authentication</span>
      </div>

      <p className="text-xs text-slate-600 text-center mt-3 font-medium">
        {isRegister ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={switchToLogin}
              className="text-[#0f3d2e] hover:underline font-bold ml-0.5 cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          </>
        ) : (
          <>
            New to Discovery Uttarakhand?{' '}
            <button
              type="button"
              onClick={switchToRegister}
              className="text-[#0f3d2e] hover:underline font-bold ml-0.5 cursor-pointer whitespace-nowrap"
            >
              Register Now
            </button>
          </>
        )}
      </p>

      <div className="mt-4 pt-3 border-t border-stone-100 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#0f3d2e] transition-colors font-bold px-3.5 py-2 rounded-xl hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft size={13} className="shrink-0" />
          <span>Continue as Guest Explorer</span>
        </Link>
      </div>
    </>
  );
}
