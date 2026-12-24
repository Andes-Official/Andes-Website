import React, { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import { getActiveSubscriptionSummary } from '../services/subscriptionService';
import { getTierTheme } from '../utils/tierTheme';
import AndesLogo from './AndesLogo';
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
} from 'react-icons/fa';

const isHostelResident = (user) => {
  if (!user) return false;
  if (user.isMitwpu === true) return true;
  if (user.hostelProfile && (user.hostelProfile.hostel || user.hostelProfile.room)) return true;
  if (String(user.email || '').toLowerCase().endsWith('@mitwpu.edu.in')) return true;
  return false;
};

const DashboardLayout = () => {
  const { logout, currentUser } = useAuth();
  const { totalItems } = useOrder();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const showHostelTab = isHostelResident(currentUser);
  const displayName = currentUser?.name || currentUser?.fullName || currentUser?.displayName || 'Customer';
  const contactLine = currentUser?.mobile || currentUser?.email || '';
  const activeSub = useMemo(() => getActiveSubscriptionSummary(currentUser), [currentUser]);
  const tierTheme = activeSub.active ? getTierTheme(activeSub) : null;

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
    { path: '/dashboard/subscriptions', label: 'Plans', icon: FaCrown },
    { path: '/dashboard/complaints', label: 'Help & issues', icon: FaLifeRing },
    { path: '/dashboard/profile', label: 'Profile & addresses', icon: FaUser },
  ];

  const mobileBottomItems = [
    { path: '/dashboard', label: 'Home', icon: FaHome, exact: true },
    { path: '/dashboard/orders', label: 'Orders', icon: FaBoxOpen },
    { path: '/dashboard/wallet', label: 'Wallet', icon: FaWallet },
    { path: '/dashboard/subscriptions', label: 'Plans', icon: FaCrown },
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
              <div className="w-9 h-9 rounded-full bg-[#081B33] text-[#FDFCFA] font-display font-bold text-sm flex items-center justify-center shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#081B33] truncate">{displayName}</p>
                <p className="text-[11.5px] text-[#526071] truncate">{contactLine}</p>
              </div>
            </div>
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
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setDrawerOpen(false)}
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
          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors"
          >
            <FaSignOutAlt size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 rounded-lg text-[#0F172A] hover:bg-slate-100"
            >
              <FaBars size={16} />
            </button>
            <Link to="/dashboard" className="flex items-center gap-2">
              <AndesLogo withWhiteBg interactive alt="Andes" className="h-7 w-7 rounded-md border border-[#E2E8F0] p-0.5" />
              <span className="font-display font-bold text-base text-[#0F172A]">Andes</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <HolidayNavButton />
            <Link
              to="/order"
              aria-label="View cart"
              className="relative p-2 rounded-lg text-[#475569] hover:text-brand"
            >
              <FaShoppingBag size={16} />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 bg-brand text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
            >
              <FaPlus size={10} /> Book
            </Link>
          </div>
        </header>

        {/* Page Outlet — extra bottom padding on mobile for Bottom Nav */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile dashboard navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E2E8F0] px-2 pt-1.5 safe-area-pb flex items-center justify-around"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path, item.exact);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                active ? 'text-brand' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <ConfirmModal
        open={logoutModalOpen}
        title="Sign out of Andes?"
        description="You can sign back in anytime with your mobile number or linked Google account."
        confirmLabel="Sign out"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
};

export default DashboardLayout;
