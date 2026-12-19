import React from 'react';
import {
  Sparkles, Compass, ShieldCheck, Loader2, ArrowRight,
  RefreshCw, Mail, Lock, Eye, EyeOff
} from 'lucide-react';

export function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
      <path
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
        fill="#34A853"
      />
      <path
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.92 0 12c0 2.08.45 3.85 1.24 5.42l4.04-3.15z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.93 6.72-4.93z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AuthHeroPanel() {
  return (
    <div className="hidden lg:flex lg:col-span-5 flex-col justify-between h-full min-h-[580px] p-8 rounded-3xl bg-gradient-to-br from-[#040e09] via-[#0f3d2e] to-[#081a13] text-white relative overflow-hidden shadow-2xl border border-emerald-500/20">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Discover Uttarakhand AI Portal</span>
        </div>

        <h2 className="text-3xl font-black tracking-tight leading-tight text-white mb-3">
          Sacred Trails, Verified Homestays &amp; 4x4 Mountain Rentals
        </h2>
        <p className="text-sm text-stone-300 leading-relaxed font-medium">
          Join over 45,000 travelers and local Pahadi hosts exploring Garhwal and Kumaon with real-time AMS safeguards and Web3 verified trust.
        </p>
      </div>

      <div className="relative z-10 space-y-3 my-6">
        <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-300 shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">Char Dham &amp; High Treks</h4>
            <p className="text-[11px] text-stone-300">Live corridor status, weather advisories &amp; route guidance.</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-300 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">Web3 Escrow &amp; Bank-Grade Security</h4>
            <p className="text-[11px] text-stone-300">Cryptographic OTP authentication, HTTP-only sessions &amp; verified reviews.</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-stone-400 font-medium">
        <span>Powered by Devbhoomi Himalayan Engine</span>
        <span className="text-emerald-400 font-bold">100% Encrypted</span>
      </div>
    </div>
  );
}

export function VerifyOtpStep({
  otpDestination,
  otpCode,
  setOtpCode,
  submitting,
  resendCooldown,
  onSubmit,
  onResendOtp,
  onChangeEmail,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 text-center">
        <span className="text-xs font-semibold text-emerald-900 block mb-1">
          Verification Code Sent To:
        </span>
        <span className="font-mono text-sm font-bold text-emerald-800 block">
          {otpDestination}
        </span>
      </div>

      <div>
        <label htmlFor="otpCodeInput" className="block text-xs font-bold text-slate-700 mb-1 text-center">
          Enter 6-Digit One-Time Password
        </label>
        <input
          id="otpCodeInput"
          type="text"
          maxLength={6}
          required
          autoFocus
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
          placeholder="••••••"
          className="w-full text-center font-mono text-2xl tracking-[10px] font-bold bg-stone-50 border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl py-3 text-slate-900 focus:outline-none transition"
        />
        <p className="text-[11px] text-slate-500 text-center mt-1.5">
          ⏱ Valid for 5 minutes • Maximum 5 verification attempts
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting || otpCode.length !== 6}
        className="w-full bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-black text-xs sm:text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin text-white" />
            <span>Verifying Code…</span>
          </>
        ) : (
          <>
            <span>Activate &amp; Continue</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
        <button
          type="button"
          onClick={onResendOtp}
          disabled={resendCooldown > 0}
          className="text-[#0f3d2e] hover:underline font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:no-underline"
        >
          <RefreshCw size={12} className={resendCooldown > 0 ? '' : 'text-emerald-700'} />
          <span>
            {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend Verification Code'}
          </span>
        </button>

        <button
          type="button"
          onClick={onChangeEmail}
          className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
        >
          Change Email
        </button>
      </div>
    </form>
  );
}

export function ForgotPasswordStep({
  forgotEmail,
  setForgotEmail,
  submitting,
  onSubmit,
  onBackToLogin,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="forgotEmailInput" className="block text-xs font-bold text-slate-700 mb-1">
          Registered Email Address
        </label>
        <div className="relative">
          <input
            id="forgotEmailInput"
            name="forgot_email_field"
            type="email"
            required
            autoComplete="off"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
          />
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Mail className="w-4 h-4" />
          </div>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          Enter your registered email. We will verify your account and send a 6-digit reset code.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-black text-xs sm:text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin text-white" />
            <span>Verifying &amp; Sending Code…</span>
          </>
        ) : (
          <>
            <span>Send Verification Code</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-xs text-[#0f3d2e] hover:underline font-bold cursor-pointer"
        >
          ← Back to Sign In
        </button>
      </div>
    </form>
  );
}

export function ResetPasswordStep({
  otpDestination,
  otpCode,
  setOtpCode,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  submitting,
  resendCooldown,
  onSubmit,
  onResendOtp,
  onBackToLogin,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-3.5">
      <div className="p-3 bg-emerald-50 rounded-xl text-xs text-emerald-800 font-medium">
        Enter the 6-digit code sent to <strong className="font-mono">{otpDestination}</strong> and choose your new password.
      </div>

      <div>
        <label htmlFor="resetOtpInput" className="block text-xs font-bold text-slate-700 mb-1">
          6-Digit Verification Code
        </label>
        <input
          id="resetOtpInput"
          name="reset_otp_field"
          type="text"
          maxLength={6}
          required
          autoComplete="off"
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
          placeholder="123456"
          className="w-full text-center font-mono text-xl tracking-[6px] font-bold bg-stone-50 border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl py-2.5 text-slate-900 focus:outline-none transition"
        />
      </div>

      <div>
        <label htmlFor="resetNewPassword" className="block text-xs font-bold text-slate-700 mb-1">
          New Password
        </label>
        <div className="relative">
          <input
            id="resetNewPassword"
            name="reset_new_password"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-10 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
          />
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Lock className="w-4 h-4" />
          </div>
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="resetConfirmPassword" className="block text-xs font-bold text-slate-700 mb-1">
          Confirm New Password
        </label>
        <div className="relative">
          <input
            id="resetConfirmPassword"
            name="reset_confirm_password"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            className="w-full bg-stone-50 text-slate-900 text-sm font-medium border border-stone-200 focus:bg-white focus:border-[#0f3d2e] focus:ring-2 focus:ring-[#0f3d2e]/20 rounded-xl pl-10 pr-3 py-2.5 placeholder:text-slate-400 focus:outline-none transition"
          />
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Lock className="w-4 h-4" />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-black text-xs sm:text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin text-white" />
            <span>Updating Password…</span>
          </>
        ) : (
          <>
            <span>Update Password &amp; Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
        <button
          type="button"
          onClick={onResendOtp}
          disabled={resendCooldown > 0}
          className="text-[#0f3d2e] hover:underline font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:no-underline"
        >
          <RefreshCw size={12} className={resendCooldown > 0 ? '' : 'text-emerald-700'} />
          <span>
            {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend Code'}
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToLogin}
          className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
        >
          Back to Sign In
        </button>
      </div>
    </form>
  );
}
