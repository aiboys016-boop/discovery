import { TravelAreaProvider } from './context/TravelAreaContext';
import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import TravelChat from './components/chat/TravelChat';
import Home from './pages/Home';
import NotFoundPage from './pages/NotFoundPage';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { LanguageProvider } from './context/LanguageContext';
import { LocationProvider } from './context/LocationContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import AddToTripModal from './components/planner/AddToTripModal';
import AuthPrompt from './components/auth/AuthPrompt';
import GlobalToast from './components/common/GlobalToast';
import SOSActiveBanner from './components/sos/SOSActiveBanner';
import ScrollToTop from './components/common/ScrollToTop';

// Route-level code splitting (keeps initial Home bundle lean)
const Rentals = lazy(() => import('./pages/Rentals'));
const Stays = lazy(() => import('./pages/Stays'));
const Spiritual = lazy(() => import('./pages/Spiritual'));
const Culture = lazy(() => import('./pages/Culture'));
const Activities = lazy(() => import('./pages/Activities'));
const Guides = lazy(() => import('./pages/Guides'));
const MapPage = lazy(() => import('./pages/Map'));
const TripPlanner = lazy(() => import('./pages/TripPlanner'));
const DestinationDetails = lazy(() => import('./pages/DestinationDetails'));
const GuideProfilePage = lazy(() => import('./pages/GuideProfilePage'));
const DetailPage = lazy(() => import('./pages/DetailPage'));
const CopilotPage = lazy(() => import('./pages/CopilotPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const VerificationProofPage = lazy(() => import('./pages/VerificationProofPage'));
const EmergencyUnavailablePage = lazy(() => import('./pages/EmergencyUnavailablePage'));
const FeatureUnavailablePage = lazy(() => import('./pages/FeatureUnavailablePage'));
const VerifiedReviewPage = lazy(() => import('./pages/ReviewUnavailablePage'));
const PartnerDashboardPage = lazy(() => import('./pages/partner/PartnerDashboardPage'));
const PartnerLoginPage = lazy(() => import('./pages/partner/PartnerLoginPage'));
const PartnerOnboardingPage = lazy(() => import('./pages/partner/PartnerOnboardingPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminBookings = lazy(() => import('./pages/AdminBookings'));
const AdminPartners = lazy(() => import('./pages/AdminPartners'));
const AdminReviews = lazy(() => import('./pages/AdminReviews'));
const AdminVerification = lazy(() => import('./pages/AdminVerification'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminManagement = lazy(() => import('./pages/AdminManagement'));

const RouteLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#fdfbf7] text-[#0f3d2e] text-sm font-semibold">
    Loading Discovery Uttarakhand…
  </div>
);

function App() {
  const routerBasename = import.meta.env.BASE_URL || '/';

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <LocationProvider>
        <TravelAreaProvider>
          <AuthProvider>
          <FavoritesProvider>
            <CartProvider>
              <Router basename={routerBasename}>
                <ScrollToTop />
                <SOSActiveBanner />
                <ErrorBoundary fallback={null}>
                  <AddToTripModal />
                </ErrorBoundary>
                <AuthPrompt />
                <GlobalToast />
                <TravelChat />

                <Suspense fallback={<RouteLoader />}>
                <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Home />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/rentals" element={<Rentals />} />
              <Route path="/stays" element={<Stays />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout/:type/:id" element={<CheckoutPage />} />
              <Route path="/spiritual" element={<Spiritual />} />
              <Route path="/culture" element={<Culture />} />
              <Route path="/activities" element={<Activities />} />
              <Route path="/guides" element={<Guides />} />
              <Route path="/guides/:slug" element={<GuideProfilePage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/guide" element={<EmergencyUnavailablePage />} />
              <Route path="/live/:tripId" element={<EmergencyUnavailablePage />} />
              <Route path="/admin/live/:tripId" element={<ProtectedRoute adminOnly><EmergencyUnavailablePage /></ProtectedRoute>} />
              <Route path="/rescue-ops" element={<EmergencyUnavailablePage />} />
              <Route path="/admin/rescue-ops" element={<ProtectedRoute adminOnly><EmergencyUnavailablePage /></ProtectedRoute>} />
              <Route path="/trekker" element={<EmergencyUnavailablePage />} />
              <Route path="/trip-planner" element={<TripPlanner />} />
              <Route path="/planner" element={<TripPlanner />} />
              <Route path="/review/:tripId" element={<VerifiedReviewPage />} />
              <Route path="/review" element={<VerifiedReviewPage />} />
              <Route path="/reviews" element={<VerifiedReviewPage defaultView="feed" />} />
              <Route path="/copilot" element={<CopilotPage />} />
              <Route path="/innovations" element={<FeatureUnavailablePage feature="showcase" />} />
              <Route path="/features" element={<FeatureUnavailablePage feature="showcase" />} />
              <Route path="/audit" element={<FeatureUnavailablePage feature="audit" />} />
              <Route path="/system-health" element={<FeatureUnavailablePage feature="audit" />} />
              <Route path="/my-trip/:tripId" element={<FeatureUnavailablePage feature="legacyTrip" />} />
              <Route path="/my-trip" element={<FeatureUnavailablePage feature="legacyTrip" />} />
              <Route path="/verify/listing/:id" element={<VerificationProofPage />} />
              <Route path="/verify/vehicle/:vehicleNumber" element={<VerificationProofPage />} />
              <Route path="/destinations" element={<Navigate to="/" replace />} />
              <Route path="/destinations/:slug" element={<DestinationDetails />} />
              <Route path="/:category/:slug" element={<DetailPage />} />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/partner/login" element={<PartnerLoginPage />} />
              <Route path="/partner/register" element={<Navigate to="/partner/onboarding" replace />} />
              <Route path="/partner/onboarding" element={<PartnerOnboardingPage />} />
              <Route path="/partner/services" element={<Navigate to="/partner/listings" replace />} />
              <Route path="/partner/business" element={<Navigate to="/partner/profile" replace />} />
              <Route path="/partner" element={
                <ProtectedRoute partnerOnly={true}>
                  <PartnerDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/partner/:tab" element={
                <ProtectedRoute partnerOnly={true}>
                  <PartnerDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/partner/*" element={
                <ProtectedRoute partnerOnly={true}>
                  <PartnerDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/bookings" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminBookings />
                </ProtectedRoute>
              } />
              <Route path="/admin/reviews" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminReviews />
                </ProtectedRoute>
              } />
              <Route path="/admin/partners" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminPartners />
                </ProtectedRoute>
              } />
              <Route path="/admin/verification" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminVerification />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminUsers />
                </ProtectedRoute>
              } />
              <Route path="/admin/:type" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminManagement />
                </ProtectedRoute>
              } />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
                </Suspense>
          </Router>
        </CartProvider>
      </FavoritesProvider>
    </AuthProvider>
  </TravelAreaProvider>
  </LocationProvider>
</LanguageProvider>
</ErrorBoundary>
);
}

export default App;
