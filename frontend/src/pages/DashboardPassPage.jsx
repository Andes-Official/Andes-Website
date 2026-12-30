import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { trackEvent, trackError } from '../utils/analytics';
import { FaArrowRight, FaCheck, FaCrown } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import {
  DEFAULT_ANDES_PASS,
  activateAndesPassViaServer,
  fetchAndesPassPlan,
  fetchLiveMembershipStatus,
  getActivePassSummary,
} from '../services/passService';
import { getActiveSubscriptionSummary } from '../services/subscriptionService';
import {
  initiatePhonePeWebUtilityPayment,
  isPhonePeWebEnabled,
} from '../services/paymentService';

const DashboardPassPage = () => {
  const { currentUser, refreshCurrentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [passCatalog, setPassCatalog] = useState(DEFAULT_ANDES_PASS);
  const [liveMembership, setLiveMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const phonePeWebEnabled = isPhonePeWebEnabled();

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchAndesPassPlan().catch(() => DEFAULT_ANDES_PASS),
      currentUser?.uid ? fetchLiveMembershipStatus(currentUser.uid, true).catch(() => null) : Promise.resolve(null),
    ])
      .then(([catalog, membership]) => {
        if (!alive) return;
        setPassCatalog(catalog || DEFAULT_ANDES_PASS);
        if (membership) setLiveMembership(membership);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.passActive, currentUser?.passUpdatedAt]);

  useEffect(() => {
    const txnId = searchParams.get('merchantTransactionId');
    if (!txnId || !currentUser?.uid) return;

    let alive = true;
    activateAndesPassViaServer(txnId)
      .then(async (res) => {
        if (!alive) return;
        if (res?.active) {
          toast.success('Andes Pass is now active!');
          await refreshCurrentUser?.();
          const fresh = await fetchLiveMembershipStatus(currentUser.uid, true).catch(() => null);
          if (alive && fresh) setLiveMembership(fresh);
        } else {
          toast.info('Payment is still confirming. Your Andes Pass will activate automatically once verified.');
        }
      })
      .catch(() => {
        if (alive) toast.warn('Could not verify Andes Pass activation yet. Please refresh shortly.');
      })
      .finally(() => {
        if (alive) {
          const next = new URLSearchParams(searchParams);
          next.delete('merchantTransactionId');
          setSearchParams(next, { replace: true });
        }
      });

    return () => {
      alive = false;
    };
  }, [searchParams, setSearchParams, currentUser?.uid, refreshCurrentUser]);

  const activePass = useMemo(
    () => getActivePassSummary(currentUser, liveMembership),
    [currentUser, liveMembership]
  );
  const activeSub = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveMembership?.subscription || null),
    [currentUser, liveMembership]
  );
  const hasRealSub = Boolean(activeSub.active && !activeSub.unlimited && activeSub.kind !== 'perks');

  const handleBuyPass = async () => {
    if (buying || !currentUser?.uid || passCatalog.active === false) return;
    setBuying(true);
    trackEvent('Andes Pass Purchase Initiated', {
      pass_id: passCatalog.id,
      price: Number(passCatalog.price || 0),
    });
    try {
      const res = await initiatePhonePeWebUtilityPayment({
        user: currentUser,
        amount: Number(passCatalog.price),
        prefix: 'PASS',
        returnPath: '/dashboard/pass',
        metadata: {
          purpose: 'andes_pass',
          passId: passCatalog.id,
        },
      });
      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }
      toast.info(res.message || 'Online pass checkout is available in the Andes mobile app.');
    } catch (err) {
      trackError('andes_pass_checkout_failed', { code: err?.code, message: err?.message, context: 'dashboard_pass' });
      toast.error(err?.message || 'Could not start Andes Pass checkout.');
    } finally {
      setBuying(false);
    }
  };

  const activePerkLabels = [
    activePass.freeDeliveryAbove !== null
      ? activePass.freeDeliveryAbove <= 0
        ? 'Free pickup & delivery on all orders'
        : `Free pickup & delivery above ₹${activePass.freeDeliveryAbove}`
      : null,
    activePass.separateWash ? '100% separate wash' : null,
    activePass.freeSteamIroningUpgrade
      ? activePass.inheritedFromEmployeeBenefit
        ? 'Steam ironing included (₹0)'
        : `Steam ironing upgrade at ₹${activePass.steamIroningRate ?? 10}/cloth`
      : null,
    activePass.prioritySlots ? 'Priority pickup & delivery slots' : null,
    activePass.prioritySupport ? 'Priority customer support' : null,
    activePass.ecoFriendly ? 'Eco-friendly care' : null,
    activePass.guarantee120Min ? '120-min guaranteed issue resolution' : null,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Andes Pass | Andes Laundry</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#081B33] tracking-tight">
            Andes Pass
          </h1>
          <p className="text-sm text-[#526071] mt-1">
            VIP perks applied automatically on every order.
          </p>
        </div>
        <Link
          to="/dashboard/subscriptions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A6FD8] hover:underline self-start sm:self-auto"
        >
          <span>View Subscriptions</span>
          <FaArrowRight size={10} />
        </Link>
      </div>

      {loading ? (
        <div className="h-44 rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] animate-pulse" />
      ) : activePass.active ? (
        <section className="overflow-hidden rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] shadow-sm">
          <div className="bg-[#0B1F3A] text-white px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white">
                  {activePass.label || 'Andes Pass'}
                </h2>
                <span className="rounded-full bg-emerald-400/15 border border-emerald-400/35 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Active
                </span>
                {activePass.recurringEligible && !activePass.inheritedFromEmployeeBenefit && (
                  <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-200">
                    Recurring monthly
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300">
                {activePass.inheritedFromEmployeeBenefit
                  ? 'All Andes Pass VIP perks are automatically included at ₹0 with your Employee Benefit.'
                  : activePass.expiryDate
                  ? `Valid until ${activePass.expiryDate.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}${activePass.daysLeft !== null ? ` · ${activePass.daysLeft} days left` : ''}`
                  : 'Perks apply automatically on every order.'}
              </p>
            </div>
            {hasRealSub && (
              <Link
                to="/dashboard/subscriptions"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 text-white px-3 py-1.5 text-[11px] font-semibold hover:bg-white/20 transition-colors"
              >
                <FaCrown size={10} className="text-[#E8D5B0]" />
                <span>Active alongside {activeSub.label || 'your Subscription'}</span>
              </Link>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activePerkLabels.map((perk) => (
                <div key={perk} className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#081B33]">
                  <FaCheck size={11} className="text-[#0A6FD8] shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>

            {!activePass.inheritedFromEmployeeBenefit && !hasRealSub && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6F4EF] border border-[#E5E1D8] px-4 py-3 text-xs">
                <span className="text-[#526071]">
                  Want prepaid ironing, dry cleaning &amp; up to 20% cashback too? Subscriptions stack cleanly with Andes Pass.
                </span>
                <Link to="/dashboard/subscriptions" className="font-semibold text-[#081B33] hover:text-[#0A6FD8] shrink-0">
                  Browse Subscriptions →
                </Link>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] shadow-sm">
          <div className="bg-[#0B1F3A] text-white px-5 py-5 sm:px-6 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <span className="inline-block font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#E8D5B0]">
                {passCatalog.promoTag || 'ANDES PASS'}
              </span>
              <h2 className="font-display text-2xl font-bold text-white">
                {passCatalog.label || 'Andes Pass'}
              </h2>
              <p className="text-sm text-slate-300">
                {passCatalog.subtitle || 'VIP laundry perks on every order'}
                {hasRealSub ? ` · stacks right alongside your ${activeSub.label || 'Subscription'}.` : '.'}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <div className="flex items-baseline gap-2 sm:justify-end">
                <span className="font-display text-3xl font-extrabold tabular-nums text-white">
                  ₹{passCatalog.price}
                </span>
                {passCatalog.originalPrice > passCatalog.price && (
                  <span className="text-base text-slate-400 line-through tabular-nums">
                    ₹{passCatalog.originalPrice}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300">for {passCatalog.validityDays} days</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={buying || passCatalog.active === false}
              onClick={handleBuyPass}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-2 rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <span>
                {buying
                  ? 'Opening payment...'
                  : passCatalog.active === false
                  ? 'Currently paused'
                  : `Activate Andes Pass · ₹${passCatalog.price}`}
              </span>
              {!buying && passCatalog.active !== false && <FaArrowRight size={11} />}
            </button>
            {!phonePeWebEnabled && (
              <span className="text-xs font-medium text-[#526071]">
                Online pass checkout is available in the Andes mobile app.
              </span>
            )}
            {activePass.expired && (
              <span className="text-xs font-medium text-amber-800">
                Your previous Andes Pass expired. Reactivate anytime.
              </span>
            )}
          </div>
        </section>
      )}

      {/* Clean Comparison Table */}
      <section className="rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-[#E5E1D8]">
          <h2 className="font-display text-base font-bold text-[#081B33]">
            Regular orders vs. Andes Pass
          </h2>
        </div>
        {/* Mobile stacked comparison cards (zero horizontal scroll) */}
        <div className="sm:hidden divide-y divide-[#E5E1D8]">
          {(passCatalog.comparisonRows || []).map((row) => (
            <div key={row.feature} className="p-4 space-y-2">
              <p className="font-display text-xs font-bold text-[#081B33]">{row.feature}</p>
              <div className="grid grid-cols-2 divide-x divide-[#E5E1D8] rounded-xl border border-[#E5E1D8] overflow-hidden text-[11.5px]">
                <div className="bg-white p-2.5 text-[#64748B] leading-snug">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400 mb-0.5">
                    Regular
                  </span>
                  {row.regular}
                </div>
                <div className="bg-[#EFF6FF] p-2.5 font-semibold text-[#081B33] leading-snug">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-[#0A5EC2] mb-0.5">
                    Andes Pass
                  </span>
                  <span className="inline-flex items-start gap-1.5">
                    <FaCheck size={9} className="text-[#0A6FD8] shrink-0 mt-1" />
                    <span>{row.pass}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E5E1D8] bg-white text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Feature</th>
                <th className="px-5 py-3">Regular Users</th>
                <th className="px-5 py-3 bg-[#0B1F3A] text-[#E8D5B0]">Andes Pass</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8]">
              {(passCatalog.comparisonRows || []).map((row) => (
                <tr key={row.feature} className="align-top">
                  <td className="px-5 py-3.5 font-semibold text-[#081B33]">{row.feature}</td>
                  <td className="px-5 py-3.5 text-[#64748B]">{row.regular}</td>
                  <td className="px-5 py-3.5 font-semibold text-[#081B33] bg-[#EFF6FF]/75">{row.pass}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DashboardPassPage;
