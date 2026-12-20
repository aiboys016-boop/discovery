import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Home, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { promptGoogleSignIn } from '../utils/googleAuth';
import { canGoBackInApp } from '../utils/navigationHistory';
import {
  AuthHeroPanel,
  VerifyOtpStep,
  ForgotPasswordStep,
  ResetPasswordStep,
} from '../components/auth/AuthStepPanels';
import AuthFormPanel from '../components/auth/AuthFormPanel';

export default function LoginPage({ initialMode = 'traveler' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    login, 
    loginWithGoogle, 
    register, 
    registerPartnerAccount, 
    verifyOtp, 
    resendOtp, 
    forgotPassword, 
    resetPassword 
  } = useAuth();

  // Mode: 'traveler' | 'partner'
  const [accountMode, setAccountMode] = useState(initialMode);
  // Partner sub-role: 'homestay' | 'rental' | 'guide'
  const [partnerSubRole, setPartnerSubRole] = useState('homestay');

  // Step state: 'auth' | 'verify_otp' | 'forgot_password' | 'reset_password'
  const [authStep, setAuthStep] = useState('auth');
  const [isRegister, setIsRegister] = useState(false);

  // Form Fields
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  // OTP State
  const [otpCode, setOtpCode] = useState('');
  const [otpDestination, setOtpDestination] = useState('');
  const [otpPurpose, setOtpPurpose] = useState('signup');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Status & Feedback
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');

  // Clear inputs on initial mount so old cached/autofilled credentials do not persist
  useEffect(() => {
    setIdentifier('');
    setEmail('');
    setFullName('');
    setMobile('');
    setPassword('');
    setConfirmPassword('');
    setOtpCode('');
    setForgotEmail('');
    setErrorMessage('');
    setSuccessNotice('');
  }, []);

  const switchToRegister = () => {
    setIsRegister(true);
    setIdentifier('');
    setEmail('');
    setFullName('');
    setMobile('');
    setPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setSuccessNotice('');
  };

  const switchToLogin = () => {
    setIsRegister(false);
    setAuthStep('auth');
    setIdentifier('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setSuccessNotice('');
  };

  const switchToForgotPassword = () => {
    setAuthStep('forgot_password');
    setForgotEmail('');
    setOtpCode('');
    setPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setSuccessNotice('');
  };

  // 60-Second Cooldown Timer for OTP Resend
  useEffect(() => {
    let interval = null;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCooldown]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsDetectingGps(false);
        const { latitude, longitude } = pos.coords;
        setCoordinates([longitude, latitude]);
      },
      (err) => {
        setIsDetectingGps(false);
        console.warn('Geolocation denied or timed out:', err.message);
      },
      { timeout: 8000 }
    );
  };

  const isPartner = accountMode === 'partner';
  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const from = location.state?.from;
  const candidateRedirect = redirectParam || (from?.pathname ? `${from.pathname}${from.search || ''}${from.hash || ''}` : '');
  const redirectPath = candidateRedirect && /^\/(?!\/)/.test(candidateRedirect) ? candidateRedirect : (isPartner ? '/partner' : '/profile');

  // Real Google OAuth 2.0 & One-Tap Authentication Handler
  const handleGoogleAuth = async () => {
    setSubmitting(true);
    setErrorMessage('');
    setSuccessNotice('');
    try {
      const authResult = await promptGoogleSignIn();
      if (authResult?.error) {
        if (authResult.error === 'popup_closed_by_user' || authResult.error === 'access_denied') {
          return;
        }
        setErrorMessage(`Google Sign-In: ${authResult.error}`);
        return;
      }
      const { credential } = authResult;
      if (!credential) return;

      // Only the backend can establish a session after validating the credential.

      const res = await loginWithGoogle({
        credential,
        role: isPartner ? 'partner' : 'user',
      });
      if (res?.success) {
        navigate(isPartner ? '/partner' : redirectPath);
      } else {
        setErrorMessage(res?.message || 'Google Sign-In failed.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Google Sign-In failed. Please try with email.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Sign In / Registration Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    setSubmitting(true);
    try {
      if (isRegister) {
        // Registration validation
        const targetEmail = email.trim().toLowerCase();
        if (!fullName.trim() || !targetEmail || !password.trim()) {
          setErrorMessage('Please fill in your name, email, and password.');
          setSubmitting(false);
          return;
        }

        if (password !== confirmPassword) {
          setErrorMessage('Password and confirm password do not match.');
          setSubmitting(false);
          return;
        }

        let res;
        if (isPartner) {
          let partnerType = 'Homestay';
          if (partnerSubRole === 'guide') partnerType = 'TourOperator';
          if (partnerSubRole === 'rental') partnerType = 'VehicleRental';

          res = await registerPartnerAccount({
            name: fullName.trim(),
            businessName: `${fullName.trim()}'s ${partnerSubRole === 'rental' ? 'Fleet' : partnerSubRole === 'guide' ? 'Expeditions' : 'Homestay'}`,
            email: targetEmail,
            mobile: mobile.trim() || undefined,
            password,
            confirmPassword,
            partnerType,
          });
        } else {
          res = await register({
            name: fullName.trim(),
            email: targetEmail,
            mobile: mobile.trim() || undefined,
            password,
            confirmPassword,
            location: (city || district || coordinates) ? {
              city: city.trim(),
              district: district.trim(),
              state: 'Uttarakhand',
              country: 'India',
              coordinates: coordinates || undefined
            } : undefined
          });
        }

        if (res?.requiresVerification) {
          setOtpDestination(res.email || targetEmail);
          setOtpPurpose('signup');
          setResendCooldown(60);
          setAuthStep('verify_otp');
          setOtpCode('');
          if (res.devOtp) {
            setSuccessNotice(`Account created! (Verification Code: ${res.devOtp})`);
          } else if (res.emailDispatched === false) {
            setErrorMessage(res.otpError || res.message || 'Account created, but verification email failed to send. Please try Resend OTP.');
          } else {
            setSuccessNotice('Account created! A 6-digit verification code has been dispatched to your email.');
          }
          return;
        }

        if (res?.success) {
          navigate(isPartner ? '/partner' : redirectPath);
          return;
        } else {
          setErrorMessage(res?.message || 'Registration failed.');
        }
      } else {
        // Login Flow
        if (!identifier.trim() || !password.trim()) {
          setErrorMessage('Please provide your email/phone and password.');
          setSubmitting(false);
          return;
        }

        const res = await login({
          identifier: identifier.trim(),
          password: password.trim(),
        });

        if (res?.requiresVerification) {
          setOtpDestination(res.email || identifier.trim());
          setOtpPurpose('signup');
          setResendCooldown(60);
          setAuthStep('verify_otp');
          if (res.devOtp) {
            setSuccessNotice(`Account not yet verified. (Verification Code: ${res.devOtp})`);
          } else if (res.emailDispatched === false) {
            setErrorMessage(res.otpError || res.message || 'Account not verified, and email delivery failed. Please try Resend OTP.');
          } else {
            setSuccessNotice('Account not yet verified. A fresh OTP code has been dispatched to your email.');
          }
          return;
        }

        if (res?.success) {
          const userRole = res.user?.role;
          if (userRole === 'partner') {
            navigate('/partner');
          } else if (userRole === 'admin') {
            navigate('/admin');
          } else {
            navigate(redirectPath || '/profile');
          }
        } else {
          setErrorMessage(res?.message || 'Login failed. Please verify your credentials.');
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication error. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit OTP Verification
  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyOtp({
        destination: otpDestination,
        otp: otpCode.trim(),
        purpose: otpPurpose,
      });

      if (res?.success && res.data?.token) {
        setSuccessNotice('Verification successful. Opening your account…');
        const userRole = res.data?.role || res.data?.user?.role;
        setTimeout(() => {
          if (isPartner || userRole === 'partner') {
            navigate('/partner');
          } else if (userRole === 'admin') {
            navigate('/admin');
          } else {
            navigate(redirectPath || '/profile');
          }
        }, 500);
      } else {
        setErrorMessage(res?.success ? 'Verification completed, but a sign-in session was not created. Please sign in with your password.' : (res?.message || 'Verification failed. Please check your OTP.'));
      }
    } catch (err) {
      setErrorMessage(err.message || 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Request Direct One-Time Passcode Login
  const handleRequestLoginOtp = async () => {
    const target = identifier.trim().toLowerCase();
    if (!target) {
      setErrorMessage('Please enter your email or mobile number first.');
      return;
    }
    setErrorMessage('');
    setSuccessNotice('');
    setSubmitting(true);
    try {
      const res = await resendOtp({
        destination: target,
        purpose: 'login',
      });
      if (res?.success) {
        setOtpDestination(target);
        setOtpPurpose('login');
        setResendCooldown(60);
        setAuthStep('verify_otp');
        setOtpCode('');
        setSuccessNotice(
          res.data?.devOtp
            ? `One-time login passcode dispatched! (Dev Code: ${res.data.devOtp})`
            : `One-time login passcode dispatched to ${target}. Enter it to sign in.`
        );
      } else {
        setErrorMessage(res?.message || 'Failed to dispatch login OTP.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to dispatch login OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  // Resend OTP Code
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setErrorMessage('');
    setSuccessNotice('');

    try {
      const res = await resendOtp({
        destination: otpDestination,
        purpose: otpPurpose,
      });

      if (res?.success) {
        setResendCooldown(60);
        setOtpCode('');
        setSuccessNotice(
          res.data?.devOtp
            ? `New verification code: ${res.data.devOtp}`
            : 'New verification code sent to your email.'
        );
      } else {
        setErrorMessage(res?.message || 'Failed to resend code.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to resend code.');
    }
  };

  // Initiate Forgot Password
  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    const target = forgotEmail.trim().toLowerCase();
    if (!target) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPassword({ email: target });
      if (res?.success) {
        setOtpDestination(target);
        setOtpPurpose('forgot-password');
        setResendCooldown(60);
        setOtpCode('');
        setPassword('');
        setConfirmPassword('');
        setAuthStep('reset_password');
        setSuccessNotice(res.message || 'A 6-digit password reset code has been sent to your email.');
      } else {
        setErrorMessage(res?.message || 'This email is not registered in our database.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Complete Password Reset
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setErrorMessage('Please enter the 6-digit code received in your email.');
      return;
    }

    if (!password.trim() || password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('New password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPassword({
        email: otpDestination,
        otp: otpCode.trim(),
        newPassword: password,
        confirmPassword,
      });

      if (res?.success) {
        setSuccessNotice('Password reset successfully! You can now log in.');
        setTimeout(() => {
          setAuthStep('auth');
          setIsRegister(false);
          setIdentifier(otpDestination);
          setPassword('');
          setConfirmPassword('');
          setOtpCode('');
        }, 1200);
      } else {
        setErrorMessage(res?.message || 'Password reset failed. Please check your verification code.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7] text-slate-800 font-sans overflow-x-hidden selection:bg-emerald-500 selection:text-white">
      
      {/* ── 1. Top Navigation Bar ───────────────────────────────────────── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex items-center justify-between z-30">
        <button
          type="button"
          onClick={() => {
            if (authStep !== 'auth') {
              setAuthStep('auth');
              setErrorMessage('');
              setSuccessNotice('');
            } else if (canGoBackInApp(window.history.state)) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 text-xs font-bold transition-all shadow-xs hover:border-stone-400 cursor-pointer active:scale-95 whitespace-nowrap"
        >
          <ArrowLeft size={15} className="text-stone-700 shrink-0" />
          <span>{authStep !== 'auth' ? 'Back to Sign In' : 'Back'}</span>
        </button>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-900/10 hover:bg-emerald-900/20 text-[#0f3d2e] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Home size={14} className="shrink-0" />
          <span>Home</span>
        </Link>
      </div>

      {/* ── 2. Split Screen Main Layout ────────────────────────── */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 items-center gap-8 pb-12 sm:pb-16">
        
        {/* Left Column: Visual Brand Hero (Hidden on Mobile, Visible on Desktop lg:col-span-5) */}
        <AuthHeroPanel />

        {/* Right Column: Clean Authentication Card (lg:col-span-7) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center w-full">
          <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200/90 shadow-xl p-6 sm:p-8 relative">
            
            {/* Header Title */}
            <div className="text-center flex flex-col items-center mb-5">
              <img
                src="/logo.png"
                alt="Discovery Uttarakhand"
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-2xl shadow-sm mb-2 border border-emerald-900/10 bg-white shrink-0"
              />

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {authStep === 'verify_otp'
                  ? 'Verify 6-Digit OTP'
                  : authStep === 'forgot_password'
                  ? 'Forgot Password'
                  : authStep === 'reset_password'
                  ? 'Set New Password'
                  : isRegister 
                  ? (isPartner ? 'Partner Onboarding' : 'Create Yatri Account') 
                  : (isPartner ? 'Partner sign in' : 'Welcome back')}
              </h1>

              <p className="text-xs text-slate-500 mt-1 font-medium max-w-xs">
                {authStep === 'verify_otp'
                  ? `Enter the 6-digit verification code sent to ${otpDestination}`
                  : authStep === 'forgot_password'
                  ? 'Enter your registered email to receive a password reset code.'
                  : authStep === 'reset_password'
                  ? 'Enter the code and create a secure new password.'
                  : isPartner 
                  ? 'Manage your homestays, rental fleet, and guest bookings.' 
                  : 'Sign in to access your account and explore Uttarakhand.'}
              </p>
            </div>

            {authStep === 'auth' && !isRegister && <p className="mb-4 rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs leading-relaxed text-stone-600">Travelers and administrators sign in here. Select Partner below for a partner account. Admin access requires an authorized admin account.</p>}

            {/* Success / Error Banners */}
            {successNotice && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                <span>{successNotice}</span>
              </div>
            )}

            {errorMessage && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-fadeIn">
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* ── VIEW A: VERIFY OTP SCREEN ── */}
            {authStep === 'verify_otp' && (
              <VerifyOtpStep
                otpDestination={otpDestination}
                otpCode={otpCode}
                setOtpCode={setOtpCode}
                submitting={submitting}
                resendCooldown={resendCooldown}
                onSubmit={handleVerifyOtpSubmit}
                onResendOtp={handleResendOtp}
                onChangeEmail={() => {
                  setAuthStep('auth');
                  setErrorMessage('');
                }}
              />
            )}

            {/* ── VIEW B: FORGOT PASSWORD SCREEN ── */}
            {authStep === 'forgot_password' && (
              <ForgotPasswordStep
                forgotEmail={forgotEmail}
                setForgotEmail={setForgotEmail}
                submitting={submitting}
                onSubmit={handleForgotPasswordSubmit}
                onBackToLogin={switchToLogin}
              />
            )}

            {/* ── VIEW C: RESET PASSWORD SCREEN ── */}
            {authStep === 'reset_password' && (
              <ResetPasswordStep
                otpDestination={otpDestination}
                otpCode={otpCode}
                setOtpCode={setOtpCode}
                password={password}
                setPassword={setPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                submitting={submitting}
                resendCooldown={resendCooldown}
                onSubmit={handleResetPasswordSubmit}
                onResendOtp={handleResendOtp}
                onBackToLogin={switchToLogin}
              />
            )}

            {/* ── VIEW D: STANDARD SIGN IN & SIGN UP ── */}
            {authStep === 'auth' && (
              <AuthFormPanel
                accountMode={accountMode}
                setAccountMode={setAccountMode}
                partnerSubRole={partnerSubRole}
                setPartnerSubRole={setPartnerSubRole}
                isPartner={isPartner}
                isRegister={isRegister}
                submitting={submitting}
                handleGoogleAuth={handleGoogleAuth}
                handleSubmit={handleSubmit}
                fullName={fullName}
                setFullName={setFullName}
                email={email}
                setEmail={setEmail}
                mobile={mobile}
                setMobile={setMobile}
                city={city}
                setCity={setCity}
                district={district}
                setDistrict={setDistrict}
                handleDetectGps={handleDetectGps}
                isDetectingGps={isDetectingGps}
                identifier={identifier}
                setIdentifier={setIdentifier}
                password={password}
                setPassword={setPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                handleRequestLoginOtp={handleRequestLoginOtp}
                switchToForgotPassword={switchToForgotPassword}
                switchToLogin={switchToLogin}
                switchToRegister={switchToRegister}
                setErrorMessage={setErrorMessage}
              />
            )}

          </div>
        </div>

      </main>

    </div>
  );
}
