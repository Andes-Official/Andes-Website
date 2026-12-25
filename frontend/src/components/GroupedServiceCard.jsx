import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useOrder } from '../context/OrderContext';
import { toast } from 'react-toastify';
import { FaMinus, FaPlus, FaTshirt, FaInfo, FaCheck, FaCrown } from 'react-icons/fa';
import { toCartItem } from '../utils/serviceCatalog';
import {
  getServicePassCoverage,
  canAddToPlan,
  planAllowanceFor,
  planPiecesLeftLive,
  planRoomFor,
  PIECE_LABELS,
} from '../services/subscriptionService';
import {
  hasActivePassSteamUpgrade,
  isPlainRegularIronService,
  isRegularSteamIronService,
  getPassAdjustedServicePrice,
  resolvePassAutoUpgradedService,
} from '../services/passService';
import { getTierTheme } from '../utils/tierTheme';

const GroupedServiceCard = ({
  group,
  serviceMode = 'regular',
  onShowInfo,
  activeSubscription = null,
  activePass = null,
  onCartConflict = null,
}) => {
  const { cart, cartBillingMode, addToCart, updateQuantity, removeFromCart, clearCart } = useOrder();

  const hasDims = group.dimensions && group.dimensions.length > 1;
  const [selectedDim, setSelectedDim] = useState(() => group.dimensions?.[0] || null);

  useEffect(() => {
    if (hasDims && (!selectedDim || !group.dimensions.includes(selectedDim))) {
      setSelectedDim(group.dimensions[0]);
    }
  }, [group.dimensions, hasDims, selectedDim]);

  const visibleVariants = useMemo(() => {
    if (!hasDims || !selectedDim) return group.variants;
    return group.variants.filter((v) => v.dim === selectedDim);
  }, [group.variants, hasDims, selectedDim]);

  const [selectedVariantId, setSelectedVariantId] = useState(
    () => visibleVariants[0]?.service?.id || group.variants[0]?.service?.id
  );

  // Keep selected variant in sync when switching dimension (e.g. Single -> Double)
  useEffect(() => {
    if (!visibleVariants.some((v) => v.service.id === selectedVariantId)) {
      const currentOption = group.variants.find((v) => v.service.id === selectedVariantId)?.optionLabel;
      const sameOption = visibleVariants.find((v) => v.optionLabel === currentOption);
      setSelectedVariantId(sameOption?.service?.id || visibleVariants[0]?.service?.id || null);
    }
  }, [visibleVariants, selectedVariantId, group.variants]);

  const activeVariant =
    visibleVariants.find((v) => v.service.id === selectedVariantId) ||
    visibleVariants[0] ||
    group.variants[0];
  const service = activeVariant?.service;

  const cartQtyById = useMemo(() => {
    const map = {};
    cart.forEach((item) => {
      map[item.id] = item.quantity;
    });
    return map;
  }, [cart]);

  const hasPassSteam = hasActivePassSteamUpgrade(
    activePass,
    activeSubscription,
    serviceMode,
    cartBillingMode === 'plan' ? 'plan' : 'paid'
  );
  const steamVariant = useMemo(
    () => visibleVariants.find((v) => isRegularSteamIronService(v.service, serviceMode)),
    [visibleVariants, serviceMode]
  );
  const hasAutoSelectedSteamRef = useRef(false);

  useEffect(() => {
    if (
      !hasAutoSelectedSteamRef.current &&
      hasPassSteam &&
      steamVariant &&
      !hasDims &&
      activeVariant?.service &&
      isPlainRegularIronService(activeVariant.service, serviceMode) &&
      !(cartQtyById[activeVariant.service.id] > 0)
    ) {
      hasAutoSelectedSteamRef.current = true;
      setSelectedVariantId(steamVariant.service.id);
    }
  }, [hasPassSteam, steamVariant, hasDims, activeVariant, serviceMode, cartQtyById]);

  const totalGroupInCart = useMemo(
    () => group.variants.reduce((sum, v) => sum + (cartQtyById[v.service.id] || 0), 0),
    [group.variants, cartQtyById]
  );

  if (!service) return null;

  const currentPrice = service.price;
  const originalPrice = service.original || currentPrice;
  const quantity = cartQtyById[service.id] || 0;
  const displayImage = service.image || group.image;
  const passCover = getServicePassCoverage(
    service,
    activeSubscription,
    cart,
    serviceMode,
    cartBillingMode
  );
  const isUnlimited = Boolean(activeSubscription?.active && activeSubscription?.unlimited);
  const canUseSubBtn = Boolean(
    activeSubscription?.active &&
      !isUnlimited &&
      canAddToPlan(service, serviceMode, activeSubscription)
  );
  const allowance = canUseSubBtn ? planAllowanceFor(service, serviceMode, activeSubscription) : null;
  const liveLeft = allowance
    ? planPiecesLeftLive(allowance, activeSubscription, cart, cartBillingMode)
    : 0;
  const hasPlanLeft = allowance ? liveLeft > 0 : false;
  const coveredFreeNow = passCover.eligible && passCover.remainingAfterCart > 0;
  const tierTheme = passCover.eligible ? getTierTheme(activeSubscription) : null;
  const showFreePrice = passCover.unlimited || (coveredFreeNow && cartBillingMode !== 'paid');
  const isPlanLine = cartBillingMode === 'plan' && !isUnlimited;
  const priceInfo = getPassAdjustedServicePrice(
    service,
    activePass,
    activeSubscription,
    serviceMode,
    isPlanLine ? 'plan' : 'paid'
  );
  const effectivePaidPrice = priceInfo.price;
  const minEffectivePrice = useMemo(() => {
    const vals = group.variants.map((v) =>
      getPassAdjustedServicePrice(
        v.service,
        activePass,
        activeSubscription,
        serviceMode,
        isPlanLine ? 'plan' : 'paid'
      ).price
    );
    return vals.length > 0 ? Math.min(...vals) : group.minPrice;
  }, [group.variants, group.minPrice, activePass, activeSubscription, serviceMode, isPlanLine]);

  const handleAddToCart = (asPlan = false) => {
    const { service: targetService, upgradedFrom, passRate } = resolvePassAutoUpgradedService(
      service,
      group.variants.map((v) => v.service),
      activePass,
      activeSubscription,
      serviceMode,
      asPlan
    );
    const cartItemPayload = toCartItem(targetService);
    const targetPriceInfo = getPassAdjustedServicePrice(
      targetService,
      activePass,
      activeSubscription,
      serviceMode,
      asPlan ? 'plan' : 'paid'
    );
    if (window.fbq) {
      window.fbq('track', 'AddToCart', { currency: 'INR', value: asPlan || isUnlimited ? 0 : targetPriceInfo.price });
    }

    const result = addToCart(cartItemPayload, 1, serviceMode, {
      asPlan,
      unlimited: isUnlimited,
    });

    if (result?.conflict) {
      if (onCartConflict) {
        onCartConflict({
          ...result,
          item: cartItemPayload,
          quantity: 1,
          serviceMode,
          asPlan,
        });
        return;
      }
      const isBillingConflict = result.conflictType === 'billing_mode';
      const lockedLabel = result.currentMode === 'instant' ? 'Andes Instant' : 'Regular Service';
      toast.warn(
        ({ closeToast }) => (
          <div className="space-y-2">
            <p className="font-semibold text-sm text-[#0B2545]">
              {isBillingConflict ? 'Replace cart items?' : 'Switch service mode?'}
            </p>
            <p className="text-xs text-slate-600">
              {isBillingConflict
                ? result.currentBillingMode === 'plan'
                  ? 'Your cart has items from your subscription. Clear the cart and add this paid item?'
                  : 'Your cart has paid items. Clear the cart and add this item from your subscription?'
                : `Your cart currently has ${lockedLabel} items. Clear it to add this item.`}
            </p>
            <button
              type="button"
              onClick={() => {
                clearCart();
                closeToast();
                toast.success('Cart cleared. You can now add the item.');
              }}
              className="w-full bg-brand text-white text-xs font-semibold py-2 rounded-lg"
            >
              Clear cart
            </button>
          </div>
        ),
        { autoClose: 6000, closeOnClick: false }
      );
      return;
    }

    if (upgradedFrom) {
      setSelectedVariantId(targetService.id);
      toast.success(`Upgraded to Steam Iron (₹${passRate}/piece with Andes Pass)`, { autoClose: 1800 });
      return;
    }

    toast.success(
      asPlan && !isUnlimited
        ? `${targetService.displayName} added from your plan (₹0)`
        : `${targetService.displayName} added to cart`,
      { autoClose: 1200 }
    );
  };

  const handleIncrement = () => {
    if (isPlanLine) {
      const room = planRoomFor(
        { ...service, serviceMode },
        activeSubscription,
        cart,
        cartBillingMode
      );
      if (quantity >= room) {
        const label = PIECE_LABELS[allowance] || 'plan';
        toast.info(
          `Plan limit reached: No ${label} items left on your plan. Add extra items in a separate paid order.`
        );
        return;
      }
    }
    updateQuantity(service.id, quantity + 1);
  };

  return (
    <div
      data-snow-pile
      className={`relative holiday-auto-snow group bg-[#F7F8FA] sm:bg-white rounded-2xl border transition-all duration-200 p-3.5 sm:p-4 flex flex-col justify-between gap-3 ${
        totalGroupInCart > 0
          ? 'border-[#0A6FD8]/50 bg-[#F4F9FF] ring-1 ring-[#0A6FD8]/15'
          : 'border-slate-200/80 hover:border-[#0A6FD8]/35 hover:shadow-[0_8px_24px_rgba(8,27,51,0.06)]'
      }`}
    >
      {/* Header Row: Single Crisp Thumbnail + Title + Info */}
      <div className="flex items-start gap-3">
        <div className="w-[68px] h-[68px] sm:w-[74px] sm:h-[74px] shrink-0 rounded-xl relative bg-white border border-slate-100 flex items-center justify-center overflow-hidden">
          {displayImage ? (
            <img
              src={displayImage}
              alt={group.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <FaTshirt className="text-xl text-slate-300" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display font-bold text-[15px] sm:text-base text-[#081B33] leading-snug">
                  {group.title}
                </h3>
                {totalGroupInCart > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0A6FD8] text-white text-[10px] font-bold tabular-nums">
                    <FaCheck size={7} /> {totalGroupInCart} in bag
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5">
                From ₹{minEffectivePrice}/{group.unit} · {group.variants.length} options
              </p>
            </div>

            {onShowInfo && (
              <button
                type="button"
                onClick={() => onShowInfo(service)}
                title="What to expect & what's not included"
                aria-label={`What's included in ${service.displayName}`}
                className="w-6 h-6 rounded-full bg-[#EDF5FD] hover:bg-[#0A6FD8] text-[#0A6FD8] hover:text-white flex items-center justify-center transition-colors shrink-0"
              >
                <FaInfo size={9} />
              </button>
            )}
          </div>

          {onShowInfo && (
            <button
              type="button"
              onClick={() => onShowInfo(service)}
              className="mt-1 text-[11px] font-semibold text-[#0A6FD8] hover:underline"
            >
              What&apos;s included
            </button>
          )}
        </div>
      </div>

      {/* Variant Controls: Size/Weight Segmented Toggle + Care/Option Pills */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        {hasDims && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              {group.dimLabel}
            </span>
            <div className="inline-flex bg-[#F6F4EF] p-0.5 rounded-full border border-[#E5E1D8]">
              {group.dimensions.map((dim) => {
                const active = selectedDim === dim;
                const dimCount = group.variants
                  .filter((v) => v.dim === dim)
                  .reduce((sum, v) => sum + (cartQtyById[v.service.id] || 0), 0);
                return (
                  <button
                    key={dim}
                    type="button"
                    onClick={() => setSelectedDim(dim)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all inline-flex items-center gap-1 ${
                      active
                        ? 'bg-[#081B33] text-white shadow-2xs'
                        : 'text-[#526071] hover:text-[#081B33]'
                    }`}
                  >
                    <span>{dim}</span>
                    {dimCount > 0 && (
                      <span
                        className={`text-[9px] font-bold px-1 rounded-full tabular-nums ${
                          active ? 'bg-white/20 text-white' : 'bg-[#0A6FD8]/15 text-[#0A6FD8]'
                        }`}
                      >
                        {dimCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {visibleVariants.map((variant) => {
            const active = variant.service.id === service.id;
            const vQty = cartQtyById[variant.service.id] || 0;
            const vPriceInfo = getPassAdjustedServicePrice(
              variant.service,
              activePass,
              activeSubscription,
              serviceMode,
              isPlanLine ? 'plan' : 'paid'
            );
            return (
              <button
                key={variant.service.id}
                type="button"
                onClick={() => setSelectedVariantId(variant.service.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#EDF5FD] border-[#0A6FD8] text-[#081B33] shadow-2xs'
                    : 'bg-white border-[#E5E1D8] text-[#526071] hover:border-[#0A6FD8]/40 hover:text-[#081B33]'
                }`}
              >
                {vPriceInfo.isPassRate && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8] shrink-0" title="Andes Pass rate" />
                )}
                <span>{variant.optionLabel}</span>
                <span className={`tabular-nums font-bold ${active || vPriceInfo.isPassRate ? 'text-[#0A6FD8]' : 'text-[#081B33]'}`}>
                  ₹{vPriceInfo.price}
                </span>
                {vPriceInfo.strikePrice > vPriceInfo.price && (
                  <span className="text-[10px] text-slate-400 line-through tabular-nums">
                    ₹{vPriceInfo.strikePrice}
                  </span>
                )}
                {vQty > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#0A6FD8] text-white text-[9px] font-bold tabular-nums">
                    ×{vQty}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Price + Quantity Stepper for Selected Variant */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1 flex-wrap">
            {showFreePrice ? (
              <>
                <span className={`font-display font-extrabold text-base tabular-nums ${tierTheme?.subPrice || 'text-[#0A5EC2]'}`}>
                  ₹0
                </span>
                <span className="text-[11px] text-slate-400 line-through tabular-nums">
                  ₹{priceInfo.isPassRate ? effectivePaidPrice : currentPrice}/{service.unit}
                </span>
              </>
            ) : (
              <>
                <span className="font-display font-extrabold text-base text-[#081B33] tabular-nums">
                  ₹{effectivePaidPrice}
                </span>
                <span className="text-[11px] font-medium text-[#64748B]">/{service.unit}</span>
                {priceInfo.strikePrice > effectivePaidPrice && (
                  <span className="text-[11px] text-slate-400 line-through tabular-nums">
                    ₹{priceInfo.strikePrice}
                  </span>
                )}
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            {priceInfo.isPassRate && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#B7D6F7] bg-[#EAF4FF] text-[#0A4E9B] px-2 py-0.5 text-[9.5px] font-semibold">
                <span className="w-1 h-1 rounded-full bg-[#0A6FD8]" />
                <span>
                  {showFreePrice
                    ? `Pass ₹${effectivePaidPrice}/pc`
                    : `Andes Pass · ₹${effectivePaidPrice}/${service.unit}`}
                </span>
              </span>
            )}
            {passCover.eligible && tierTheme ? (
              passCover.unlimited ? (
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${tierTheme.cardTag}`}>
                  <span className={`w-1 h-1 rounded-full ${tierTheme.badgeDot}`} />
                  <span>Unlimited · {activeSubscription?.label || 'Employee Benefit'}</span>
                </span>
              ) : coveredFreeNow ? (
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${tierTheme.cardTag}`}>
                  <span className={`w-1 h-1 rounded-full ${tierTheme.badgeDot}`} />
                  <span>
                    {tierTheme.shortName} · {passCover.remainingAfterCart} left
                  </span>
                </span>
              ) : (
                <span className="text-[#526071] font-medium text-[10px]">
                  {hasPlanLeft
                    ? allowance === 'kg'
                      ? `${liveLeft.toFixed(1)} kg left`
                      : `${liveLeft} left`
                    : `0 left · extra ₹${effectivePaidPrice}`}
                </span>
              )
            ) : !priceInfo.isPassRate && hasPassSteam && isPlainRegularIronService(service, serviceMode) && steamVariant ? (
              <span className="text-[10px] font-medium text-[#0A5EC2]">
                Paid orders auto-upgrade to Steam Iron · ₹{activePass.steamIroningRate ?? 10}/pc
              </span>
            ) : !priceInfo.isPassRate ? (
              <span className="text-[10px] text-[#64748B] truncate">
                {selectedDim ? `${selectedDim} · ` : ''}
                {activeVariant.optionLabel}
              </span>
            ) : null}
          </div>
        </div>

        {quantity > 0 ? (
          <div
            className={`inline-flex items-center rounded-full h-8 sm:h-9 px-1 shadow-xs shrink-0 ${
              isPlanLine ? (tierTheme?.subStepper || 'bg-[#0B2545] text-white') : 'bg-[#081B33] text-white'
            }`}
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() =>
                quantity > 1
                  ? updateQuantity(service.id, quantity - 1)
                  : removeFromCart(service.id)
              }
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <FaMinus size={9} />
            </button>
            <span className="w-6 text-center font-bold text-xs tabular-nums">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={handleIncrement}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <FaPlus size={9} />
            </button>
          </div>
        ) : canUseSubBtn ? (
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {hasPlanLeft ? (
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 h-7 sm:h-8 rounded-full font-semibold text-[11px] whitespace-nowrap transition-colors active:scale-[0.97] ${
                  tierTheme?.subButton || 'bg-[#081B33] hover:bg-[#0A6FD8] text-white'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tierTheme?.badgeDot || 'bg-[#7CC4FF]'}`} />
                <span>Use {tierTheme?.shortName || 'plan'} · ₹0</span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center px-3 h-7 sm:h-8 rounded-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#84919F] font-semibold text-[11px] whitespace-nowrap cursor-not-allowed"
              >
                Plan limit reached
              </button>
            )}
            <button
              type="button"
              onClick={() => handleAddToCart(false)}
              className="inline-flex items-center justify-center px-3 h-7 sm:h-8 rounded-full border border-[#D8E1EC] bg-[#FDFCFA] hover:bg-[#081B33] hover:text-white hover:border-[#081B33] text-[#081B33] font-semibold text-[11px] whitespace-nowrap transition-colors active:scale-[0.97]"
            >
              Add · ₹{effectivePaidPrice}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleAddToCart(isUnlimited)}
            className="inline-flex items-center gap-1.5 px-3.5 h-8 sm:h-9 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white font-semibold text-xs transition-colors active:scale-[0.97] shrink-0"
          >
            <FaPlus size={9} />
            <span>Add</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default GroupedServiceCard;
