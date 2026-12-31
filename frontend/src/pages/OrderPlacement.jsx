import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { FaArrowLeft, FaCheck } from 'react-icons/fa';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { validateCustomerName } from '../services/orderService';
import { trackEvent, trackError } from '../utils/analytics';

import CartReviewStep from '../components/checkout/CartReviewStep';
import PaymentSummaryStep from '../components/checkout/PaymentSummaryStep';
import { fetchFeeConfig, DEFAULT_FEE_CONFIG } from '../services/feeConfigService';
import {
  fetchAppConfig,
  DEFAULT_APP_CONFIG,
  checkAddressServiceability,
  computeCashback,
  getEffectiveCashbackConfig,
  resolveEffectiveDeliveryTerms,
} from '../services/appConfigService';
import { isIroningOnlyItem } from '../utils/serviceDetails';
import { subscribeToUserAddresses } from '../services/addressService';
import {
  buildPickupDateOptions,
  buildDropSlotInfo,
  hasConfirmedGpsPin,
} from '../utils/puneServiceability';
import {
  subscribeToWallet,
  spendFromWallet,
  reverseWalletSpend,
} from '../services/walletService';
import {
  fetchAvailableCoupons,
  validateAndComputeCoupon,
} from '../services/couponService';
import {
  isPhonePeWebEnabled,
  initiatePhonePeWebOrderPayment,
} from '../services/paymentService';
import {
  getActiveSubscriptionSummary,
  computePlanCoverEstimate,
  computePaidOrderPlanDiscount,
  fetchLiveSubscriptionStatus,
  fetchSubscriptionPlans,
  findBestPassUpsell,
  redeemEmployeeBenefitCoupon,
  invalidateLiveSubscriptionCache,
} from '../services/subscriptionService';
import {
  fetchLiveMembershipStatus,
  getActivePassSummary,
  computeClientSteamIroningPassDiscount,
  computeEffectiveDeliveryMembership,
} from '../services/passService';

const MIN_ORDER_VALUE = 149;

