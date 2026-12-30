import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import TierMembershipCard from '../components/TierMembershipCard';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { subscribeToUserOrders } from '../services/orderService';
import { subscribeToWallet } from '../services/walletService';
import {
  getActiveSubscriptionSummary,
  formatSubscriptionAllowance,
} from '../services/subscriptionService';
import {
  fetchLiveMembershipStatus,
  getActivePassSummary,
} from '../services/passService';
import {
  extractOrderServiceEntries,
  formatOrderDisplayNumber,
  formatWalkInCollectionSchedule,
  getOrderFulfillmentInfo,
  isPastOrderStatus,
} from '../utils/orderFulfillment';
import WhatsAppTestTool from '../components/WhatsAppTestTool';
import {
  FaPlus,
  FaBoxOpen,
  FaWallet,
  FaTags,
  FaCrown,
  FaClock,
  FaCheckCircle,
  FaArrowRight,
  FaWhatsapp,
  FaLifeRing,
  FaBuilding,
  FaStar,
  FaStore,
} from 'react-icons/fa';

const getFulfillmentPillTone = (tone) => {
  switch (tone) {
    case 'blue':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'indigo':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'emerald':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'amber':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const formatOrderStatus = (raw) => {
  const s = String(raw || 'pending').trim();
  return s
    .split(/[\s_]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
};

const getStatusBadgeClass = (raw) => {
  const s = String(raw || '').toLowerCase();
  if (s.includes('deliver') || s.includes('complet')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s.includes('cancel')) {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  if (s.includes('out for delivery')) {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }
  return 'bg-brand-light text-brand border-brand/20';
};

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [wallet, setWallet] = useState({ balance: 0, held: 0, spendable: 0, loading: true });
  const [liveSubStatus, setLiveSubStatus] = useState(null);
  const [showWhatsAppTool, setShowWhatsAppTool] = useState(false);

  const isAdmin = currentUser?.email === 'andesnow1604@gmail.com';
  const showHostel =
    currentUser?.isMitwpu === true ||
    Boolean(currentUser?.hostelProfile?.hostel) ||
    String(currentUser?.email || '').toLowerCase().endsWith('@mitwpu.edu.in');

  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsubOrders = subscribeToUserOrders(
      currentUser.uid,
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
      },
      () => setOrdersLoading(false)
    );
    const unsubWallet = subscribeToWallet(currentUser.uid, setWallet);

    return () => {
      unsubOrders();
      unsubWallet();
    };
  }, [currentUser?.uid]);

  const stats = useMemo(() => {
    let active = 0;
    let completed = 0;
    let totalSpent = 0;

    orders.forEach((o) => {
      const s = String(o.status || 'pending').toLowerCase();
      if (s.includes('cancel')) return;
      if (isPastOrderStatus(s)) {
        completed += 1;
      } else {
        active += 1;
      }
      totalSpent += Number(o.originalTotalCost ?? o.totalCost ?? 0);
    });

    return { active, completed, totalSpent };
  }, [orders]);

  useEffect(() => {
    if (!currentUser?.uid) {
      setLiveSubStatus(null);
      return;
    }
    let alive = true;
    fetchLiveMembershipStatus(currentUser.uid)
      .then((res) => {
        if (alive && res) setLiveSubStatus(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionUpdatedAt, currentUser?.passActive, currentUser?.passUpdatedAt]);

  const activeSubscription = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveSubStatus?.subscription || liveSubStatus),
    [currentUser, liveSubStatus]
  );
  const activePass = useMemo(
    () => getActivePassSummary(currentUser, liveSubStatus),
    [currentUser, liveSubStatus]
  );
  const hasRealSub = Boolean(activeSubscription.active && activeSubscription.kind !== 'perks');

  const recentOrders = orders.slice(0, 3);
  const firstName = (currentUser?.name || currentUser?.fullName || 'there').split(' ')[0];

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Dashboard | Andes Laundry</title>
      </Helmet>

      {/* Top Welcome Header (NO leftover mt-[80px]!) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#64748B]">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#081B33] tracking-[-0.03em] mt-1">
            {greeting}, <span className="font-serif-accent italic font-normal">{firstName}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2.5" data-amp-section="dashboard_overview">
          <Link
            to="/services"
            data-amp-event="CTA Clicked"
            data-amp-tag="dashboard_schedule_pickup"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] text-[#FDFCFA] text-sm font-semibold transition-colors"
          >
            <FaPlus size={11} />
            <span>{activeSubscription.unlimited ? 'Schedule ₹0 pickup' : 'Schedule pickup'}</span>
          </Link>
          <Link
            to="/dashboard/orders"
            data-amp-event="Navigation Clicked"
            data-amp-tag="dashboard_track_orders"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FDFCFA] hover:bg-white text-[#081B33] border border-[#E5E1D8] text-sm font-semibold transition-colors"
          >
            <span>Track orders</span>
          </Link>
        </div>
      </div>

      {/* Admin WhatsApp tool (preserved for admin email) */}
      {isAdmin && (
        <div className="p-4 bg-[#FDFCFA] border border-[#E5E1D8] rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[#081B33]">
            <FaWhatsapp size={17} className="text-emerald-700" />
            <span className="font-semibold text-sm">WhatsApp Admin Tool</span>
          </div>
          <button
            type="button"
            onClick={() => setShowWhatsAppTool(true)}
            className="px-3.5 py-2 rounded-xl bg-[#081B33] text-white text-xs font-semibold hover:bg-[#0A6FD8] transition-colors"
          >
            Open tool
          </button>
        </div>
      )}

      {/* Toned-down Andes Pass status strip */}
      {activePass.active && !activePass.inheritedFromEmployeeBenefit && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] border-l-4 border-l-[#0A6FD8] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-semibold text-[#081B33]">Andes Pass</span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Active</span>
            <span className="text-[#526071]">
              Free delivery ≥₹{activePass.freeDeliveryAbove ?? 149} · ₹{activePass.steamIroningRate ?? 10}/cloth steam iron · Priority slots &amp; 120-min guarantee
            </span>
          </div>
          <Link to="/dashboard/pass" className="font-semibold text-[#0A6FD8] hover:underline shrink-0">
            Manage pass →
          </Link>
        </div>
      )}

      {/* Active Subscription Banner (Plus / Premium / Student / Employee Benefit only) */}
      {hasRealSub && (
        <TierMembershipCard
          variant="banner"
          activeSub={activeSubscription}
          memberName={currentUser?.name || currentUser?.fullName || ''}
          memberPhone={currentUser?.mobile || currentUser?.phoneNumber || ''}
        />
      )}

      {/* KPI Strip — Architectural Paper Ledger */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <Link
          to="/dashboard/orders"
          className="bg-[#FDFCFA] p-5 rounded-2xl border border-[#E5E1D8] hover:border-[#081B33]/35 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Active
            </span>
            <FaClock size={12} className="text-[#8B96A3]" />
          </div>
          {ordersLoading ? (
            <div className="h-8 w-12 bg-[#ECE8DF] rounded animate-pulse" />
          ) : (
            <p className="font-display text-3xl font-bold text-[#081B33] tabular-nums tracking-tight">
              {stats.active}
            </p>
          )}
        </Link>

        <Link
          to="/dashboard/orders"
          className="bg-[#FDFCFA] p-5 rounded-2xl border border-[#E5E1D8] hover:border-[#081B33]/35 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Completed
            </span>
            <FaCheckCircle size={12} className="text-[#8B96A3]" />
          </div>
          {ordersLoading ? (
            <div className="h-8 w-12 bg-[#ECE8DF] rounded animate-pulse" />
          ) : (
            <p className="font-display text-3xl font-bold text-[#081B33] tabular-nums tracking-tight">
              {stats.completed}
            </p>
          )}
        </Link>

        <Link
          to="/dashboard/wallet"
          className="bg-[#FDFCFA] p-5 rounded-2xl border border-[#E5E1D8] hover:border-[#081B33]/35 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Wallet
            </span>
            <FaWallet size={12} className="text-[#8B96A3]" />
          </div>
          {wallet.loading ? (
            <div className="h-8 w-16 bg-[#ECE8DF] rounded animate-pulse" />
          ) : (
            <p className="font-display text-3xl font-bold text-[#081B33] tabular-nums tracking-tight">
              ₹{wallet.spendable.toFixed(0)}
            </p>
          )}
        </Link>

        <div className="bg-[#FDFCFA] p-5 rounded-2xl border border-[#E5E1D8] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Total spent
            </span>
            <span className="font-mono text-xs font-semibold text-[#8B96A3]">INR</span>
          </div>
          {ordersLoading ? (
            <div className="h-8 w-16 bg-[#ECE8DF] rounded animate-pulse" />
          ) : (
            <p className="font-display text-3xl font-bold text-[#081B33] tabular-nums tracking-tight">
              ₹{stats.totalSpent.toFixed(0)}
            </p>
          )}
        </div>
      </div>

      {/* Main Grid: Recent Orders + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <section className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#081B33]">Recent orders</h2>
            <Link
              to="/dashboard/orders"
              className="text-xs font-semibold text-[#081B33] hover:text-[#0A6FD8] underline underline-offset-4"
            >
              View all orders
            </Link>
          </div>

          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] p-5 space-y-3 animate-pulse"
                >
                  <div className="flex justify-between">
                    <div className="h-4 w-32 bg-[#ECE8DF] rounded" />
                    <div className="h-6 w-20 bg-[#ECE8DF] rounded-full" />
                  </div>
                  <div className="h-3 w-48 bg-[#ECE8DF] rounded" />
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] p-9 text-center">
              <div className="w-11 h-11 rounded-xl bg-[#F3F0E9] text-[#081B33] flex items-center justify-center mx-auto mb-3">
                <FaBoxOpen size={17} />
              </div>
              <h3 className="font-display font-bold text-base text-[#081B33]">
                No orders yet
              </h3>
              <p className="text-sm text-[#526071] mt-1 mb-5">
                Schedule your first doorstep pickup in Pune and track it live right here.
              </p>
              <Link
                to="/services"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] text-[#FDFCFA] text-sm font-semibold transition-colors"
              >
                Browse services &amp; book
              </Link>
            </div>
          ) : (
            <div className="bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] divide-y divide-[#ECE8DF] overflow-hidden">
              {recentOrders.map((order) => {
                const fulfillment = getOrderFulfillmentInfo(order);
                const serviceEntries = extractOrderServiceEntries(order);
                const serviceNames = serviceEntries.map((e) => e.name);
                const dateLabel = order.createdAt?.toDate
                  ? order.createdAt.toDate().toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : order.pickupDate || 'Recent';
                const scheduleLine = fulfillment.isStorePickup
                  ? `Store pickup · ${formatWalkInCollectionSchedule(order)}`
                  : fulfillment.isWalkInHomeDelivery
                  ? 'Dropped at store · Home delivery'
                  : order.pickupTime || 'Scheduled pickup';

                return (
                  <Link
                    key={order.id}
                    to="/dashboard/orders"
                    state={{ autoTrackOrderId: order.id }}
                    className="block hover:bg-[#F7F5F0]/70 transition-colors p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#526071]">
                            {formatOrderDisplayNumber(order)}
                          </span>
                          {fulfillment.shortBadgeLabel && (
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-semibold border px-2 py-0.5 rounded-full ${getFulfillmentPillTone(
                                fulfillment.badgeTone
                              )}`}
                            >
                              {fulfillment.isWalkIn && <FaStore size={9} />}
                              <span>{fulfillment.shortBadgeLabel}</span>
                            </span>
                          )}
                          <span className="text-xs text-[#CBD2D9]">·</span>
                          <span className="text-xs text-[#526071]">{dateLabel}</span>
                        </div>
                        <p className="font-display font-bold text-base text-[#081B33] mt-1 truncate">
                          {serviceNames.length > 0 ? serviceNames.join(', ') : 'Laundry order'}
                        </p>
                        <p className="text-xs text-[#526071] mt-1 truncate">
                          {scheduleLine} · {order.totalItems || serviceEntries.length || 1} items
                        </p>
                      </div>

                      <div className="text-right shrink-0 space-y-1.5">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {formatOrderStatus(order.status)}
                        </span>
                        <p className="font-display font-bold text-base text-[#081B33] tabular-nums">
                          ₹{Number(order.totalCost ?? order.originalTotalCost ?? 0).toFixed(0)}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Quick Access Cards */}
        <aside className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#081B33]">Quick actions</h2>

          <div className="bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] divide-y divide-[#ECE8DF] overflow-hidden">
            <Link
              to="/dashboard/offers"
              className="flex items-center justify-between p-4 hover:bg-[#F7F5F0]/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] text-[#081B33] flex items-center justify-center">
                  <FaTags size={13} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#081B33]">Offers &amp; referrals</p>
                  <p className="text-xs text-[#526071]">Share your code &amp; earn wallet credit</p>
                </div>
              </div>
              <FaArrowRight className="text-[#9AA5B1] text-xs" />
            </Link>

            <Link
              to="/dashboard/pass"
              className="flex items-center justify-between p-4 hover:bg-[#F7F5F0]/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EEF6FF] text-[#0A6FD8] flex items-center justify-center">
                  <FaStar size={13} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#081B33]">Andes Pass</p>
                  <p className="text-xs text-[#526071]">
                    {activePass.active ? 'VIP perks active' : 'VIP perks on every order'}
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-[#9AA5B1] text-xs" />
            </Link>

            <Link
              to="/dashboard/subscriptions"
              className="flex items-center justify-between p-4 hover:bg-[#F7F5F0]/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] text-[#081B33] flex items-center justify-center">
                  <FaCrown size={13} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#081B33]">
                    {activeSubscription.active ? 'Your monthly subscription' : 'Monthly laundry plans'}
                  </p>
                  <p className="text-xs text-[#526071]">
                    {activeSubscription.unlimited
                      ? 'Unlimited team benefits'
                      : 'Plus & Premium monthly plans'}
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-[#9AA5B1] text-xs" />
            </Link>

            {showHostel && (
              <Link
                to="/dashboard/hostel"
                className="flex items-center justify-between p-4 hover:bg-[#F7F5F0]/70 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] text-[#081B33] flex items-center justify-center">
                    <FaBuilding size={13} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#081B33]">Hostel pickup</p>
                    <p className="text-xs text-[#526071]">MITWPU / Tribe resident laundry</p>
                  </div>
                </div>
                <FaArrowRight className="text-[#9AA5B1] text-xs" />
              </Link>
            )}

            <Link
              to="/dashboard/complaints"
              className="flex items-center justify-between p-4 hover:bg-[#F7F5F0]/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] text-[#081B33] flex items-center justify-center">
                  <FaLifeRing size={13} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#081B33]">Help &amp; support</p>
                  <p className="text-xs text-[#526071]">Raise or track support requests</p>
                </div>
              </div>
              <FaArrowRight className="text-[#9AA5B1] text-xs" />
            </Link>
          </div>
        </aside>
      </div>

      {/* WhatsApp Admin Modal */}
      {showWhatsAppTool && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowWhatsAppTool(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <WhatsAppTestTool onClose={() => setShowWhatsAppTool(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
