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
  activateSubscriptionViaZoho,
  PIECE_KEYS,
  PIECE_LABELS,
} from '../services/subscriptionService';
import StudentVerificationModal from '../components/StudentVerificationModal';
import { DEFAULT_APP_CONFIG, fetchAppConfig } from '../services/appConfigService';
import { payWithZoho, refundZohoPayment } from '../services/zohoPaymentService';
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
import EmployeeBenefitCard from '../components/EmployeeBenefitCard';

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
  const [benefitCode, setBenefitCode] = useState('');
  const [benefitRedeeming, setBenefitRedeeming] = useState(false);
  const [benefitError, setBenefitError] = useState('');
  const [purchasing, setPurchasing] = useState(false);
  const [showPublicPlans, setShowPublicPlans] = useState(false);

  const [liveStatus, setLiveStatus] = useState(null);
  const [offerData, setOfferData] = useState(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const activeSub = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveStatus),
    [currentUser, liveStatus]
  );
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

  // Always sync with getSubscriptionStatus when signed in so split/manual activations show immediately
  useEffect(() => {
    if (!currentUser?.uid) {
      setLiveStatus(null);
      return;
    }
    let alive = true;
    fetchLiveSubscriptionStatus(currentUser.uid, true)
      .then((res) => {
        if (alive && res) setLiveStatus(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionUpdatedAt]);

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

  const displayedPlans = tab === 'student' ? plans.student : plans.regular;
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

  const handleRedeemBenefitCode = async (e) => {
    e?.preventDefault?.();
    const cleaned = benefitCode.trim().toUpperCase();
    if (!cleaned || benefitRedeeming) return;
    setBenefitRedeeming(true);
    setBenefitError('');
    try {
      const data = await redeemEmployeeBenefitCoupon(cleaned);
      if (data?.ok && data?.activated) {
        toast.success(data.message || 'Employee Benefit activated! Every item is now ₹0.');
        setBenefitCode('');
        invalidateLiveSubscriptionCache();
        await refreshCurrentUser?.();
        if (currentUser?.uid) {
          const fresh = await fetchLiveSubscriptionStatus(currentUser.uid, true).catch(() => null);
          if (fresh) setLiveStatus(fresh);
        }
      } else {
        setBenefitError(data?.message || 'Could not redeem that code.');
      }
    } catch (err) {
      setBenefitError(err?.message || 'Could not redeem that code.');
    } finally {
      setBenefitRedeeming(false);
    }
  };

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
    if (couponState.applied?.employeeBenefit && couponState.applied?.code) {
      setPurchasing(true);
      try {
        const res = await redeemEmployeeBenefitCoupon(couponState.applied.code);
        if (res?.ok && res?.activated) {
          toast.success(res.message || 'Employee Benefit activated! Every item is now ₹0.');
          setCouponCode('');
          setCouponState({ checking: false, applied: null, error: '' });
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
      toast.info('₹0 pass activations cannot be processed through Zoho. Please contact support to apply this coupon.');
      return;
    }
    setPurchasing(true);
    let zohoPayment = null;
    try {
      zohoPayment = await payWithZoho({
        amount: effectivePrice,
        description: `Andes ${selectedPlan.label}`,
        name: currentUser?.name || currentUser?.fullName || '',
        email: currentUser?.email || '',
        phone: currentUser?.mobile || currentUser?.phoneNumber || '',
      });

      const res = await activateSubscriptionViaZoho({
        paymentId: zohoPayment.payment_id,
        sessionId: zohoPayment.payments_session_id,
        signature: zohoPayment.signature,
        planId: selectedPlan.id,
        couponCode: couponState.applied?.code || '',
      });

      if (res?.active) {
        toast.success(`Your ${selectedPlan.label} is now active!`);
        await refreshCurrentUser?.();
      } else {
        throw new Error('Plan could not be activated yet.');
      }
    } catch (err) {
      if (zohoPayment?.payment_id) {
        const refunded = await refundZohoPayment({
          paymentId: zohoPayment.payment_id,
          sessionId: zohoPayment.payments_session_id,
          signature: zohoPayment.signature,
        }).catch(() => null);
        toast.error(
          refunded
            ? `${err?.message || 'Could not activate plan.'} Your Zoho payment was refunded.`
            : err?.message || 'Could not activate plan. Please contact support.'
        );
      } else {
        toast.error(err?.message || 'Could not complete plan checkout.');
      }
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
        <title>Laundry Plans | Andes Laundry</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {activeSub.active && activeSub.unlimited ? 'Your Andes membership' : 'Andes laundry plans'}
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            {activeSub.active && activeSub.unlimited
              ? 'Unlimited complimentary access across every Andes service, web and mobile.'
              : 'Prepaid kg and piece plans that auto-apply at checkout across web and mobile.'}
          </p>
        </div>

        {!(activeSub.active && activeSub.unlimited) && plans.student.length > 0 && (
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#E2E8F0] self-start">
            <button
              type="button"
              onClick={() => {
                setTab('regular');
                setSelectedPlanId(plans.regular[0]?.id || null);
                setCouponState({ checking: false, applied: null, error: '' });
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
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
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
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

      {/* Employee Benefit Code Redeem Bar */}
      {!activeSub.unlimited && currentUser?.uid && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-950">
              <FaGift className="text-emerald-600" size={12} />
              Have an Employee Benefit code?
            </p>
            <p className="text-[11.5px] text-emerald-900/80 mt-0.5">
              One-time code locked to your staff personal phone number. Unlocks unlimited ₹0 orders.
            </p>
            {benefitError && (
              <p className="text-xs font-semibold text-red-600 mt-1">{benefitError}</p>
            )}
          </div>
          <form onSubmit={handleRedeemBenefitCode} className="flex gap-2 w-full sm:w-auto shrink-0">
            <input
              type="text"
              value={benefitCode}
              onChange={(e) => {
                setBenefitCode(e.target.value.toUpperCase());
                setBenefitError('');
              }}
              placeholder="EMP-XXXX-XXXX"
              className="input-field uppercase font-mono text-xs flex-1 sm:w-44 bg-white"
            />
            <button
              type="submit"
              disabled={benefitRedeeming || !benefitCode.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors shrink-0 disabled:opacity-50"
            >
              {benefitRedeeming ? 'Activating...' : 'Activate'}
            </button>
          </form>
        </section>
      )}

      {/* Active Subscription Status Card */}
      {activeSub.active && activeSub.unlimited ? (
        <EmployeeBenefitCard
          variant="hero"
          activeSub={activeSub}
          memberName={currentUser?.name || currentUser?.fullName || ''}
          memberPhone={currentUser?.mobile || currentUser?.phoneNumber || ''}
        />
      ) : activeSub.active && (
        <section className="bg-white rounded-2xl border border-emerald-200 shadow-soft p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FaCrown size={20} />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Your active plan
                </p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    {activeSub.label || (activeSub.unlimited ? 'Employee Benefit' : 'Active Pass')}
                  </h2>
                  <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {activeSub.unlimited ? 'Unlimited · ₹0 on all items' : activeSub.usedUp ? 'Used up' : 'Active'}
                  </span>
                  {!activeSub.unlimited && typeof activeSub.daysLeft === 'number' && (
                    <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                      {activeSub.daysLeft}d left
                    </span>
                  )}
                  {!activeSub.unlimited && typeof activeSub.pickupsLeft === 'number' && (
                    <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                      {activeSub.pickupsLeft} pickup{activeSub.pickupsLeft === 1 ? '' : 's'} left
                    </span>
                  )}
                  {!activeSub.unlimited && activeSub.walletCashbackPercent > 0 && (
                    <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
                      {activeSub.walletCashbackPercent}% wallet cashback
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#475569] mt-0.5">
                  {activeSub.unlimited
                    ? 'Active until revoked by Andes • Every service, fee, and pickup is ₹0'
                    : (
                      <>
                        {activeSub.startDate
                          ? `Started ${activeSub.startDate.toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })} • `
                          : ''}
                        {activeSub.expiryDate
                          ? `Expires on ${activeSub.expiryDate.toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}`
                          : 'Auto-applied on eligible regular wash orders'}
                      </>
                    )}
                </p>
                {activeSub.carriedOver && (
                  <p className="text-xs font-medium text-emerald-700 mt-1">
                    Includes carried over: {activeSub.carriedOver}
                  </p>
                )}
              </div>
            </div>

            <Link to="/services" className="btn-primary text-xs">
              <span>{activeSub.unlimited ? 'Place ₹0 order' : 'Use plan in cart'}</span>
              <FaArrowRight size={10} />
            </Link>
          </div>

          {!activeSub.unlimited && activeSub.planKg > 0 && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#475569]">
                  Used {activeSub.usedKg.toFixed(1)} kg of {activeSub.planKg} kg
                </span>
                <span className="text-emerald-700">
                  {activeSub.remainingKg.toFixed(1)} kg remaining
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${usedPct}%` }}
                />
              </div>
            </div>
          )}

          {!activeSub.unlimited && PIECE_KEYS.some((k) => (activeSub.pieces?.[k] || 0) > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {PIECE_KEYS.filter((k) => (activeSub.pieces?.[k] || 0) > 0).map((k) => {
                const total = activeSub.pieces[k] || 0;
                const left = activeSub.piecesLeft?.[k] ?? total;
                const used = Math.max(0, total - left);
                const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
                return (
                  <div
                    key={k}
                    className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">{PIECE_LABELS[k]}</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {left}/{total} left
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${100 - pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedPlans.map((plan) => {
            const isCurrentActivePlan =
              activeSub.active &&
              (activeSub.planId === plan.id ||
                (activeSub.label &&
                  activeSub.label.toLowerCase() === plan.label.toLowerCase() &&
                  !activeSub.planId));
            const isSelected = selectedPlan?.id === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  setSelectedPlanId(plan.id);
                  setCouponState({ checking: false, applied: null, error: '' });
                }}
                className={`text-left bg-white rounded-2xl border p-6 transition-all flex flex-col justify-between gap-5 ${
                  isCurrentActivePlan
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-soft'
                    : isSelected
                    ? 'border-brand ring-2 ring-brand/15 shadow-brand-soft'
                    : 'border-[#E2E8F0] shadow-soft hover:border-slate-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-brand bg-brand-light px-2.5 py-1 rounded-lg">
                      {plan.validityDays} days
                    </span>
                    {isCurrentActivePlan ? (
                      <span className="text-[11px] font-bold bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                        Your active plan
                      </span>
                    ) : (
                      plan.badge && (
                        <span className="text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                          {plan.badge}
                        </span>
                      )
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0F172A]">{plan.label}</h3>
                    <p className="text-xs text-[#475569] mt-0.5">{plan.subtitle}</p>
                  </div>

                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="font-display text-3xl font-bold text-[#0F172A]">
                      ₹{plan.price}
                    </span>
                    {plan.originalPrice > plan.price && (
                      <span className="text-sm text-slate-400 line-through">
                        ₹{plan.originalPrice}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-[#475569]">
                    {plan.cardLines && plan.cardLines.length > 0 ? (
                      plan.cardLines.map((line) => (
                        <li key={line} className="flex items-center gap-2">
                          <FaCheckCircle className="text-emerald-600 shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))
                    ) : (
                      <>
                        {plan.kg > 0 && (
                          <li className="flex items-center gap-2">
                            <FaCheckCircle className="text-emerald-600 shrink-0" />
                            <span>
                              {plan.kg} kg {plan.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron'}
                            </span>
                          </li>
                        )}
                        {plan.pieces?.dry_cleaning > 0 && (
                          <li className="flex items-center gap-2">
                            <FaCheckCircle className="text-emerald-600 shrink-0" />
                            <span>{plan.pieces.dry_cleaning} dry cleaning pieces</span>
                          </li>
                        )}
                        {plan.pieces?.shoe_cleaning > 0 && (
                          <li className="flex items-center gap-2">
                            <FaCheckCircle className="text-emerald-600 shrink-0" />
                            <span>{plan.pieces.shoe_cleaning} shoe cleaning pairs</span>
                          </li>
                        )}
                        <li className="flex items-center gap-2">
                          <FaCheckCircle className="text-emerald-600 shrink-0" />
                          <span>
                            {plan.pickupSummary ||
                              (plan.pickupCount > 0
                                ? `${plan.pickupCount} pickups per ${plan.pickupPer}`
                                : 'Unlimited pickups')}
                          </span>
                        </li>
                      </>
                    )}
                    {plan.cardLines?.length > 0 && plan.pickupSummary && (
                      <li className="flex items-center gap-2">
                        <FaCalendarAlt className="text-brand shrink-0" />
                        <span>{plan.pickupSummary}</span>
                      </li>
                    )}
                    {plan.bonusText && (
                      <li className="flex items-center gap-2 text-brand font-semibold">
                        <FaCheckCircle className="text-brand shrink-0" />
                        <span>{plan.bonusText}</span>
                      </li>
                    )}
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.terms && plan.terms.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1">
                      {plan.terms.slice(0, 3).map((t) => (
                        <p key={t} className="text-[11px] text-slate-500 leading-snug">
                          • {t}
                        </p>
                      ))}
                    </div>
                  )}

                  {plan.pieces?.iron > 0 && (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200/80">
                      <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                        <FaGift size={11} />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500 text-white">
                          BONUS
                        </span>
                        <span className="text-xs font-semibold text-amber-950">
                          {plan.pieces.iron} ironing pieces included
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div
                  className={`w-full py-2.5 rounded-xl text-center text-xs font-semibold ${
                    isCurrentActivePlan
                      ? 'bg-emerald-600 text-white'
                      : isSelected
                      ? 'bg-brand text-white'
                      : 'bg-slate-100 text-[#0F172A]'
                  }`}
                >
                  {isCurrentActivePlan
                    ? 'Active on your account'
                    : activeSub.active
                    ? 'Available after current pass ends'
                    : isSelected
                    ? 'Selected'
                    : 'Select plan'}
                </div>
              </button>
            );
          })}
        </div>
      ))}

      {/* Selected Plan Checkout Bar (hidden when user already has an active pass) */}
      {selectedPlan && !activeSub.active && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#475569]">Selected plan</p>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {selectedPlan.label} — ₹{effectivePrice}
              </h3>
              <p className="text-xs text-[#475569]">
                Valid for {selectedPlan.validityDays} days • Instant & Premium lines excluded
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

          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569]">
            <FaInfoCircle className="text-brand mt-0.5 shrink-0" />
            <span>
              Pay securely via Zoho Payments (UPI, cards, net banking, and wallets). Active plans sync automatically across web and the Andes mobile app.
            </span>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={purchasing || appConfig.subscriptionsEnabled === false}
              className="btn-primary px-8 py-3 disabled:opacity-50"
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
