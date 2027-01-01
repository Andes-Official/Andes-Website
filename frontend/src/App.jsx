import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useLayoutEffect, Suspense, lazy } from "react";
import './App.css';
import MyFooter from './components/MyFooter';
import DashboardLayout from "./components/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastContainer } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';
import MobileStickyBtn from "./components/MobileStickyBtn";
import AiChatWidget from "./components/AiChatWidget";
import RouteAnalyticsTracker from "./components/RouteAnalyticsTracker";
import PageLoader from './components/common/PageLoader';
import ErrorBoundary from './components/common/ErrorBoundary';
import WinterSnowfallCanvas from "./components/holiday/WinterSnowfallCanvas";
import HolidayToggle from "./components/holiday/HolidayToggle";
import HolidayLights from "./components/holiday/HolidayLights";
import SleighFlyby from "./components/holiday/SleighFlyby";
import NewYearSparklesCanvas from "./components/holiday/NewYearSparklesCanvas";
import NewYearFireworks from "./components/holiday/NewYearFireworks";
import NewYearGlobeEasterEgg from "./components/holiday/NewYearGlobeEasterEgg";

// Core top-bar public pages imported eagerly so switching nav tabs never suspends or flashes a loader
import LandingPage from "./pages/LandingPage";
import NewServicePage from "./pages/NewServicePage";
import Working from "./pages/Working";
import AndesAssured from "./pages/AndesAssured";
import AboutPage from "./pages/AboutPage";
import ContactUs from "./pages/ContactUs";
import SmartQrRedirect from "./pages/SmartQrRedirect";
import AndesPassPage from "./pages/AndesPassPage";
const PuneLocalSeoPage = lazy(() => import("./pages/PuneLocalSeoPage"));

