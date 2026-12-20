import LoginPage from '../LoginPage';

// One maintained sign-in/recovery flow for both entry points.
export default function PartnerLoginPage() {
  return <LoginPage initialMode="partner" />;
}
