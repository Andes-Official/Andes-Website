import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { trackEvent, trackRevenue } from '../utils/analytics';
import {
  fetchSubscriptionPlans,
  fetchLiveSubscriptionStatus,
  fetchSubscriptionOffer,
  getActiveSubscriptionSummary,
  isRenewalSuggested,
  validateSubscriptionCoupon,
  redeemEmployeeBenefitCoupon,
  invalidateLiveSubscriptionCache,
  activateSubscriptionViaServer,
  PIECE_KEYS,
  PIECE_LABELS,
} from '../services/subscriptionService';
import {
  DEFAULT_ANDES_PASS,
  fetchAndesPassPlan,
  fetchLiveMembershipStatus,
  getActivePassSummary,
} from '../services/passService';
import StudentVerificationModal from '../components/StudentVerificationModal';
import { DEFAULT_APP_CONFIG, fetchAppConfig } from '../services/appConfigService';
import {
  initiatePhonePeWebUtilityPayment,
  isPhonePeWebEnabled,
} from '../services/paymentService';
import {
  FaCrown,
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaTags,
  FaInfoCircle,
  FaArrowRight,
  FaGraduationCap,
  FaGift,
  FaCalendarAlt,
  FaExclamationTriangle,
} from 'react-icons/fa';
import TierMembershipCard from '../components/TierMembershipCard';
import { getTierTheme } from '../utils/tierTheme';

