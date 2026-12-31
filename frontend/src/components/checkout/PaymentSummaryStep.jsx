import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaClock,
  FaTags,
  FaWallet,
  FaFileInvoice,
  FaChevronDown,
  FaChevronUp,
  FaShieldAlt,
  FaPlus,
  FaCheck,
  FaBolt,
  FaMoneyBillWave,
  FaMobileAlt,
  FaCrown,
  FaTimes,
} from 'react-icons/fa';
import AddressList from '../AddressList';
import RiderTipCard from './RiderTipCard';
import { getTierTheme } from '../../utils/tierTheme';
import { hasConfirmedGpsPin } from '../../utils/puneServiceability';

const PaymentSummaryStep = ({
  totalPrice,
  effectiveItemTotal = null,
  cartMode,
  cartBillingMode = '',
  standardTurnaroundHours = 48,
  riderTip = 0,
  setRiderTip,
  riderTipPresets = [10, 20, 30],
  riderTipMax = 200,
  convenienceFee,
  deliveryFee,
  deliveryFreeLabel = '',
  freeDeliveryThreshold = 300,
  strikeDeliveryFee = null,
  planPickupsExhausted = false,
  // Slot state
  dateOptions,
  selectedDateIso,
  setSelectedDateIso,
  selectedWindow,
  setSelectedWindow,
  dropSlotPreview,
  // Address, name & phone
  selectedAddress,
  setSelectedAddress,
  customerName,
  setCustomerName,
  contactPhone,
  setContactPhone,
  // Coupons
  availableCoupons = [],
  appliedCoupon = null,
  couponDiscount = 0,
  onApplyCouponCode,
  onRemoveCoupon,
  couponLoading = false,
  couponError = '',
  // Wallet
  walletSpendable = 0,
  useWallet = false,
  setUseWallet,
  walletApplied = 0,
  // Subscription cover + independent Andes Pass
  activeSubscription = null,
  activePass = null,
  passSteamIroning = null,
  subscriptionCoveredEstimate = 0,
  planCover = null,
  planPercent = null,
  passUpsell = null,
  // Payment method
  paymentMethod = 'cod',
  setPaymentMethod,
  phonePeWebEnabled = false,
  // Ironing disclaimer, instructions, serviceability & cashback (mobile 2.5.9+ parity)
  hasIroningItems = false,
  proceedWithIroningAnyway = false,
  setProceedWithIroningAnyway,
  specialInstructions = '',
  setSpecialInstructions,
  serviceability = { ok: true, highDemandHit: false },
  cashbackConfig = null,
  estimatedCashback = 0,
  cashbackBase = 0,
  // Totals & submit
  finalTotal,
  onPlaceOrder,
  loading,
  addressModalOpen,
  setAddressModalOpen,
  editingPinAddress,
  setEditingPinAddress,
}) => {
  const [internalAddressModalOpen, setInternalAddressModalOpen] = useState(false);
  const [internalEditingPinAddress, setInternalEditingPinAddress] = useState(null);
  const showAddressModal =
    typeof addressModalOpen === 'boolean' ? addressModalOpen : internalAddressModalOpen;
  const setShowAddressModal = setAddressModalOpen || setInternalAddressModalOpen;
  const currentEditingPinAddress =
    editingPinAddress !== undefined ? editingPinAddress : internalEditingPinAddress;
  const updateEditingPinAddress = setEditingPinAddress || setInternalEditingPinAddress;
  const addressHasPin = selectedAddress ? hasConfirmedGpsPin(selectedAddress) : false;
  const [couponInput, setCouponInput] = useState('');
  const [showCouponsList, setShowCouponsList] = useState(false);
  const [showBillDetails, setShowBillDetails] = useState(true);

  const selectedDay = dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0];

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    onApplyCouponCode?.(couponInput.trim().toUpperCase());
  };

  return (
    <div className="space-y-5 pb-32 lg:pb-8">
      {/* 1. PICKUP & DELIVERY ADDRESS */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
              <FaMapMarkerAlt size={15} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#0F172A]">
                Pickup & delivery address
              </h3>
              <p className="text-xs text-[#475569]">Pune serviceable locations (411xxx)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              updateEditingPinAddress(null);
              setShowAddressModal(true);
            }}
            className="text-xs font-semibold text-brand bg-brand-light px-3.5 py-2 rounded-xl hover:bg-brand hover:text-white transition-colors"
          >
            {selectedAddress ? 'Change' : 'Select'}
          </button>
        </div>

        {selectedAddress ? (
          <div className="bg-[#F8FAFC] rounded-xl p-4 border border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-[#0F172A]">
                {selectedAddress.addressType || selectedAddress.scTitle || 'Saved address'}
              </span>
              {selectedAddress.pincode && (
                <span className="text-[11px] font-medium text-[#475569] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                  {selectedAddress.pincode}
                </span>
              )}
            </div>
            <p className="text-sm text-[#475569] mt-1">
              {selectedAddress.address || selectedAddress.scAddress}
            </p>
            {(selectedAddress.landmark || selectedAddress.area) && (
              <p className="text-xs text-slate-500 mt-1">
                {[
                  selectedAddress.landmark ? `Near ${selectedAddress.landmark}` : '',
                  selectedAddress.area || selectedAddress.scCity,
                  'Pune',
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            )}
            {selectedAddress && !addressHasPin && (
              <div className="mt-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
                <p className="font-semibold text-amber-950">
                  GPS map pin required so we detect your exact area and assign the right rider.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    updateEditingPinAddress(selectedAddress);
                    setShowAddressModal(true);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700"
                >
                  Place pin on map
                </button>
              </div>
            )}
            {!serviceability.ok && (
              <div className="mt-2.5 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 space-y-0.5">
                {serviceability.title && (
                  <p className="font-bold text-amber-950">{serviceability.title}</p>
                )}
                <p className="font-medium text-amber-900">{serviceability.message}</p>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddressModal(true)}
            className="w-full py-7 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-[#475569] hover:border-brand hover:text-brand hover:bg-brand-light/30 transition-colors"
          >
            <FaPlus size={14} />
            <span className="text-xs font-semibold">Select or add a Pune address</span>
          </button>
        )}
      </section>

      {/* 2. CONTACT DETAILS (NAME + MOBILE) */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
            <FaPhoneAlt size={14} />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#0F172A]">Contact details</h3>
            <p className="text-xs text-[#475569]">Used for rider coordination and OTP handovers</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="checkout-customer-name" className="block text-xs font-semibold text-[#475569] mb-1.5">
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              id="checkout-customer-name"
              type="text"
              required
              value={customerName || ''}
              onChange={(e) => setCustomerName?.(e.target.value)}
              placeholder="Enter your full name"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="checkout-contact-phone" className="block text-xs font-semibold text-[#475569] mb-1.5">
              Mobile number <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold text-[#475569]">
                +91
              </span>
              <input
                id="checkout-contact-phone"
                type="tel"
                inputMode="numeric"
                value={String(contactPhone || '').replace(/^\+91/, '').slice(-10)}
                onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="input-field flex-1"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. PICKUP & DROP SCHEDULE */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
              <FaClock size={14} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#0F172A]">
                Pickup & drop slot
              </h3>
              <p className="text-xs text-[#475569]">
                {cartMode === 'instant'
                  ? 'Express 4-hour turnaround on the same day'
                  : `Standard ${Number(activeSubscription?.turnaroundHours || standardTurnaroundHours || 48)}-hour doorstep return`}
              </p>
            </div>
          </div>
          {cartMode === 'instant' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <FaBolt size={10} /> Instant
            </span>
          )}
        </div>

        {/* Date pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {dateOptions.map((day) => {
            const active = day.iso === selectedDay?.iso;
            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => {
                  setSelectedDateIso(day.iso);
                  if (!day.windows.some((w) => w.label === selectedWindow)) {
                    setSelectedWindow(day.windows[0]?.label || '');
                  }
                }}
                className={`shrink-0 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-slate-50'
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>

        {/* Time window grid (passed slots greyed out like mobile 2.5.9) */}
        {selectedDay && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {selectedDay.windows.map((win) => {
              const active = selectedWindow === win.label && !win.passed;
              return (
                <button
                  key={win.id}
                  type="button"
                  disabled={win.passed}
                  onClick={() => !win.passed && setSelectedWindow(win.label)}
                  className={`px-4 py-3 rounded-xl border text-xs font-semibold text-left flex items-center justify-between transition-colors ${
                    win.passed
                      ? 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed line-through'
                      : active
                      ? 'border-brand bg-brand-light/50 text-brand'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  <span>{win.label}</span>
                  {win.passed ? (
                    <span className="text-[10px] font-medium no-underline">Passed</span>
                  ) : (
                    active && <FaCheck size={11} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {dropSlotPreview && (
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
            <span>Estimated delivery:</span>
            <span className="font-semibold text-[#0F172A]">{dropSlotPreview.dropTime}</span>
          </div>
        )}
      </section>

      {/* 4. ACTIVE SUBSCRIPTION / ANDES PASS BANNER */}
      {activePass?.active && !activePass?.inheritedFromEmployeeBenefit && (
        <section className="rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] border-l-4 border-l-[#0A6FD8] px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-[#081B33]">Andes Pass perks active</p>
            <p className="text-[#526071]">
              Free delivery ≥₹{activePass.freeDeliveryAbove ?? 149} · ₹{activePass.steamIroningRate ?? 10}/cloth steam iron · Priority slots &amp; 120-min guarantee
            </p>
          </div>
          {passSteamIroning?.discount > 0 && (
            <span className="rounded-lg bg-[#EAF4FF] text-[#0A4E9B] font-bold px-2.5 py-1 shrink-0">
              Steam -₹{passSteamIroning.discount.toFixed(0)}
            </span>
          )}
        </section>
      )}
      {activeSubscription?.active && activeSubscription.kind !== 'perks' && (() => {
        const t = getTierTheme(activeSubscription);
        const isPerksPass = false;
        return (
          <section className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${t.checkoutSurface}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${t.cardTag}`}>
                <FaCrown size={15} />
              </div>
              <div>
                <p className="text-sm font-bold">
                  {planCover?.usesPlan
                    ? `${activeSubscription.label || 'Active Pass'} applied`
                    : isPerksPass
                    ? `${activeSubscription.label || 'Andes Pass'} perks active`
                    : `Paid order · ${activeSubscription.label || 'Active Pass'} active`}
                </p>
                <p className={`text-xs ${t.checkoutMuted}`}>
                  {planCover?.usesPlan
                    ? activeSubscription.remainingKg > 0
                      ? `${activeSubscription.remainingKg.toFixed(1)} kg remaining on your plan`
                      : 'Eligible items are covered ₹0 under your active pass'
                    : isPerksPass
                    ? activeSubscription.freeDeliveryAbove !== null && activeSubscription.freeDeliveryAbove !== undefined
                      ? Number(activeSubscription.freeDeliveryAbove) <= 0
                        ? 'Free pickup & delivery on every order'
                        : `Free pickup & delivery above ₹${activeSubscription.freeDeliveryAbove}`
                      : 'VIP pass perks applied to this order'
                    : `${
                        planPercent?.discount > 0
                          ? `${planPercent.percent}% plan discount + `
                          : ''
                      }${
                        cashbackConfig?.enabled
                          ? `${cashbackConfig.percent || 2}% wallet cashback on ₹${cashbackConfig.minOrder || 149}+`
                          : 'Billed at regular rates'
                      }`}
                </p>
              </div>
            </div>
            {subscriptionCoveredEstimate > 0 && (
              <span className={`text-xs font-bold border px-2.5 py-1 rounded-lg shrink-0 ${t.cardTag}`}>
                Est. cover -₹{subscriptionCoveredEstimate.toFixed(0)}
              </span>
            )}
          </section>
        );
      })()}

      {/* 5. WALLET & RIDER TIP */}
      <button
        type="button"
        disabled={walletSpendable <= 0}
        onClick={() => setUseWallet?.(!useWallet)}
        className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
          useWallet && walletSpendable > 0
            ? 'border-brand bg-brand-light/40'
            : 'border-[#E2E8F0] bg-white hover:border-slate-300'
        } disabled:opacity-60 disabled:cursor-not-allowed`}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            useWallet && walletSpendable > 0
              ? 'bg-brand text-white'
              : 'bg-slate-100 text-[#475569]'
          }`}
        >
          <FaWallet size={14} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#0F172A]">Use Andes Wallet</p>
          <p className="text-xs text-[#475569] truncate">
            Available: ₹{walletSpendable.toFixed(0)}
            {useWallet && walletApplied > 0 ? ` • Using ₹${walletApplied.toFixed(0)}` : ''}
          </p>
        </div>
        <div
          className={`w-5 h-5 rounded-md border flex items-center justify-center ${
            useWallet && walletSpendable > 0
              ? 'bg-brand border-brand text-white'
              : 'border-slate-300 bg-white'
          }`}
        >
          {useWallet && walletSpendable > 0 && <FaCheck size={10} />}
        </div>
      </button>

      <RiderTipCard
        selected={riderTip}
        presets={riderTipPresets}
        maxTip={riderTipMax}
        onChange={setRiderTip}
      />

      {/* Coupon Card */}
      {planCover?.usesPlan || activeSubscription?.unlimited ? (
        <section className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-3.5 text-xs font-medium text-emerald-900 flex items-center gap-2.5">
          <FaTags size={12} className="text-emerald-700 shrink-0" />
          <span>Your plan covers this order, so coupons can&apos;t be used on it.</span>
        </section>
      ) : planPercent?.discount > 0 ? (
        <section className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-3.5 text-xs font-medium text-emerald-900 flex items-center gap-2.5">
          <FaTags size={12} className="text-emerald-700 shrink-0" />
          <span>
            Your {activeSubscription?.label || 'pass'} gives {planPercent.percent}% off regular items, so coupons can&apos;t be combined on this order.
          </span>
        </section>
      ) : (
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-light text-brand flex items-center justify-center">
              <FaTags size={13} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-[#0F172A]">Coupons & offers</h3>
              <p className="text-xs text-[#475569]">Apply a valid Andes promo code</p>
            </div>
          </div>
          {availableCoupons.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCouponsList((v) => !v)}
              className="text-xs font-semibold text-brand hover:underline"
            >
              {showCouponsList ? 'Hide offers' : `View ${availableCoupons.length} offers`}
            </button>
          )}
        </div>

        {appliedCoupon ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <div>
              <p className="text-xs font-bold text-emerald-900">
                {appliedCoupon.code} applied
              </p>
              <p className="text-xs text-emerald-700">
                You save ₹{couponDiscount.toFixed(0)} on this order
              </p>
            </div>
            <button
              type="button"
              onClick={onRemoveCoupon}
              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100"
              aria-label="Remove coupon"
            >
              <FaTimes size={12} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCouponSubmit} className="flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="input-field flex-1 uppercase"
            />
            <button
              type="submit"
              disabled={couponLoading || !couponInput.trim()}
              className="btn-primary px-5 shrink-0"
            >
              {couponLoading ? 'Checking...' : 'Apply'}
            </button>
          </form>
        )}

        {couponError && <p className="text-xs font-medium text-red-600">{couponError}</p>}

        {showCouponsList && availableCoupons.length > 0 && !appliedCoupon && (
          <div className="pt-2 space-y-2 border-t border-slate-100">
            {availableCoupons.slice(0, 6).map((c) => (
              <div
                key={c.id || c.code}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="inline-block font-mono text-xs font-bold text-brand bg-brand-light px-2 py-0.5 rounded">
                    {c.code}
                  </span>
                  <p className="text-xs text-[#475569] mt-1 truncate">
                    {c.description ||
                      (c.discountPercentage
                        ? `${c.discountPercentage}% off${c.upto ? ` up to ₹${c.upto}` : ''}`
                        : c.flatDiscount || c.discountAmount
                        ? `Flat ₹${c.flatDiscount || c.discountAmount} off`
                        : 'Special Andes offer')}
                    {c.minOrder ? ` • Min order ₹${c.minOrder}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput(c.code);
                    onApplyCouponCode?.(c.code);
                  }}
                  className="text-xs font-semibold text-brand hover:underline shrink-0"
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      )}

      {/* 5.5 IRONING STAINED/TORN NOTICE & SPECIAL INSTRUCTIONS (Mobile 2.5.9 Parity) */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3.5">
        {hasIroningItems && (
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-amber-950">
              Ironing care notice for stained or torn items
            </p>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              By default, our store skips ironing visibly stained or torn garments so heat does not set stains or worsen tears. Tick below if you still want them pressed.
            </p>
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#081B33]">
              <input
                type="checkbox"
                checked={proceedWithIroningAnyway}
                onChange={(e) => setProceedWithIroningAnyway?.(e.target.checked)}
                className="w-4 h-4 rounded border-amber-400 text-[#0A6FD8] focus:ring-[#0A6FD8]"
              />
              <span>Proceed with ironing anyway</span>
            </label>
          </div>
        )}

        <div>
          <label
            htmlFor="checkout-special-instructions"
            className="block text-xs font-semibold text-[#475569] mb-1.5"
          >
            Special instructions (optional)
          </label>
          <input
            id="checkout-special-instructions"
            type="text"
            maxLength={200}
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions?.(e.target.value)}
            placeholder="e.g. Ring bell twice, separate whites, crease on trousers..."
            className="input-field"
          />
        </div>
      </section>

      {/* 6. PAYMENT METHOD (skipped cleanly when payable is ₹0) */}
      {finalTotal <= 0 ? (
        <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <FaCheck size={15} />
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-950">No payment needed (₹0 payable)</p>
            <p className="text-xs text-emerald-800 mt-0.5">
              Your pass, coupon, or wallet covers this order completely. Tap below to confirm pickup directly.
            </p>
          </div>
        </section>
      ) : (
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-display font-bold text-base text-[#0F172A]">Payment method</h3>
          <span className="text-[11px] font-semibold text-[#0A6FD8] bg-[#EDF5FD] px-2.5 py-0.5 rounded-full">
            No-cash UPI policy
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPaymentMethod?.('cod')}
            className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
              paymentMethod === 'cod'
                ? 'border-brand bg-brand-light/40'
                : 'border-[#E2E8F0] hover:border-slate-300'
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FaMoneyBillWave size={15} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#0F172A]">Pay on delivery (UPI only)</p>
              <p className="text-xs text-[#475569] mt-0.5">
                Scan rider UPI QR when weighed or delivered. Cash is not accepted.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod?.('phonepe')}
            className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
              paymentMethod === 'phonepe'
                ? 'border-brand bg-brand-light/40'
                : 'border-[#E2E8F0] hover:border-slate-300'
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <FaMobileAlt size={15} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-[#0F172A]">Pay online</p>
                {!phonePeWebEnabled && (
                  <span className="text-[10px] font-semibold bg-slate-100 text-[#475569] px-1.5 py-0.5 rounded">
                    Staging
                  </span>
                )}
              </div>
              <p className="text-xs text-[#475569] mt-0.5">
                {phonePeWebEnabled
                  ? 'UPI, cards, and net banking'
                  : 'Online web gateway activating soon — COD recommended today'}
              </p>
            </div>
          </button>
        </div>
      </section>
      )}

      {/* Pass Savings Upsell for non-subscribers when cart matches a pass */}
      {!activeSubscription?.active && passUpsell && (
        <section className="rounded-2xl bg-[#07172C] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-soft">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7CC4FF]">
              <FaCrown size={10} />
              <span>Better value with {passUpsell.plan.label}</span>
            </div>
            <p className="text-sm font-bold leading-snug">
              {passUpsell.immediateSavings > 0
                ? `Save ₹${Math.round(passUpsell.immediateSavings)} on this order alone with ${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo)`
                : `${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo) covers ₹${Math.round(passUpsell.coveredNow)} of this bag`}
            </p>
            <p className="text-xs text-slate-300">
              {passUpsell.remainingIron > 0
                ? `Plus ${passUpsell.remainingIron} bonus ironing pieces left for ${passUpsell.plan.validityDays} days`
                : `Valid for ${passUpsell.plan.validityDays} days across web & mobile`}
            </p>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white text-[#081B33] hover:bg-[#EAF4FF] text-xs font-bold transition-colors shrink-0"
          >
            View passes &rarr;
          </Link>
        </section>
      )}

      {/* 7. BILL SUMMARY */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FaFileInvoice className="text-[#475569]" size={14} />
            <h3 className="font-display font-bold text-base text-[#0F172A]">Bill summary</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowBillDetails((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand"
          >
            <span>{showBillDetails ? 'Hide details' : 'View details'}</span>
            {showBillDetails ? <FaChevronUp size={10} /> : <FaChevronDown size={10} />}
          </button>
        </div>

        <div className="p-5 space-y-3">
          {showBillDetails && (
            <div className="space-y-2.5 pb-3 border-b border-dashed border-[#E2E8F0] text-sm">
              <div className="flex justify-between">
                <span className="text-[#475569]">Item subtotal</span>
                <span className="font-semibold text-[#0F172A]">₹{totalPrice.toFixed(0)}</span>
              </div>
              {passSteamIroning?.discount > 0 && (
                <div className="flex justify-between items-center text-[#0A6FD8] font-semibold">
                  <span>Andes Pass steam ironing (₹{passSteamIroning.rate}/cloth)</span>
                  <span className="tabular-nums">-₹{passSteamIroning.discount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#475569]">Convenience fee</span>
                <span className="font-semibold text-[#0F172A]">
                  {convenienceFee === 0 ? 'Free' : `₹${convenienceFee}`}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between gap-2">
                  <span className="text-[#475569]">
                    {planPickupsExhausted && deliveryFee > 0
                      ? 'Pickup & delivery (free pickups used)'
                      : 'Pickup & delivery'}
                    {deliveryFee === 0 && deliveryFreeLabel ? (
                      <span className="block text-[11px] text-emerald-700 font-medium">{deliveryFreeLabel}</span>
                    ) : null}
                  </span>
                  <span className="inline-flex items-baseline gap-1.5 shrink-0">
                    {deliveryFee === 0 && Number(strikeDeliveryFee || 0) > 0 && (
                      <span className="text-xs text-slate-400 line-through">₹{Number(strikeDeliveryFee).toFixed(0)}</span>
                    )}
                    <span
                      className={`font-semibold ${
                        deliveryFee === 0 ? 'text-emerald-600' : 'text-[#0F172A]'
                      }`}
                    >
                      {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                    </span>
                  </span>
                </div>
                {(() => {
                  const delBase = effectiveItemTotal ?? Math.max(0, totalPrice - Number(passSteamIroning?.discount || 0));
                  return deliveryFee > 0 && freeDeliveryThreshold > delBase && freeDeliveryThreshold < 100000 ? (
                    <p className="text-[11px] text-slate-500">
                      Add ₹{Math.ceil(freeDeliveryThreshold - delBase)} more for free delivery
                      {!activePass?.active && !activeSubscription?.active ? (
                        <>
                          {' · '}
                          <Link to="/pass" className="font-semibold text-[#0A6FD8] hover:underline">
                            New Year&apos;s Eve Special · Save ₹{deliveryFee} now — get Andes Pass for ₹49
                          </Link>
                        </>
                      ) : null}
                    </p>
                  ) : null;
                })()}
              </div>
              {riderTip > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Rider tip</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#0F172A]">₹{Number(riderTip).toFixed(0)}</span>
                    <button
                      type="button"
                      onClick={() => setRiderTip?.(0)}
                      className="text-[11px] font-semibold text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
              {subscriptionCoveredEstimate > 0 && (() => {
                const t = getTierTheme(activeSubscription);
                return (
                  <div className={`space-y-2 rounded-xl border p-3.5 ${t.checkoutSurface}`}>
                    <div className="flex justify-between items-center font-semibold">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.badgeDot}`} />
                        <span className="truncate">
                          {activeSubscription?.unlimited
                            ? `${activeSubscription?.label || 'Employee Benefit'} · Unlimited`
                            : `${activeSubscription?.label || `${t.shortName} Pass`} cover`}
                        </span>
                      </span>
                      <span className={`tabular-nums shrink-0 ${t.checkoutValue}`}>
                        -₹{subscriptionCoveredEstimate.toFixed(0)}
                      </span>
                    </div>
                    {planCover?.coveredLines?.length > 0 && (
                      <div className={`text-[11px] space-y-0.5 pt-1.5 border-t ${t.checkoutRule} ${t.checkoutMuted}`}>
                        {planCover.coveredLines.map((l) => (
                          <div key={`cov-${l.name}`} className="flex justify-between gap-2">
                            <span className="truncate">
                              {l.name} ({l.qty} {l.unit}{activeSubscription?.unlimited ? '' : ' covered'})
                            </span>
                            <span className={`font-semibold shrink-0 ${t.checkoutValue}`}>₹0</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {activeSubscription?.unlimited ? (
                      <p className={`text-[11px] ${t.checkoutMuted}`}>
                        Employee Benefit · all items and fees waived
                      </p>
                    ) : (
                      planCover?.extraLines?.length > 0 && (
                        <p className={`text-[11px] pt-1 border-t ${t.checkoutRule} ${t.checkoutMuted}`}>
                          Extra items beyond pass allowance are billed at regular rates.
                        </p>
                      )
                    )}
                  </div>
                );
              })()}
              {planPercent?.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{planPercent.label || `Plan discount (${planPercent.percent}% off)`}</span>
                  <span className="tabular-nums">-₹{planPercent.discount.toFixed(0)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon discount</span>
                  <span className="font-semibold">-₹{couponDiscount.toFixed(0)}</span>
                </div>
              )}
              {walletApplied > 0 && (
                <div className="flex justify-between text-brand">
                  <span>Andes Wallet used</span>
                  <span className="font-semibold">-₹{walletApplied.toFixed(0)}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center pt-1">
            <span className="font-display font-bold text-base text-[#0F172A]">
              Amount payable
            </span>
            <span className="font-display text-2xl font-bold text-brand">
              ₹{finalTotal.toFixed(0)}
            </span>
          </div>

          {cashbackConfig?.enabled && estimatedCashback > 0 && (
            <div className="rounded-xl bg-[#0A6FD8] text-white px-4 py-2.5 flex items-center justify-between text-xs font-semibold">
              <span>
                You&apos;ll earn ₹{estimatedCashback} wallet cashback
                {cashbackConfig.fromPlan ? ` (${cashbackConfig.planLabel})` : ' on this order'}
              </span>
              <span className="text-blue-100">{cashbackConfig.percent}% back</span>
            </div>
          )}
          {cashbackConfig?.enabled &&
            estimatedCashback <= 0 &&
            cashbackBase > 0 &&
            Number(cashbackConfig.minOrder || 0) > cashbackBase && (
              <div className="rounded-xl bg-[#EDF5FD] border border-[#BFDDFC] text-[#081B33] px-4 py-2.5 flex items-center justify-between text-xs font-semibold">
                <span>
                  Add ₹{Math.ceil(Number(cashbackConfig.minOrder) - cashbackBase)} more to get{' '}
                  {cashbackConfig.percent}% wallet cashback
                </span>
                <span className="text-[#0A6FD8]">{cashbackConfig.percent}% back</span>
              </div>
            )}
        </div>

        <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-center gap-2 text-xs text-[#475569]">
          <FaShieldAlt className="text-emerald-600" size={12} />
          <span>OTP-verified pickup & delivery • Synced live with Andes Rider & Store apps</span>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 lg:static bg-white lg:bg-transparent border-t lg:border-0 border-[#E2E8F0] px-4 pt-3 safe-area-pb lg:p-0 z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#475569]">Total payable</p>
            <p className="font-display text-xl font-bold text-[#0F172A]">
              ₹{finalTotal.toFixed(0)}
            </p>
          </div>
          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={loading || !selectedAddress || (addressHasPin && !serviceability.ok)}
            className="btn-primary px-6 sm:px-8 py-3.5 text-sm sm:text-base min-w-[165px] sm:min-w-[200px]"
          >
            {loading
              ? 'Placing order...'
              : selectedAddress && !addressHasPin
              ? 'Place pin to order'
              : finalTotal <= 0
              ? 'Confirm order (₹0)'
              : paymentMethod === 'phonepe' && finalTotal > 0
              ? `Pay ₹${finalTotal.toFixed(0)} online`
              : 'Place order'}
          </button>
        </div>
      </div>

      {/* Address Picker Modal */}
      {showAddressModal && (
        <div
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            updateEditingPinAddress(null);
            setShowAddressModal(false);
          }}
        >
          <div
            className="w-full sm:max-w-lg max-h-[88vh] bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <AddressList
              selectedAddressId={selectedAddress?.id || null}
              initialEditAddress={currentEditingPinAddress}
              requirePinOnSelect={true}
              onSelectAddress={(addr) => {
                setSelectedAddress(addr);
                if (addr) {
                  updateEditingPinAddress(null);
                  setShowAddressModal(false);
                }
              }}
              onClose={() => {
                updateEditingPinAddress(null);
                setShowAddressModal(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentSummaryStep;
