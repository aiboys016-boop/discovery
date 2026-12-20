import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false, partnerOnly = false, requireVerifiedEmail = false }) {
  const { isAuthenticated, isLoading, currentUser, authCheckError, retryAuthCheck } = useAuth();
  const location = useLocation();
  if (isLoading) return <main className="min-h-screen grid place-items-center text-[#174837]">Checking your account…</main>;
  if (authCheckError) return <main className="min-h-screen grid place-items-center bg-[#fafaf6] p-6"><div role="alert" className="max-w-md rounded-xl bg-white border border-stone-200 p-8 text-center"><h1 className="text-2xl font-bold text-[#174837]">Unable to check your account</h1><p className="mt-3 text-sm text-stone-600">The account service could not be reached. Your session has not been confirmed. Check your connection and try again.</p><button type="button" className="mt-6 rounded-lg bg-[#174837] px-4 py-3 text-white" onClick={retryAuthCheck}>Try again</button><Link className="ml-4 text-emerald-800 underline" to="/">Home</Link></div></main>;
  if (!isAuthenticated) return <Navigate to={partnerOnly ? '/partner/login' : '/login'} state={{ from: location }} replace />;
  const permitted = (!adminOnly || currentUser?.role === 'admin') && (!partnerOnly || ['partner', 'admin'].includes(currentUser?.role));
  if (!permitted) return <main className="min-h-screen grid place-items-center bg-[#fafaf6] p-6"><div className="max-w-md rounded-xl bg-white border border-stone-200 p-8 text-center"><h1 className="text-2xl font-bold text-[#174837]">Access restricted</h1><p className="mt-3 text-sm text-stone-600">{partnerOnly ? 'This workspace is for registered partners. Register your business or sign in with the correct account.' : 'This page is available to authorized administrators only.'}</p><div className="flex flex-wrap justify-center gap-4 mt-6">{partnerOnly && <Link className="text-emerald-800 underline" to="/partner/onboarding">Register as a partner</Link>}<Link className="text-emerald-800 underline" to="/">Return home</Link></div></div></main>;
  if (requireVerifiedEmail && !currentUser?.isEmailVerified) return <main className="p-8">Please verify your email before continuing.</main>;
  return children;
}
