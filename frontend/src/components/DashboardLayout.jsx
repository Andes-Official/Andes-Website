import React, { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import { getActiveSubscriptionSummary } from '../services/subscriptionService';
import { getActivePassSummary } from '../services/passService';
import { getTierTheme } from '../utils/tierTheme';
import { toast } from 'react-toastify';
import { FcGoogle } from 'react-icons/fc';
import AndesLogo from './AndesLogo';
import UserAvatar from './UserAvatar';
import ConfirmModal from './common/ConfirmModal';
import { HolidayNavButton } from './holiday/HolidayToggle';
import {
  FaHome,
  FaBoxOpen,
  FaWallet,
  FaTags,
  FaCrown,
  FaBuilding,
  FaLifeRing,
  FaUser,
  FaSignOutAlt,
  FaPlus,
  FaBars,
  FaTimes,
  FaShoppingBag,
  FaApple,
  FaBolt,
} from 'react-icons/fa';

const isHostelResident = (user) => {
  if (!user) return false;
  if (user.isMitwpu === true) return true;
  if (user.hostelProfile && (user.hostelProfile.hostel || user.hostelProfile.room)) return true;
  if (String(user.email || '').toLowerCase().endsWith('@mitwpu.edu.in')) return true;
  return false;
};

const DashboardLayout = () => {
  const { logout, currentUser, linkGoogleAccount, linkAppleAccount } = useAuth();
  const { totalItems } = useOrder();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [dismissedLinkBanner, setDismissedLinkBanner] = useState(false);
  const [linkingSocial, setLinkingSocial] = useState(false);

  const handleQuickLink = async (provider) => {
    if (linkingSocial) return;
    setLinkingSocial(true);
    try {
      const res = provider === 'apple' ? await linkAppleAccount() : await linkGoogleAccount();
      toast.success(
        res?.merged
          ? `Account synced and ${provider === 'apple' ? 'Apple' : 'Google'} linked!`
          : `${provider === 'apple' ? 'Apple' : 'Google'} account connected!`
      );
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        toast.error(
          err?.code === 'auth/operation-not-allowed'
            ? 'Apple Sign-In is not enabled for web yet.'
            : err?.message || 'Could not link account.'
        );
      }
    } finally {
      setLinkingSocial(false);
    }
  };

  const showHostelTab = isHostelResident(currentUser);
  const displayName = currentUser?.name || currentUser?.fullName || currentUser?.displayName || 'Customer';
  const contactLine = currentUser?.mobile || currentUser?.email || '';
  const activeSub = useMemo(() => getActiveSubscriptionSummary(currentUser), [currentUser]);
  const activePass = useMemo(() => getActivePassSummary(currentUser), [currentUser]);
  const hasRealSub = Boolean(activeSub.active && activeSub.kind !== 'perks');
  const tierTheme = hasRealSub ? getTierTheme(activeSub) : null;

  // Offset Intercom launcher on mobile so it never overlaps the bottom navigation bar
  useEffect(() => {
    document.body.classList.add('andes-dashboard-active');
    return () => {
      document.body.classList.remove('andes-dashboard-active');
    };
  }, []);

  const navItems = [
    { path: '/dashboard', label: 'Overview', icon: FaHome, exact: true },
    { path: '/dashboard/orders', label: 'My orders', icon: FaBoxOpen },
    { path: '/dashboard/wallet', label: 'Wallet', icon: FaWallet },
    { path: '/dashboard/offers', label: 'Offers & referrals', icon: FaTags },
    { path: '/dashboard/pass', label: 'Andes Pass', icon: FaBolt },
    { path: '/dashboard/subscriptions', label: 'Subscriptions', icon: FaCrown },
    { path: '/dashboard/complaints', label: 'Help & issues', icon: FaLifeRing },
    { path: '/dashboard/profile', label: 'Profile & addresses', icon: FaUser },
  ];

  const mobileBottomItems = [
    { path: '/dashboard', label: 'Home', icon: FaHome, exact: true },
    { path: '/dashboard/orders', label: 'Orders', icon: FaBoxOpen },
    { path: '/dashboard/wallet', label: 'Wallet', icon: FaWallet },
    { path: '/dashboard/subscriptions', label: 'Subs', icon: FaCrown },
    { path: '/dashboard/profile', label: 'Profile', icon: FaUser },
  ];

  const isActive = (path, exact = false) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  const handleConfirmLogout = async () => {
    setLogoutModalOpen(false);
    setDrawerOpen(false);
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  return (
    <div className="holiday-winter-section min-h-[100dvh] bg-[#F7F5F0] text-[#081B33] font-sans flex">
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Mobile Sidebar Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-[#081B33]/40 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Desktop & Drawer Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-[100dvh] w-64 bg-[#FDFCFA] border-r border-[#E5E1D8] flex flex-col z-50 transition-transform duration-200 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header with real Andes logo */}
        <div className="relative h-16 px-5 border-b border-[#E5E1D8] flex items-center justify-between shrink-0">
          <Link
            to="/"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5"
          >
            <AndesLogo withWhiteBg interactive alt="Andes Laundry" className="h-8 w-8 rounded-lg border border-[#E5E1D8] p-1" />
            <span className="font-display font-bold text-lg text-[#081B33] tracking-tight">
              Andes
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="lg:hidden p-1.5 rounded-lg text-[#526071] hover:text-[#081B33] hover:bg-[#F1EEE7]"
          >
            <FaTimes size={15} />
          </button>
        </div>

        {/* User identity + Rank indicator + Quick CTA */}
        <div className="p-4 space-y-3 border-b border-[#E5E1D8]">
          <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] space-y-2.5">
            <div className="flex items-center gap-3">
              <Link
                to="/dashboard/profile"
                onClick={() => setDrawerOpen(false)}
                aria-label="Open profile picture settings"
                className="shrink-0"
              >
                <UserAvatar
                  user={currentUser}
                  sizeClass="w-9 h-9"
                  roundedClass="rounded-full"
                  textClass="text-sm"
                  className="ring-1 ring-[#E5E1D8] hover:ring-[#0A6FD8] transition-all"
                />
              </Link>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#081B33] truncate">{displayName}</p>
                <p className="text-[11.5px] text-[#526071] truncate">{contactLine}</p>
              </div>
            </div>
            {activePass.active && !activePass.inheritedFromEmployeeBenefit && (
              <Link
                to="/dashboard/pass"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#B7D6F7] bg-[#EAF4FF] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#0A4E9B] hover:opacity-90"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8] shrink-0" />
                  <span className="truncate">{activePass.label || 'Andes Pass'}</span>
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-wider opacity-80 shrink-0">
                  Pass
                </span>
              </Link>
            )}
            {tierTheme && (
              <Link
                to="/dashboard/subscriptions"
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-semibold transition-opacity hover:opacity-90 ${tierTheme.badge}`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tierTheme.badgeDot}`} />
                  <span className="truncate">{activeSub.label || tierTheme.shortName}</span>
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-wider opacity-80 shrink-0">
                  {activeSub.unlimited ? 'Unlimited' : tierTheme.shortName}
                </span>
              </Link>
            )}
          </div>

          <Link
            to="/services"
            onClick={() => setDrawerOpen(false)}
            className="relative inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] text-[#FDFCFA] font-semibold text-sm transition-colors"
          >
            <FaPlus size={11} />
            <span>{activeSub.unlimited ? 'Book ₹0 pickup' : 'Book pickup'}</span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Dashboard navigation" data-amp-section="dashboard_nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setDrawerOpen(false)}
                data-amp-event="Navigation Clicked"
                data-amp-tag={`dash_nav_${item.path.replace(/\W+/g, '_')}`}
                data-amp-label={item.label}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#081B33] text-[#FDFCFA] font-semibold'
                    : 'text-[#526071] hover:bg-[#F3F0E9] hover:text-[#081B33]'
                }`}
              >
                <Icon size={14} className={active ? 'text-[#FDFCFA]' : 'text-[#7C8896]'} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-[#E5E1D8] space-y-1">
          {totalItems > 0 && (
            <Link
              to="/order"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F3F0E9] text-[#081B33] text-xs font-semibold hover:bg-[#EAE5DB] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <FaShoppingBag size={12} /> View active cart
              </span>
              <span className="bg-[#081B33] text-white px-2 py-0.5 rounded-full text-[11px] tabular-nums">
                {totalItems}
              </span>
            </Link>
          )}
          <div className="flex items-center gap-2">
            <HolidayNavButton variant="sidebar" className="hidden lg:inline-flex" />
            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="flex flex-1 items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors"
            >
              <FaSignOutAlt size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#FDFCFA]/95 backdrop-blur-md border-b border-[#E5E1D8] px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 rounded-lg text-[#081B33] hover:bg-[#F1EEE7]"
            >
              <FaBars size={16} />
            </button>
            <Link to="/dashboard" className="flex items-center gap-2">
              <AndesLogo withWhiteBg interactive alt="Andes" className="h-7 w-7 rounded-md border border-[#E5E1D8] p-0.5" />
              <span className="font-display font-bold text-base text-[#081B33]">Andes</span>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <HolidayNavButton />
            <Link
              to="/dashboard/pass"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors active:scale-95 ${
                activePass.active && !activePass.inheritedFromEmployeeBenefit
                  ? 'bg-[#EAF4FF] border-[#B7D6F7] text-[#0A4E9B]'
                  : 'bg-[#F7F5F0] border-[#E5E1D8] text-[#081B33]'
              }`}
            >
              {activePass.active && !activePass.inheritedFromEmployeeBenefit && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8] shrink-0" />
              )}
              <span>Pass</span>
            </Link>
            <Link
              to="/order"
              aria-label="View cart"
              className="relative p-2 rounded-lg text-[#526071] hover:text-[#081B33]"
            >
              <FaShoppingBag size={16} />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#081B33] text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 bg-[#081B33] text-[#FDFCFA] text-xs font-semibold px-3 py-1.5 rounded-lg"
            >
              <FaPlus size={10} /> Book
            </Link>
          </div>
        </header>

        {/* Page Outlet — extra bottom padding on mobile for Bottom Nav */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pb-24 lg:pb-10">
          {currentUser?.needsEmailLink && !dismissedLinkBanner && (
            <div className="mb-6 rounded-2xl bg-white border border-[#D4E6FA] shadow-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#081B33]">
                  Connect your Google or Apple account
                </p>
                <p className="text-xs text-[#475569] mt-0.5">
                  Add a primary email so your receipts, web login, and iPhone/Android app stay in sync.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={linkingSocial}
                  onClick={() => handleQuickLink('google')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] transition-colors disabled:opacity-50"
                >
                  <FcGoogle className="text-base" />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  disabled={linkingSocial}
                  onClick={() => handleQuickLink('apple')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#081B33] hover:bg-black text-white text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <FaApple className="text-sm" />
                  <span>Apple</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedLinkBanner(true)}
                  aria-label="Dismiss"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <FaTimes size={11} />
                </button>
              </div>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile dashboard navigation"
        data-amp-section="dashboard_mobile_nav"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FDFCFA]/95 backdrop-blur-md border-t border-[#E5E1D8] px-2 pt-1.5 safe-area-pb flex items-center justify-around"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path, item.exact);
          return (
            <Link
              key={item.path}
              to={item.path}
              data-amp-event="Navigation Clicked"
              data-amp-tag={`dash_mob_${item.path.replace(/\W+/g, '_')}`}
              data-amp-label={item.label}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all active:scale-95 ${
                active ? 'bg-[#081B33]/[0.07] text-[#081B33]' : 'text-[#84919F] hover:text-[#081B33]'
              }`}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <ConfirmModal
        open={logoutModalOpen}
        title="Sign out of Andes?"
        description="You can sign back in anytime with your mobile number, Google, or Apple account."
        confirmLabel="Sign out"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
};

export default DashboardLayout;