const SubscriptionsPage = () => {
  const { currentUser, refreshCurrentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plans, setPlans] = useState({ regular: [], student: [] });
  const [appConfig, setAppConfig] = useState(DEFAULT_APP_CONFIG);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('regular');
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  const [couponCode, setCouponCode] = useState('');
  const [couponState, setCouponState] = useState({ checking: false, applied: null, error: '' });
  const [purchasing, setPurchasing] = useState(false);
  const [showPublicPlans, setShowPublicPlans] = useState(false);

  const [liveStatus, setLiveStatus] = useState(null);
  const [liveMembership, setLiveMembership] = useState(null);
  const [passCatalog, setPassCatalog] = useState(DEFAULT_ANDES_PASS);
  const [offerData, setOfferData] = useState(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const phonePeWebEnabled = isPhonePeWebEnabled();
  const activeSub = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveStatus),
    [currentUser, liveStatus]
  );
  const activePass = useMemo(
    () => getActivePassSummary(currentUser, liveMembership),
    [currentUser, liveMembership]
  );
  const hasRealSub = Boolean(activeSub.active && activeSub.kind !== 'perks');
  const renewalSuggested = useMemo(() => isRenewalSuggested(activeSub), [activeSub]);
  const studentVerification = offerData?.studentVerification || null;
  const studentReferralOffer = offerData?.studentReferral || null;

  // Fetch student verification & student referral credit status when signed in
  useEffect(() => {
    if (!currentUser?.uid) {
      setOfferData(null);
      return;
    }
    let alive = true;
    fetchSubscriptionOffer(currentUser.uid)
      .then((res) => {
        if (alive && res) setOfferData(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentUser?.uid]);

  // Always sync with getMembershipStatus when signed in so Pass + Subscription stay independent
  useEffect(() => {
    fetchAndesPassPlan().then((p) => { if (p) setPassCatalog(p); }).catch(() => {});
    if (!currentUser?.uid) {
      setLiveStatus(null);
      setLiveMembership(null);
      return;
    }
    let alive = true;
    fetchLiveMembershipStatus(currentUser.uid, true)
      .then((res) => {
        if (!alive || !res) return;
        setLiveMembership(res);
        if (res.subscription) setLiveStatus(res.subscription);
      })
      .catch(() => {
        fetchLiveSubscriptionStatus(currentUser.uid, true)
          .then((res) => { if (alive && res) setLiveStatus(res); })
          .catch(() => {});
      });
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionUpdatedAt, currentUser?.passActive, currentUser?.passUpdatedAt]);

  useEffect(() => {
    fetchAppConfig().then(setAppConfig).catch(() => {});
    fetchSubscriptionPlans()
      .then((res) => {
        setPlans(res);
        if (activeSub.active && activeSub.planId) {
          const inStudent = res.student.some((p) => p.id === activeSub.planId);
          if (inStudent) setTab('student');
          setSelectedPlanId(activeSub.planId);
        } else if (res.regular.length > 0) {
          setSelectedPlanId(res.regular[0].id);
        } else if (res.student.length > 0) {
          setTab('student');
          setSelectedPlanId(res.student[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeSub.active, activeSub.planId]);

  // Activate subscription if returning from PhonePe checkout with merchantTransactionId
  useEffect(() => {
    const txnId = searchParams.get('merchantTransactionId');
    if (!txnId || !currentUser?.uid) return;

    let alive = true;
    activateSubscriptionViaServer(txnId)
      .then(async (res) => {
        if (!alive) return;
        if (res?.active) {
          toast.success('Your Andes subscription is now active!');
          const paidAmount = Number(res?.amount || res?.price || 0);
          trackEvent('Subscription Activated', {
            transaction_id: txnId,
            plan_id: res?.planId || null,
            amount: paidAmount,
          });
          if (paidAmount > 0) {
            trackRevenue({
              productId: res?.planId || 'andes_subscription',
              price: paidAmount,
              quantity: 1,
              revenueType: 'subscription',
              properties: { transaction_id: txnId },
            });
          }
          await refreshCurrentUser?.();
        } else {
          toast.info('Payment is still confirming. Your plan will activate automatically once verified.');
        }
      })
      .catch(() => {
        if (alive) toast.warn('Could not verify plan activation yet. Please refresh shortly.');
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

  const displayedPlans = useMemo(() => {
    if (tab === 'student') return plans.student.filter((p) => p.kind !== 'perks');
    if (offerData?.audience === 'society') {
      if (Array.isArray(offerData.plans) && offerData.plans.length > 0) {
        return offerData.plans.filter((p) => p.kind !== 'perks').map((p) => {
          const orig = Number(p.originalPrice || 0) > Number(p.price || 0) ? Number(p.originalPrice) : Number(p.price || 0);
          return {
            ...p,
            price: Number(p.price || 0),
            originalPrice: orig,
            savings: Math.max(0, orig - Number(p.price || 0)),
            pickupCount: Number(p.pickups?.count || p.pickupCount || 0),
            pickupsTotal: Number(p.pickups?.total ?? p.pickups?.count ?? p.pickupsTotal ?? 0),
            pickupPer: p.pickups?.per === 'week' ? 'week' : 'month',
            validityDays: Number(p.validityDays || 30),
            highlights: Array.isArray(p.highlights) ? p.highlights : [],
            cardLines: Array.isArray(p.cardLines) ? p.cardLines : [],
            terms: Array.isArray(p.terms) ? p.terms : [],
          };
        });
      }
      return plans.regular.filter((p) => p.kind !== 'perks').map((p) => {
        if (Number(p.societyPrice) >= 49) {
          const orig = Math.max(Number(p.originalPrice || 0), Number(p.price || 0));
          return {
            ...p,
            price: Number(p.societyPrice),
            originalPrice: orig,
            savings: Math.max(0, orig - Number(p.societyPrice)),
          };
        }
        return p;
      });
    }
    return plans.regular.filter((p) => p.kind !== 'perks');
  }, [tab, plans.regular, plans.student, offerData]);
  const selectedPlan =
    displayedPlans.find((p) => p.id === selectedPlanId) || displayedPlans[0] || null;

  const studentReferralApplies =
    selectedPlan?.isStudent &&
    studentReferralOffer?.enabled &&
    studentReferralOffer?.credits > 0 &&
    !couponState.applied &&
    Number(studentReferralOffer.price) < Number(selectedPlan.price || 0);

  const effectivePrice =
    couponState.applied && couponState.applied.planId === selectedPlan?.id
      ? couponState.applied.price
      : studentReferralApplies
      ? Number(studentReferralOffer.price)
      : selectedPlan?.price || 0;

  const handleValidateCoupon = async (e) => {
    e.preventDefault();
    if (!selectedPlan || !couponCode.trim()) return;
    setCouponState({ checking: true, applied: null, error: '' });
    try {
      const data = await validateSubscriptionCoupon(selectedPlan.id, couponCode, { previewOnly: true });
      if (data?.ok && data.employeeBenefit) {
        setCouponState({
          checking: false,
          applied: {
            code: couponCode.trim().toUpperCase(),
            planId: selectedPlan.id,
            price: 0,
            employeeBenefit: true,
            label: 'Employee Benefit',
          },
          error: '',
        });
        toast.success('Valid Employee Benefit code! Tap below to activate ₹0 unlimited orders.');
      } else if (data?.ok && typeof data.price === 'number') {
        setCouponState({
          checking: false,
          applied: {
            code: couponCode.trim().toUpperCase(),
            planId: selectedPlan.id,
            price: data.price,
            label: data.label || '',
          },
          error: '',
        });
        toast.success(`Coupon applied! Plan price updated to ₹${data.price}.`);
        trackEvent('Subscription Coupon Applied', {
          plan_id: selectedPlan.id,
          code: couponCode.trim().toUpperCase(),
          discounted_price: Number(data.price),
        });
      } else {
        setCouponState({
          checking: false,
          applied: null,
          error: data?.message || 'Coupon is not valid for this plan.',
        });
      }
    } catch (err) {
      setCouponState({
        checking: false,
        applied: null,
        error: err?.message || 'Could not validate subscription coupon.',
      });
    }
  };

  const handleSubscribe = async () => {
    if (purchasing || !selectedPlan || !currentUser || appConfig.subscriptionsEnabled === false) return;
    trackEvent('Subscription Checkout Initiated', {
      plan_id: selectedPlan.id,
      price: Number(couponState.applied?.price ?? selectedPlan.price ?? 0),
      has_coupon: Boolean(couponState.applied?.code),
    });
    if (couponState.applied?.employeeBenefit && couponState.applied?.code) {
      setPurchasing(true);
      try {
        const res = await redeemEmployeeBenefitCoupon(couponState.applied.code);
        if (res?.ok && res?.activated) {
          toast.success(res.message || 'Employee Benefit activated! Every item is now ₹0.');
          setCouponCode('');
          setCouponState({ checking: false, applied: null, error: '' });
          invalidateLiveSubscriptionCache();
          await refreshCurrentUser?.();
          const fresh = await fetchLiveSubscriptionStatus(currentUser.uid, true).catch(() => null);
          if (fresh) setLiveStatus(fresh);
        } else {
          toast.error(res?.message || 'Could not activate Employee Benefit.');
        }
      } catch (err) {
        toast.error(err?.message || 'Could not activate Employee Benefit.');
      } finally {
        setPurchasing(false);
      }
      return;
    }
    if (selectedPlan.isStudent && !studentVerification) {
      setStudentModalOpen(true);
      return;
    }
    if (effectivePrice <= 0) {
      toast.info('₹0 pass activations cannot be processed online. Please contact support to apply this coupon.');
      return;
    }
    setPurchasing(true);
    try {
      const res = await initiatePhonePeWebUtilityPayment({
        user: currentUser,
        amount: effectivePrice,
        prefix: 'SUB',
        returnPath: '/dashboard/subscriptions',
        metadata: {
          planId: selectedPlan.id,
          ...(couponState.applied ? { couponCode: couponState.applied.code } : {}),
        },
      });

      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }
      toast.info(res.message);
    } catch (err) {
      toast.error(err?.message || 'Could not start plan checkout.');
    } finally {
      setPurchasing(false);
    }
  };

  const usedPct =
    activeSub.active && activeSub.planKg > 0
      ? Math.min(100, Math.round((activeSub.usedKg / activeSub.planKg) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Monthly Subscriptions | Andes Laundry</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {activeSub.active && activeSub.unlimited ? 'Your Andes membership' : 'Monthly Subscriptions'}
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            {activeSub.active && activeSub.unlimited
              ? 'Unlimited free access across every Andes service, web and mobile.'
              : 'Prepaid kg and piece plans that auto-apply at checkout across web and mobile.'}
          </p>
        </div>

        {!(activeSub.active && activeSub.unlimited) && plans.student.length > 0 && (
          <div className="grid grid-cols-2 w-full sm:inline-flex sm:w-auto bg-white p-1 rounded-xl border border-[#E2E8F0] self-start">
            <button
              type="button"
              onClick={() => {
                setTab('regular');
                setSelectedPlanId(plans.regular[0]?.id || null);
                setCouponState({ checking: false, applied: null, error: '' });
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors text-center ${
                tab === 'regular' ? 'bg-brand text-white' : 'text-[#475569]'
              }`}
            >
              Regular plans
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('student');
                setSelectedPlanId(plans.student[0]?.id || null);
                setCouponState({ checking: false, applied: null, error: '' });
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'student' ? 'bg-brand text-white' : 'text-[#475569]'
              }`}
            >
              <FaGraduationCap size={12} />
              <span>Student plans</span>
            </button>
          </div>
        )}
      </div>

      {/* Subscriptions Paused Notice */}
      {appConfig.subscriptionsEnabled === false && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <FaInfoCircle className="text-amber-600 mt-0.5 shrink-0" />
          <p className="font-medium leading-relaxed">
            {appConfig.subscriptionPausedMessage ||
              'New subscription purchases are temporarily paused. Existing active plans continue to work at checkout.'}
          </p>
        </div>
      )}

      {/* Student Verification & Student Referral Status */}
      {tab === 'student' && (
        <div className="space-y-3">
          {studentVerification ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-[#081B33]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <FaCheckCircle size={14} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-emerald-950 truncate">
                    Student verified: {studentVerification.email}
                  </p>
                  <p className="text-emerald-800 mt-0.5">
                    Valid until{' '}
                    {studentVerification.expiresAt.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-[11px] font-bold text-emerald-700 shrink-0">
                Verified
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#07172C] text-white text-xs shadow-soft">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 text-[#7CC4FF] flex items-center justify-center shrink-0">
                  <FaGraduationCap size={16} />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-white">
                    Verify your college email to unlock Student Plans
                  </p>
                  <p className="text-slate-300 mt-0.5">
                    Quick link verification with your .edu.in or .ac.in address. Lasts 15 days.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStudentModalOpen(true)}
                className="px-4 py-2 rounded-full bg-white text-[#081B33] hover:bg-[#EAF4FF] text-xs font-bold transition-colors shrink-0"
              >
                Verify college email
              </button>
            </div>
          )}

          {studentReferralOffer?.enabled && studentReferralOffer?.credits > 0 ? (
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-brand/5 border border-brand/20 text-xs text-[#0F172A]">
              <div className="w-8 h-8 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                <FaGift size={14} />
              </div>
              <p className="leading-relaxed">
                <span className="font-bold">
                  Student referral credit applied: ₹{studentReferralOffer.price}/month.
                </span>{' '}
                You have {studentReferralOffer.credits} referral{' '}
                {studentReferralOffer.credits === 1 ? 'credit' : 'credits'} ready for your next student pass.
              </p>
            </div>
          ) : (
            appConfig.studentReferral?.enabled && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-brand/5 border border-brand/20 text-xs text-[#0F172A]">
                <div className="w-8 h-8 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                  <FaGraduationCap size={14} />
                </div>
                <p className="leading-relaxed">
                  <span className="font-bold">Student referral rate: ₹{appConfig.studentReferral.price}.</span>{' '}
                  Refer a friend to earn a ₹{appConfig.studentReferral.price} renewal credit on your next Student Plan.
                </p>
              </div>
            )
          )}
        </div>
      )}

      {/* Used-Up or 80% Usage Renewal Reminder Banner */}
      {activeSub.active && !activeSub.unlimited && (activeSub.usedUp || renewalSuggested) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-amber-50 border border-amber-300/90 text-xs text-amber-950">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <FaExclamationTriangle size={14} />
            </div>
            <div>
              <p className="font-bold text-sm text-amber-950">
                {activeSub.usedUp
                  ? 'Your plan benefits are used up'
                  : 'Your plan is almost used up'}
              </p>
              <p className="text-amber-900/90 mt-0.5 leading-relaxed">
                {activeSub.usedUp
                  ? 'Renew or upgrade any pass below to keep getting ₹0 covered items and cashback. Any remaining days or unused benefits carry over on renewal.'
                  : "You've used over 80% of your current plan allowance. Renew early and your leftover balance carries over automatically."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Helpful prompt for email/Google-only accounts missing their mobile-linked pass */}
      {!activeSub.active && currentUser?.uid && !currentUser?.hasPhoneProvider && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-[#0F172A]">
          <div className="flex items-start gap-2.5 min-w-0">
            <FaInfoCircle className="text-brand mt-0.5 shrink-0" />
            <p className="leading-relaxed">
              Bought a plan on the Andes app or at a society stall? Sign in with your mobile number or link it in Profile to view your active pass here.
            </p>
          </div>
          <Link to="/dashboard/profile" className="font-semibold text-brand hover:underline shrink-0">
            Go to Profile
          </Link>
        </div>
      )}

      {/* Paused / Revoked Employee Benefit Notice */}
      {(activeSub.benefitPaused || activeSub.benefitRevoked) && !activeSub.active && (
        <section className={`rounded-2xl border p-4 sm:p-5 text-xs ${
          activeSub.benefitRevoked
            ? 'border-rose-200 bg-rose-50 text-rose-900'
            : 'border-amber-200 bg-amber-50 text-amber-900'
        }`}>
          <p className="font-bold text-sm">
            {activeSub.benefitRevoked
              ? 'Your Employee Benefit has been revoked.'
              : 'Your Employee Benefit is currently paused.'}
          </p>
          <p className="mt-1 opacity-90">
            {activeSub.benefitRevoked
              ? (activeSub.benefitRevokeReason || 'Standard prices apply to new orders. Contact your admin if you need access restored.')
              : (activeSub.benefitPauseReason || 'Standard prices apply until an admin resumes it.')}
          </p>
        </section>
      )}

      {/* Active Subscription Status Card (Subscriptions only, never legacy perks Pass) */}
      {hasRealSub && (
        <TierMembershipCard
          variant="hero"
          activeSub={activeSub}
          standardTurnaroundHours={appConfig.standardTurnaroundHours}
          memberName={currentUser?.name || currentUser?.fullName || ''}
          memberPhone={currentUser?.mobile || currentUser?.phoneNumber || ''}
        />
      )}

      {/* Available Plans Grid */}
      {activeSub.active && activeSub.unlimited && (
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowPublicPlans((v) => !v)}
            className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-slate-300 text-xs font-semibold text-[#475569] hover:text-[#0F172A] transition-colors"
          >
            <span>{showPublicPlans ? 'Hide standard customer plans' : 'View standard customer plans'}</span>
            {showPublicPlans ? <FaChevronUp size={10} /> : <FaChevronDown size={10} />}
          </button>
          {showPublicPlans && plans.student.length > 0 && (
            <div className="inline-flex bg-white p-1 rounded-xl border border-[#E2E8F0] self-start">
              <button
                type="button"
                onClick={() => setTab('regular')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tab === 'regular' ? 'bg-brand text-white' : 'text-[#475569]'
                }`}
              >
                Regular plans
              </button>
              <button
                type="button"
                onClick={() => setTab('student')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tab === 'student' ? 'bg-brand text-white' : 'text-[#475569]'
                }`}
              >
                <FaGraduationCap size={12} />
                <span>Student plans</span>
              </button>
            </div>
          )}
        </div>
      )}

      {!(activeSub.active && activeSub.unlimited && !showPublicPlans) && (loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-white rounded-2xl border border-[#E2E8F0]" />
          ))}
        </div>
      ) : displayedPlans.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No subscription plans available right now</p>
          <p className="text-xs text-[#475569] mt-1">
            You can still order anytime with pay-per-order pricing.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {(() => {
            const nonPerksPlans = displayedPlans.filter((p) => p.kind !== 'perks');
            if (nonPerksPlans.length === 0) return null;
            return (
              <div
                className={`grid grid-cols-1 gap-5 ${
                  nonPerksPlans.length === 2 ? 'md:grid-cols-2 max-w-4xl' : 'md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {nonPerksPlans.map((plan) => {
                  const theme = getTierTheme(plan);
                  const isCurrentActivePlan =
                    hasRealSub &&
                    (activeSub.planId === plan.id ||
                      (activeSub.label &&
                        activeSub.label.toLowerCase() === plan.label.toLowerCase() &&
                        !activeSub.planId));
                  const isSelected = hasRealSub
                    ? isCurrentActivePlan
                    : selectedPlan?.id === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      disabled={hasRealSub && !isCurrentActivePlan}
                      onClick={() => {
                        if (hasRealSub) return;
                        setSelectedPlanId(plan.id);
                        setCouponState({ checking: false, applied: null, error: '' });
                      }}
                      className={`relative overflow-hidden text-left rounded-2xl border pl-6 pr-5 sm:pr-6 py-6 transition-all flex flex-col justify-between gap-5 ${theme.surface} ${
                        isCurrentActivePlan
                          ? theme.activeRing
                          : isSelected
                          ? theme.isDark
                            ? 'ring-2 ring-[#C5B089]/60'
                            : 'ring-2 ring-[#081B33]/25'
                          : hasRealSub
                          ? 'opacity-65 cursor-not-allowed'
                          : 'hover:opacity-95'
                      }`}
                    >
                      <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-1 ${theme.accentSpine}`} />

                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${theme.eyebrow}`}>
                            {theme.code}
                          </span>
                          {isCurrentActivePlan ? (
                            <span className={`text-[10.5px] font-semibold border px-2.5 py-0.5 rounded-full ${theme.pill}`}>
                              Active subscription
                            </span>
                          ) : plan.badge ? (
                            <span className={`text-[10.5px] font-semibold border px-2.5 py-0.5 rounded-full ${theme.pill}`}>
                              {plan.badge}
                            </span>
                          ) : (
                            <span className={`text-[11px] font-medium ${theme.muted}`}>
                              {plan.validityDays} days
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="font-display text-xl font-bold tracking-tight">{plan.label}</h3>
                          <p className={`text-xs mt-0.5 ${theme.muted}`}>{plan.subtitle}</p>
                        </div>

                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="font-display text-3xl font-bold tabular-nums">
                            ₹{plan.price}
                          </span>
                          {plan.originalPrice > plan.price && (
                            <span className="text-sm line-through tabular-nums opacity-55">
                              ₹{plan.originalPrice}
                            </span>
                          )}
                          <span className={`text-xs ${theme.muted}`}>/ {plan.validityDays}d</span>
                        </div>

                        <ul className={`space-y-2 pt-3 border-t text-xs ${theme.innerRule} ${theme.isDark ? 'text-slate-200' : 'text-[#475569]'}`}>
                          {plan.cardLines && plan.cardLines.length > 0 ? (
                            <>
                              {plan.pieces?.dry_cleaning > 0 && (
                                <li className="flex items-center gap-2 font-semibold">
                                  <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                                  <span>Any {plan.pieces.dry_cleaning} dry cleaning pieces</span>
                                </li>
                              )}
                              {plan.cardLines.map((line) => (
                                <li key={line} className="flex items-center gap-2">
                                  <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </>
                          ) : (
                            <>
                              {plan.kg > 0 && (
                                <li className="flex items-center gap-2">
                                  <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                                  <span>
                                    {plan.kg} kg {plan.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron'}
                                  </span>
                                </li>
                              )}
                              {plan.pieces?.dry_cleaning > 0 && (
                                <li className="flex items-center gap-2">
                                  <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                                  <span>{plan.pieces.dry_cleaning} dry cleaning pieces</span>
                                </li>
                              )}
                              {plan.pieces?.shoe_cleaning > 0 && (
                                <li className="flex items-center gap-2">
                                  <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                                  <span>{plan.pieces.shoe_cleaning} shoe cleaning pairs</span>
                                </li>
                              )}
                              <li className="flex items-center gap-2">
                                <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                                <span>
                                  {plan.pickupSummary ||
                                    (plan.pickupCount > 0
                                      ? `${plan.pickupCount} pickups per ${plan.pickupPer}`
                                      : 'Unlimited pickups')}
                                </span>
                              </li>
                            </>
                          )}
                          {plan.cardLines?.length > 0 &&
                            plan.pickupSummary &&
                            !plan.cardLines.some((line) => /pickup/i.test(line)) && (
                              <li className="flex items-center gap-2">
                                <FaCalendarAlt className={`${theme.eyebrow} shrink-0`} size={11} />
                                <span>{plan.pickupSummary}</span>
                              </li>
                            )}
                          {appConfig.familySchedule?.enabled &&
                            `${plan.id} ${plan.label}`.toLowerCase().includes('family') && (
                              <li className={`flex items-center gap-2 font-medium ${theme.eyebrow}`}>
                                <FaCalendarAlt className={`${theme.eyebrow} shrink-0`} size={11} />
                                <span>Fixed Wed pickup &amp; Fri delivery schedule</span>
                              </li>
                            )}
                          {plan.bonusText && (
                            <li className={`flex items-center gap-2 font-semibold ${theme.eyebrow}`}>
                              <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                              <span>{plan.bonusText}</span>
                            </li>
                          )}
                          {plan.highlights.map((h) => (
                            <li key={h} className="flex items-center gap-2">
                              <FaCheckCircle className={`${theme.eyebrow} shrink-0`} size={11} />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                        {plan.terms && plan.terms.length > 0 && (
                          <div className={`pt-2 border-t space-y-1 ${theme.innerRule}`}>
                            {plan.terms.slice(0, 3).map((t) => (
                              <p key={t} className={`text-[11px] leading-snug ${theme.muted}`}>
                                · {t}
                              </p>
                            ))}
                          </div>
                        )}

                        {plan.pieces?.iron > 0 && (
                          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${theme.pill}`}>
                            <FaGift size={11} className="shrink-0" />
                            <span>Bonus: {plan.pieces.iron} ironing pieces included</span>
                          </div>
                        )}
                      </div>

                      <div
                        className={`w-full py-2.5 rounded-xl text-center text-xs font-semibold transition-colors ${
                          isCurrentActivePlan || isSelected
                            ? theme.ctaPrimary
                            : `border ${theme.ctaSecondary}`
                        }`}
                      >
                        {isCurrentActivePlan
                          ? 'Active on your account'
                          : hasRealSub
                          ? '1 active subscription allowed'
                          : isSelected
                          ? 'Selected'
                          : 'Select subscription'}
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </div>
      ))}

      {/* Selected Plan Checkout Bar (hidden when user already has an active Subscription) */}
      {selectedPlan && !hasRealSub && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-4 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#475569]">Selected plan</p>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {selectedPlan.label} — ₹{effectivePrice}
              </h3>
              <p className="text-xs text-[#475569]">
                {selectedPlan.kind === 'perks'
                  ? `Valid for ${selectedPlan.validityDays} days${
                      selectedPlan.freeDeliveryAbove !== null && selectedPlan.freeDeliveryAbove !== undefined
                        ? Number(selectedPlan.freeDeliveryAbove) <= 0
                          ? ' • Free pickup & delivery on every order'
                          : ` • Free pickup & delivery above ₹${selectedPlan.freeDeliveryAbove}`
                        : ''
                    }`
                  : `Valid for ${selectedPlan.validityDays} days • Instant & Premium lines excluded`}
              </p>
            </div>

            <form onSubmit={handleValidateCoupon} className="flex gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-56">
                <FaTags className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Plan coupon code"
                  className="input-field pl-9 uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={couponState.checking || !couponCode.trim()}
                className="btn-secondary shrink-0"
              >
                {couponState.checking ? 'Checking...' : 'Apply'}
              </button>
            </form>
          </div>

          {couponState.error && (
            <p className="text-xs font-medium text-red-600">{couponState.error}</p>
          )}
          {couponState.applied && (
            <p className="text-xs font-semibold text-emerald-700">
              Coupon {couponState.applied.code} applied! Final price: ₹{couponState.applied.price}
            </p>
          )}

          {!phonePeWebEnabled && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569]">
              <FaInfoCircle className="text-brand mt-0.5 shrink-0" />
              <span>
                Online subscription checkout is coming soon on web. Any active plan purchased on the Andes app is automatically recognized and applied here.
              </span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={purchasing || appConfig.subscriptionsEnabled === false}
              className="btn-primary w-full sm:w-auto px-8 py-3 disabled:opacity-50"
            >
              {couponState.applied?.employeeBenefit
                ? 'Activate Employee Benefit (₹0)'
                : appConfig.subscriptionsEnabled === false
                ? 'Subscriptions paused'
                : selectedPlan.isStudent && !studentVerification
                ? 'Verify college email to subscribe'
                : purchasing
                ? 'Starting checkout...'
                : `Subscribe for ₹${effectivePrice}`}
            </button>
          </div>
        </section>
      )}

      {/* Slim understated Andes Pass strip positioned below Subscriptions */}
      {!activeSub.unlimited && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] border-l-4 border-l-[#0A6FD8] px-4 py-3 text-xs">
          {activePass.active ? (
            <>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-semibold text-[#081B33]">Andes Pass</span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Active
                </span>
                <span className="text-[#526071]">
                  Free delivery ≥₹{activePass.freeDeliveryAbove ?? 149} · ₹{activePass.steamIroningRate ?? 10}/cloth steam iron · Priority slots &amp; 120-min guarantee
                </span>
              </div>
              <Link to="/dashboard/pass" className="font-semibold text-[#0A6FD8] hover:underline shrink-0">
                Manage pass →
              </Link>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-semibold text-[#081B33]">
                  Want VIP perks on pay-per-order?
                </span>
                <span className="rounded-full bg-[#FAF3E3] border border-[#E6D4AC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#8A6421]">
                  New Year&apos;s Eve Special
                </span>
                <span className="text-[#526071]">
                  Get Andes Pass for ₹{passCatalog.price}/mo (regular ₹{passCatalog.originalPrice}) — pairs cleanly with any Subscription.
                </span>
              </div>
              <Link to="/dashboard/pass" className="font-semibold text-[#0A6FD8] hover:underline shrink-0">
                View Andes Pass →
              </Link>
            </>
          )}
        </div>
      )}

      <StudentVerificationModal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        onVerified={(verification) => {
          setOfferData((prev) => ({
            ...(prev || {}),
            studentVerification: verification,
          }));
          toast.success('Student email verified! You can now subscribe to Student Plans.');
        }}
      />
    </div>
  );
};

export default SubscriptionsPage;