const OrderPlacement = () => {
  const {
    cart,
    cartMode,
    cartBillingMode,
    isPlanCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    placeOrder,
    clearCart,
    totalItems,
    totalPrice,
  } = useOrder();
  const { currentUser, saveCustomerName, refreshCurrentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [feeConfig, setFeeConfig] = useState(DEFAULT_FEE_CONFIG);
  const [appConfig, setAppConfig] = useState(DEFAULT_APP_CONFIG);
  const [riderTip, setRiderTip] = useState(10);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingPinAddress, setEditingPinAddress] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [proceedWithIroningAnyway, setProceedWithIroningAnyway] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Pickup/Drop slot state (driven by live store_settings/config.time_slots)
  const isInstant = cartMode === 'instant';
  const dateOptions = useMemo(
    () => buildPickupDateOptions(isInstant, appConfig.timeSlots),
    [isInstant, appConfig.timeSlots]
  );
  const [selectedDateIso, setSelectedDateIso] = useState(dateOptions[0]?.iso || '');
  const [selectedWindow, setSelectedWindow] = useState(
    dateOptions[0]?.windows?.find((w) => !w.passed)?.label ||
      dateOptions[0]?.windows?.[0]?.label ||
      '18:00 - 22:00'
  );

  // Wallet state
  const [walletState, setWalletState] = useState({ balance: 0, held: 0, spendable: 0 });
  const [useWallet, setUseWallet] = useState(false);

  // Coupon state
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const phonePeWebEnabled = isPhonePeWebEnabled();
  const prefilledUidRef = useRef(null);

  // Keep selected date/window valid if dateOptions changes (e.g. regular <-> instant or config loaded)
  useEffect(() => {
    const matchDay = dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0];
    if (!matchDay) return;
    if (matchDay.iso !== selectedDateIso) {
      setSelectedDateIso(matchDay.iso);
    }
    const currentWin = matchDay.windows.find((w) => w.label === selectedWindow && !w.passed);
    if (!currentWin) {
      const firstOpen = matchDay.windows.find((w) => !w.passed) || matchDay.windows[0];
      if (firstOpen?.label) setSelectedWindow(firstOpen.label);
    }
  }, [dateOptions, selectedDateIso, selectedWindow]);

  useEffect(() => {
    fetchFeeConfig().then(setFeeConfig).catch(() => {});
    fetchAppConfig().then(setAppConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (!currentUser?.uid || prefilledUidRef.current === currentUser.uid) return;
    prefilledUidRef.current = currentUser.uid;
    setContactPhone(currentUser.mobile || currentUser.phoneNumber || '');
    const existingName = String(
      currentUser.name || currentUser.fullName || currentUser.displayName || ''
    ).trim();
    if (!validateCustomerName(existingName)) {
      setCustomerName(existingName);
    }
  }, [currentUser]);

  // Auto-select user's default address from top-level `addresses`
  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsub = subscribeToUserAddresses(currentUser.uid, (list) => {
      setSelectedAddress((prev) => {
        const fresh = prev ? list.find((a) => a.id === prev.id) : null;
        if (fresh) return fresh;
        return list.find((a) => a.isDefault) || list[0] || null;
      });
    });
    return () => unsub();
  }, [currentUser?.uid]);

  // Subscribe to user's live wallet
  useEffect(() => {
    if (!currentUser?.uid) return;
    return subscribeToWallet(currentUser.uid, setWalletState);
  }, [currentUser?.uid]);

  // Load available coupons when entering step 2
  useEffect(() => {
    if (step !== 2 || !currentUser?.uid) return;
    fetchAvailableCoupons(currentUser.uid)
      .then(setAvailableCoupons)
      .catch(() => {});
  }, [step, currentUser?.uid]);

  useEffect(() => {
    if (location.state?.selectedSlot) {
      setStep(2);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const [liveSubStatus, setLiveSubStatus] = useState(null);
  const [regularPlans, setRegularPlans] = useState([]);

  useEffect(() => {
    fetchSubscriptionPlans()
      .then((res) => setRegularPlans(res.regular || []))
      .catch(() => {});
  }, []);

  // Sync exact remaining piece/kg balances + independent Andes Pass status (cached 30s per UID)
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
      .catch(() => {
        fetchLiveSubscriptionStatus(currentUser.uid)
          .then((res) => { if (alive && res) setLiveSubStatus(res); })
          .catch(() => {});
      });
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionUpdatedAt, currentUser?.passActive, currentUser?.passUpdatedAt]);

  // Subscription cover estimate (supports kg, piece, and combined plans + overflow)
  const activeSubscription = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveSubStatus?.subscription || liveSubStatus),
    [currentUser, liveSubStatus]
  );
  const activePass = useMemo(
    () => getActivePassSummary(currentUser, liveSubStatus),
    [currentUser, liveSubStatus]
  );
  const passSteamIroning = useMemo(
    () =>
      activeSubscription.unlimited || isPlanCart
        ? { discount: 0, qty: 0, rate: 10, lineDiscounts: {} }
        : computeClientSteamIroningPassDiscount(cart, activePass),
    [activeSubscription.unlimited, isPlanCart, cart, activePass]
  );
  const effectivePaidItemSubtotal = Math.max(0, totalPrice - Number(passSteamIroning.discount || 0));
  const effectiveMembershipForDelivery = useMemo(
    () => computeEffectiveDeliveryMembership(activePass, activeSubscription),
    [activePass, activeSubscription]
  );
  const planCover = useMemo(
    () => computePlanCoverEstimate(activeSubscription, cart, cartMode, cartBillingMode),
    [activeSubscription, cart, cartMode, cartBillingMode]
  );
  const planPercent = useMemo(
    () => computePaidOrderPlanDiscount(activeSubscription, cart, cartMode, cartBillingMode),
    [activeSubscription, cart, cartMode, cartBillingMode]
  );
  const passUpsell = useMemo(
    () => findBestPassUpsell(cart, regularPlans, activeSubscription, cartMode),
    [cart, regularPlans, activeSubscription, cartMode]
  );

  // Fee & threshold calculations synced dynamically with store_settings/config + per-user overrides
  const riderTipPresets = appConfig.riderTipOptions ?? [10, 20, 30];
  const riderTipMax = appConfig.riderTipMax ?? 200;
  const isUnlimitedBenefit = Boolean(activeSubscription.active && activeSubscription.unlimited);
  const convenienceFee = isUnlimitedBenefit
    ? 0
    : isInstant
    ? feeConfig.instantConvenienceFee
    : feeConfig.regularConvenienceFee;
  const deliveryTerms = useMemo(
    () =>
      resolveEffectiveDeliveryTerms({
        appConfig,
        feeConfig,
        activeSubscription: effectiveMembershipForDelivery,
        userDoc: currentUser,
        itemTotal: effectivePaidItemSubtotal,
        cartMode,
        planCover,
        appliedCoupon,
      }),
    [appConfig, feeConfig, effectiveMembershipForDelivery, currentUser, effectivePaidItemSubtotal, cartMode, planCover, appliedCoupon]
  );
  const minOrderValue = deliveryTerms.minOrderValue;
  const freeDeliveryThreshold = deliveryTerms.freeDeliveryThreshold;
  const planPickupsExhausted = deliveryTerms.planPickupsExhausted;
  const deliveryFee = deliveryTerms.deliveryFee;

  const itemTotalAfterPlan = isUnlimitedBenefit
    ? 0
    : Math.max(0, totalPrice - planCover.estimatedCoverAmount - planPercent.discount - passSteamIroning.discount);
  const couponsBlockedByPlan =
    isUnlimitedBenefit || planCover.usesPlan || planPercent.discount > 0;
  const effectiveCouponDiscount = couponsBlockedByPlan
    ? 0
    : Math.min(couponDiscount, itemTotalAfterPlan);

  // Automatically clear any applied coupon if blocked by plan cover / plan % discount or below minOrder
  useEffect(() => {
    if (!appliedCoupon) return;
    if (couponsBlockedByPlan) {
      setAppliedCoupon(null);
      setCouponDiscount(0);
      setCouponError('');
      return;
    }
    const minReq = Number(appliedCoupon.minOrder || 0);
    if (totalPrice <= 0 || (minReq > 0 && totalPrice < minReq)) {
      setAppliedCoupon(null);
      setCouponDiscount(0);
      setCouponError(
        minReq > 0 ? `Coupon ${appliedCoupon.code} requires a minimum order of ₹${minReq}.` : ''
      );
    }
  }, [totalPrice, appliedCoupon, couponsBlockedByPlan]);

  const subtotalBeforeWallet = Math.max(
    0,
    itemTotalAfterPlan +
      convenienceFee +
      deliveryFee +
      Math.max(0, Number(riderTip || 0)) -
      effectiveCouponDiscount
  );

  const walletApplied =
    useWallet && walletState.spendable > 0
      ? Math.min(walletState.spendable, subtotalBeforeWallet)
      : 0;

  const finalTotal = Math.max(0, subtotalBeforeWallet - walletApplied);
  const isBelowMOV =
    !isUnlimitedBenefit && !isPlanCart && !planCover.fullyCovered && minOrderValue > 0 && effectivePaidItemSubtotal < minOrderValue;
  const hasIroningItems = useMemo(() => cart.some((item) => isIroningOnlyItem(item)), [cart]);
  const serviceability = useMemo(
    () => checkAddressServiceability(selectedAddress, appConfig),
    [selectedAddress, appConfig]
  );
  const effectiveCashbackConfig = useMemo(
    () => getEffectiveCashbackConfig(appConfig.cashback, activeSubscription),
    [appConfig.cashback, activeSubscription]
  );
  const cashbackBase =
    isUnlimitedBenefit || isPlanCart
      ? 0
      : Math.max(0, itemTotalAfterPlan - effectiveCouponDiscount);
  const estimatedCashback = useMemo(
    () => computeCashback(cashbackBase, appConfig.cashback, activeSubscription),
    [cashbackBase, appConfig.cashback, activeSubscription]
  );
  const subscriptionOrderFields = planCover.orderFields || planPercent.orderFields || null;

  const selectedDayObj = dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0];
  const pickupTimeStr = `${selectedDayObj?.label || 'Today'} · ${selectedWindow}`;
  const dropSlotPreview = selectedDayObj
    ? buildDropSlotInfo(selectedDayObj.iso, selectedWindow, isInstant)
    : null;

  const handleApplyCouponCode = async (code) => {
    if (!currentUser?.uid) {
      toast.error('Please sign in to apply coupons.');
      return;
    }
    setCouponLoading(true);
    setCouponError('');
    try {
      const upper = String(code || '').trim().toUpperCase();
      const tryRedeemEmployee = async () => {
        const empRes = await redeemEmployeeBenefitCoupon(upper);
        if (empRes?.ok && empRes?.activated) {
          invalidateLiveSubscriptionCache();
          await refreshCurrentUser?.();
          const fresh = await fetchLiveSubscriptionStatus(currentUser.uid, true).catch(() => null);
          if (fresh) setLiveSubStatus(fresh);
          setAppliedCoupon(null);
          setCouponDiscount(0);
          toast.success(empRes.message || 'Employee Benefit activated! Every item is now ₹0.');
          return { handled: true };
        }
        return { handled: false, empRes };
      };

      if (upper.startsWith('EMP-')) {
        const { handled, empRes } = await tryRedeemEmployee();
        if (!handled) {
          setCouponError(empRes?.message || 'Could not redeem Employee Benefit coupon.');
        }
        return;
      }

      const res = await validateAndComputeCoupon({
        code,
        uid: currentUser.uid,
        itemTotal: totalPrice,
        couponsList: availableCoupons,
      });
      if (!res.valid) {
        // Fallback: support custom-named Employee Benefit codes without an EMP- prefix
        const { handled, empRes } = await tryRedeemEmployee();
        if (handled) return;
        const empMsg = String(empRes?.message || '');
        const isSpecificEmpError =
          empRes?.employeeBenefit &&
          empMsg &&
          !/invalid employee benefit coupon code/i.test(empMsg);
        setCouponError(isSpecificEmpError ? empMsg : (res.error || 'Invalid coupon code.'));
        trackEvent('Coupon Failed', { coupon_code: upper, reason: isSpecificEmpError ? 'employee_benefit_error' : (res.error || 'invalid') });
        setAppliedCoupon(null);
        setCouponDiscount(0);
      } else {
        setAppliedCoupon(res.coupon);
        setCouponDiscount(res.discount);
        trackEvent('Coupon Applied', { coupon_code: res.coupon.code, discount_amount: Number(res.discount || 0), cart_total: Number(totalPrice || 0) });
        toast.success(`Coupon ${res.coupon.code} applied — saved ₹${res.discount.toFixed(0)}!`);
      }
    } catch (err) {
      setCouponError(err?.message || 'Could not validate coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponError('');
  };

  const handleProceedToSummary = () => {
    if (isBelowMOV) {
      toast.error(`Minimum order value is ₹${minOrderValue}`);
      return;
    }
    if (!currentUser) {
      navigate('/login', { state: { from: '/order' } });
      return;
    }
    if (window.fbq) {
      window.fbq('track', 'InitiateCheckout', { currency: 'INR', value: totalPrice });
    }
    trackEvent('Checkout Step Viewed', {
      step: 2,
      step_name: 'payment_summary',
      cart_total: Number(totalPrice || 0),
      item_count: cart.length,
      service_mode: isInstant ? 'instant_4h' : 'standard_24h',
    });
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    if (loading) return;
    if (!Array.isArray(cart) || cart.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }
    if (isBelowMOV) {
      toast.error(`Minimum order value is ₹${minOrderValue}`);
      return;
    }
    if (isInstant && appConfig.instantEnabled === false) {
      toast.error(appConfig.instantPausedMessage || 'Andes Instant is currently paused.');
      return;
    }
    if (!selectedAddress) {
      toast.error('Please select or add a Pune pickup address.');
      return;
    }
    if (!hasConfirmedGpsPin(selectedAddress)) {
      toast.info('Please place your GPS pin on the map so we can detect your exact area.');
      setEditingPinAddress(selectedAddress);
      setAddressModalOpen(true);
      return;
    }
    if (!serviceability.ok) {
      toast.error(serviceability.message || 'This address is currently outside our serviceable area.');
      return;
    }
    const cleanName = String(customerName || '').trim();
    const nameErr = validateCustomerName(cleanName);
    if (nameErr) {
      toast.error(nameErr);
      return;
    }
    const cleanDigits = String(contactPhone || '').replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    let walletDebitId = null;

    try {
      // Save missing or updated customer name to users/{uid} so they only enter it once
      const existingProfileName = String(
        currentUser?.name || currentUser?.fullName || ''
      ).trim();
      if (!existingProfileName || existingProfileName.toLowerCase() === 'unknown') {
        await saveCustomerName(cleanName).catch(() => {});
      }

      const userWithName = {
        ...currentUser,
        name: cleanName,
        fullName: cleanName,
        displayName: cleanName,
      };

      const customEnabledPerks = Array.isArray(activeSubscription.orderPerks)
        ? activeSubscription.orderPerks.filter((p) => p && p.enabled !== false && p.key)
        : [];
      const customPerkFlags = Object.fromEntries(customEnabledPerks.map((p) => [p.key, true]));
      const mergedPassPerks = {
        ...customPerkFlags,
        ...(activeSubscription.separateWash || activePass.separateWash ? { separateWash: true } : {}),
        ...(activeSubscription.freeSteamIroningUpgrade || activePass.freeSteamIroningUpgrade ? { freeSteamIroningUpgrade: true } : {}),
        ...(activeSubscription.prioritySlots || activePass.prioritySlots ? { prioritySlots: true } : {}),
        ...(activeSubscription.ecoFriendly || activePass.ecoFriendly ? { ecoFriendly: true } : {}),
        ...(activeSubscription.support24x7 || activePass.prioritySupport ? { support24x7: true, prioritySupport: true } : {}),
        ...(activeSubscription.guarantee120Min || activePass.guarantee120Min ? { guarantee120Min: true } : {}),
      };
      const hasAnyPerk = activeSubscription.active || activePass.active;
      const activePassPerkFields = hasAnyPerk && (Object.keys(mergedPassPerks).length > 0 || customEnabledPerks.length > 0)
        ? {
            ...(activePass.active ? { passApplied: true, passPlanId: activePass.planId || 'andes_pass', passSteamIroningDiscount: passSteamIroning.discount } : {}),
            activePassLabel: activePass.active ? (activePass.label || 'Andes Pass') : (activeSubscription.label || 'Andes Subscription'),
            passPerks: {
              ...mergedPassPerks,
              ...(activePass.active && activePass.freeDeliveryAbove !== null
                ? { freeDeliveryAbove: Number(activePass.freeDeliveryAbove) }
                : activeSubscription.freeDeliveryAbove !== null && activeSubscription.freeDeliveryAbove !== undefined
                  ? { freeDeliveryAbove: Number(activeSubscription.freeDeliveryAbove) }
                  : {}),
            },
            ...(customEnabledPerks.length > 0
              ? { orderPerkLabels: customEnabledPerks.map((p) => p.label) }
              : {}),
            ...mergedPassPerks,
          }
        : {};
      const mergedSubOrderFields = subscriptionOrderFields || Object.keys(activePassPerkFields).length > 0
        ? { ...(subscriptionOrderFields || {}), ...activePassPerkFields }
        : null;

      // Handle PhonePe Web Standard Checkout flow
      if (paymentMethod === 'phonepe' && finalTotal > 0) {
        const res = await initiatePhonePeWebOrderPayment({
          user: userWithName,
          customerName: cleanName,
          cart,
          cartMode: cartMode || 'regular',
          addressObj: selectedAddress,
          contactPhone,
          pickupDate: selectedDayObj?.iso,
          pickupTime: pickupTimeStr,
          dropDate: dropSlotPreview?.dropDate,
          dropTime: dropSlotPreview?.dropTime,
          addPaperBag: false,
          riderTip,
          convenienceFee,
          deliveryFee,
          otherCharges: 0,
          couponCode: appliedCoupon?.code || null,
          couponDiscount: effectiveCouponDiscount,
          walletAmountUsed: walletApplied,
          payableAmount: finalTotal,
          subscriptionOrderFields: mergedSubOrderFields,
        });

        if (res.redirectUrl) {
          window.location.href = res.redirectUrl;
          return;
        }
        toast.info(
          res.message ||
            'Online checkout is being activated. Please select Pay on Delivery to place your order right now.'
        );
        setPaymentMethod('cod');
        setLoading(false);
        return;
      }

      // Debit wallet atomically via Cloud Function before writing order
      if (walletApplied > 0) {
        const spendRes = await spendFromWallet(walletApplied);
        walletDebitId = spendRes.debitId || null;
      }

      const created = await placeOrder({
        deliverySlot: pickupTimeStr,
        pickupDate: selectedDayObj?.iso,
        pickupTime: pickupTimeStr,
        dropDate: dropSlotPreview?.dropDate,
        dropTime: dropSlotPreview?.dropTime,
        ultraFastDelivery: isInstant,
        addPaperBag: false,
        riderTip,
        otherCharges: 0,
        finalTotal,
        deliveryAddress: selectedAddress,
        convenienceFee,
        deliveryFee,
        couponCode: appliedCoupon?.code || null,
        couponDiscount: effectiveCouponDiscount,
        walletAmountUsed: walletApplied,
        paymentMethod: finalTotal === 0 && walletApplied > 0 ? 'wallet' : 'cod',
        paymentStatus: 'pending',
        customerName: cleanName,
        userPhone: contactPhone,
        proceedWithIroningAnyway: hasIroningItems ? proceedWithIroningAnyway : false,
        specialInstructions: String(specialInstructions || '').trim(),
        highDemandAreaHit: Boolean(serviceability.highDemandHit),
        subscriptionOrderFields: mergedSubOrderFields,
      });

      navigate('/order-confirmation', {
        state: {
          orderId: created?.id,
          finalTotal,
          pickupTime: pickupTimeStr,
          dropTime: dropSlotPreview?.dropTime,
        },
      });
    } catch (error) {
      console.error('Order placement failed:', error);
      trackError('order_placement_failed', {
        code: error?.code,
        message: error?.message,
        context: isInstant ? 'checkout_instant' : 'checkout_standard',
      });
      // Roll back wallet spend if order creation failed
      if (walletDebitId) {
        await reverseWalletSpend(walletDebitId).catch(() => {});
      }
      toast.error(error?.message || 'Could not place your order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] pt-[74px] sm:pt-24 pb-16">
      <Helmet>
        <title>Checkout | Andes Laundry</title>
        <meta name="description" content="Review your cart, pick a Pune pickup slot, and place your Andes laundry order." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate(-1) : setStep(1))}
            aria-label="Go back"
            className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:text-brand transition-colors"
          >
            <FaArrowLeft size={13} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">
              {step === 1 ? 'Review cart' : 'Pickup & payment'}
            </h1>
            <p className="text-xs text-[#475569]">
              Step {step} of 2
            </p>
          </div>
        </div>

        {/* Clean Stepper */}
        <div className="flex items-center gap-3 mb-7">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
              {step > 1 ? <FaCheck size={10} /> : '1'}
            </span>
            <span className="text-xs font-semibold text-[#0F172A]">Cart</span>
          </div>
          <div className="flex-1 h-0.5 bg-[#E2E8F0] overflow-hidden rounded-full">
            <div
              className={`h-full bg-brand transition-all duration-300 ${
                step === 2 ? 'w-full' : 'w-0'
              }`}
            />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                step === 2
                  ? 'bg-brand text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569]'
              }`}
            >
              2
            </span>
            <span
              className={`text-xs font-semibold ${
                step === 2 ? 'text-[#0F172A]' : 'text-[#475569]'
              }`}
            >
              Summary
            </span>
          </div>
        </div>

        {step === 1 ? (
          <CartReviewStep
            cart={cart}
            cartMode={cartMode}
            cartBillingMode={cartBillingMode}
            activeSubscription={activeSubscription}
            activePass={activePass}
            passSteamIroning={passSteamIroning}
            planCover={planCover}
            planPercent={planPercent}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            clearCart={clearCart}
            totalPrice={totalPrice}
            isBelowMOV={isBelowMOV}
            minOrderValue={minOrderValue}
            onNext={handleProceedToSummary}
            addToCart={addToCart}
          />
        ) : (
          <PaymentSummaryStep
            totalPrice={totalPrice}
            effectiveItemTotal={effectivePaidItemSubtotal}
            cartMode={cartMode}
            cartBillingMode={cartBillingMode}
            standardTurnaroundHours={appConfig.standardTurnaroundHours}
            riderTip={riderTip}
            setRiderTip={setRiderTip}
            riderTipPresets={riderTipPresets}
            riderTipMax={riderTipMax}
            convenienceFee={convenienceFee}
            deliveryFee={deliveryFee}
            deliveryFreeLabel={deliveryTerms.deliveryFreeLabel}
            freeDeliveryThreshold={freeDeliveryThreshold}
            strikeDeliveryFee={deliveryTerms.strikeDeliveryFee}
            planPickupsExhausted={planPickupsExhausted}
            dateOptions={dateOptions}
            selectedDateIso={selectedDateIso}
            setSelectedDateIso={setSelectedDateIso}
            selectedWindow={selectedWindow}
            setSelectedWindow={setSelectedWindow}
            dropSlotPreview={dropSlotPreview}
            selectedAddress={selectedAddress}
            setSelectedAddress={setSelectedAddress}
            customerName={customerName}
            setCustomerName={setCustomerName}
            contactPhone={contactPhone}
            setContactPhone={setContactPhone}
            availableCoupons={availableCoupons}
            appliedCoupon={appliedCoupon}
            couponDiscount={effectiveCouponDiscount}
            onApplyCouponCode={handleApplyCouponCode}
            onRemoveCoupon={handleRemoveCoupon}
            couponLoading={couponLoading}
            couponError={couponError}
            walletSpendable={walletState.spendable}
            useWallet={useWallet}
            setUseWallet={setUseWallet}
            walletApplied={walletApplied}
            activeSubscription={activeSubscription}
            activePass={activePass}
            passSteamIroning={passSteamIroning}
            subscriptionCoveredEstimate={planCover.estimatedCoverAmount}
            planCover={planCover}
            planPercent={planPercent}
            passUpsell={passUpsell}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            phonePeWebEnabled={phonePeWebEnabled}
            hasIroningItems={hasIroningItems}
            proceedWithIroningAnyway={proceedWithIroningAnyway}
            setProceedWithIroningAnyway={setProceedWithIroningAnyway}
            specialInstructions={specialInstructions}
            setSpecialInstructions={setSpecialInstructions}
            serviceability={serviceability}
            cashbackConfig={effectiveCashbackConfig}
            estimatedCashback={estimatedCashback}
            cashbackBase={cashbackBase}
            finalTotal={finalTotal}
            onPlaceOrder={handlePlaceOrder}
            loading={loading}
            addressModalOpen={addressModalOpen}
            setAddressModalOpen={setAddressModalOpen}
            editingPinAddress={editingPinAddress}
            setEditingPinAddress={setEditingPinAddress}
          />
        )}
      </div>
    </div>
  );
};

export default OrderPlacement;