// Secondary, legal, checkout & logged-in dashboard pages stay code-split
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const PrivacyPolicy = lazy(() => import("./pages/privacypolicy"));
const DownloadPage = lazy(() => import("./pages/DownloadPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const WalletPage = lazy(() => import("./pages/WalletPage"));
const OffersReferralsPage = lazy(() => import("./pages/OffersReferralsPage"));
const SubscriptionsPage = lazy(() => import("./pages/SubscriptionsPage"));
const DashboardPassPage = lazy(() => import("./pages/DashboardPassPage"));
const HostelOrdersPage = lazy(() => import("./pages/HostelOrdersPage"));
const ComplaintsPage = lazy(() => import("./pages/ComplaintsPage"));
const Profile = lazy(() => import("./pages/Profile"));
const SignUp = lazy(() => import("./pages/SignUp"));
const Login = lazy(() => import("./pages/Login"));
const OrderPlacement = lazy(() => import("./pages/OrderPlacement"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Calculator = lazy(() => import("./pages/Calculator"));
const TeamOrderSummary = lazy(() => import("./pages/TeamOrderSummary"));

function App() {
  const location = useLocation();

  // Snap to top BEFORE browser paint on route navigation so navbar & hero never flash stale scroll state
  useLayoutEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname, location.search, location.hash]);

  const toastPortal = (
    <ToastContainer
      position="bottom-center"
      autoClose={2600}
      hideProgressBar
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
    />
  );

  if (location.pathname.startsWith('/dashboard')) {
    return (
      <>
        <RouteAnalyticsTracker />
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="orders" element={<MyOrders />} />
                <Route path="wallet" element={<WalletPage />} />
                <Route path="offers" element={<OffersReferralsPage />} />
                <Route path="pass" element={<DashboardPassPage />} />
                <Route path="subscriptions" element={<SubscriptionsPage />} />
                <Route path="hostel" element={<HostelOrdersPage />} />
                <Route path="complaints" element={<ComplaintsPage />} />
                <Route path="profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </ErrorBoundary>
        {toastPortal}
        <AiChatWidget />
        <WinterSnowfallCanvas />
        <SleighFlyby />
        <NewYearSparklesCanvas />
        <NewYearFireworks />
        <NewYearGlobeEasterEgg />
      </>
    );
  }

  if (location.pathname === '/qr' || location.pathname.startsWith('/qr/') || location.pathname === '/go') {
    return (
      <>
        <RouteAnalyticsTracker />
        <Routes>
          <Route path="/qr" element={<SmartQrRedirect />} />
          <Route path="/qr/:campaign" element={<SmartQrRedirect />} />
          <Route path="/go" element={<SmartQrRedirect />} />
        </Routes>
      </>
    );
  }

  if (location.pathname === '/cococalculator') {
    return (
      <>
        <RouteAnalyticsTracker />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/cococalculator" element={<Calculator />} />
          </Routes>
        </Suspense>
        {toastPortal}
        <AiChatWidget />
        <WinterSnowfallCanvas />
        <SleighFlyby />
        <NewYearSparklesCanvas />
        <NewYearFireworks />
        <NewYearGlobeEasterEgg />
        <HolidayToggle />
      </>
    );
  }

  if (location.pathname === '/team/order-summary') {
    return (
      <>
        <RouteAnalyticsTracker />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/team/order-summary"
              element={
                <ProtectedRoute>
                  <TeamOrderSummary />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
        {toastPortal}
        <AiChatWidget />
        <WinterSnowfallCanvas />
        <SleighFlyby />
        <NewYearSparklesCanvas />
        <NewYearFireworks />
        <NewYearGlobeEasterEgg />
        <HolidayToggle />
      </>
    );
  }

  return (
    <>
      <RouteAnalyticsTracker />
      <Navbar />
      <div className="relative flex flex-col min-h-screen">
        <div className="absolute top-[58px] md:top-[70px] left-0 right-0 z-[35] pointer-events-none">
          <HolidayLights />
        </div>
        <div className="flex-grow">
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/about/interns" element={<AboutPage />} />
                <Route path="/about/interns/:personSlug" element={<AboutPage />} />
                <Route path="/about/rezonna" element={<AboutPage />} />
                <Route path="/about/:personSlug" element={<AboutPage />} />
                <Route path="/how-it-works" element={<Working />} />
                <Route path="/working" element={<Navigate to="/how-it-works" replace />} />
                <Route path="/terms" element={<Navigate to="/other" replace />} />
                <Route path="/andes-assured" element={<AndesAssured />} />
                <Route path="/pass" element={<AndesPassPage />} />
                <Route path="/other" element={<TermsAndConditions />} />
                <Route path="/privacypolicy" element={<PrivacyPolicy />} />
                <Route path="/download" element={<DownloadPage />} />
                <Route path="/services" element={<NewServicePage />} />
                <Route path="/contact" element={<ContactUs />} />
          <Route path="/laundry-in-kothrud" element={<PuneLocalSeoPage routePath="/laundry-in-kothrud" />} />
          <Route path="/laundry-in-karve-nagar" element={<PuneLocalSeoPage routePath="/laundry-in-karve-nagar" />} />
          <Route path="/laundry-in-bavdhan" element={<PuneLocalSeoPage routePath="/laundry-in-bavdhan" />} />
          <Route path="/laundry-in-shivaji-nagar" element={<PuneLocalSeoPage routePath="/laundry-in-shivaji-nagar" />} />
          <Route path="/laundry-in-nanded-city" element={<PuneLocalSeoPage routePath="/laundry-in-nanded-city" />} />
          <Route path="/dry-cleaning-in-pune" element={<PuneLocalSeoPage routePath="/dry-cleaning-in-pune" />} />
          <Route path="/shoe-care-in-pune" element={<PuneLocalSeoPage routePath="/shoe-care-in-pune" />} />
                <Route path="/cococalculator" element={<Calculator />} />

                {/* Public Auth & Checkout Routes */}
                <Route path="/signup" element={<SignUp />} />
                <Route path="/login" element={<Login />} />
                <Route path="/order" element={<OrderPlacement />} />
                <Route path="/order-confirmation" element={<OrderConfirmation />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </div>
        <MyFooter />
      </div>

      {toastPortal}
      <AiChatWidget />
      <MobileStickyBtn />
      <WinterSnowfallCanvas />
      <SleighFlyby />
      <NewYearSparklesCanvas />
      <NewYearFireworks />
      <NewYearGlobeEasterEgg />
      <HolidayToggle />
    </>
  );
}

export default App;
