import React from 'react';
import { useOrder } from '../context/OrderContext';
import { toast } from 'react-toastify';
import { FaMinus, FaPlus, FaTshirt, FaBolt, FaInfo, FaCrown } from 'react-icons/fa';
import { toCartItem } from '../utils/serviceCatalog';
import {
  getServicePassCoverage,
  canAddToPlan,
  planAllowanceFor,
  planPiecesLeftLive,
  planRoomFor,
  PIECE_LABELS,
} from '../services/subscriptionService';
import { getPassAdjustedServicePrice } from '../services/passService';
import { getTierTheme } from '../utils/tierTheme';

const NewServiceCard = ({
  service,
  serviceMode = 'regular',
  onShowInfo,
  activeSubscription = null,
  activePass = null,
  onCartConflict = null,
}) => {
  const { cart, cartBillingMode, addToCart, updateQuantity, removeFromCart, clearCart } = useOrder();

  const currentPrice = service.price;
  const originalPrice = service.original || currentPrice;
  const discount =
    originalPrice && originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const cartItem = cart.find((item) => item.id === service.id);
  const quantity = cartItem ? cartItem.quantity : 0;
  const isInstant = serviceMode === 'instant';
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

  const handleAddToCart = (asPlan = false) => {
    const cartItemPayload = toCartItem(service);
    if (window.fbq) {
      window.fbq('track', 'AddToCart', { currency: 'INR', value: asPlan || isUnlimited ? 0 : effectivePaidPrice });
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

    toast.success(
      asPlan && !isUnlimited
        ? `${service.displayName} added from your plan (₹0)`
        : `${service.displayName} added to cart`,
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
      className={`relative holiday-auto-snow group bg-[#F7F8FA] sm:bg-white rounded-2xl border transition-all duration-200 p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5 ${
        quantity > 0
          ? 'border-[#0A6FD8]/50 bg-[#F4F9FF] ring-1 ring-[#0A6FD8]/15'
          : 'border-slate-200/80 hover:border-[#0A6FD8]/35 hover:shadow-[0_8px_24px_rgba(8,27,51,0.06)]'
      }`}
    >
      {/* Crisp Square Thumbnail */}
      <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 shrink-0 rounded-xl relative bg-white border border-slate-100 flex items-center justify-center overflow-hidden">
        {service.image ? (
          <img
            src={service.image}
            alt={service.displayName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <FaTshirt className="text-xl text-slate-300" />
        )}

        {discount > 0 && (
          <span className="absolute top-1 left-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-xs">
            -{discount}%
          </span>
        )}
      </div>

      {/* Content + Price + Action */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 sm:gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-bold text-[14px] sm:text-[15px] text-[#081B33] leading-snug line-clamp-2">
              {service.displayName}
            </h3>
            <div className="flex items-center gap-1.5 shrink-0">
              {isInstant && (
                <span className="bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <FaBolt size={8} /> 4h
                </span>
              )}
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
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
              {service.isSpecialKgService
                ? 'Weighed at doorstep · min 1 kg'
                : `Per ${service.unit}`}
            </p>
            {onShowInfo && (
              <button
                type="button"
                onClick={() => onShowInfo(service)}
                className="text-[11px] font-semibold text-[#0A6FD8] hover:underline shrink-0"
              >
                What&apos;s included
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              {showFreePrice ? (
                <>
                  <span className={`font-display font-extrabold text-[15px] sm:text-base tabular-nums ${tierTheme?.subPrice || 'text-[#0A5EC2]'}`}>
                    ₹0
                  </span>
                  <span className="text-[11px] text-slate-400 line-through tabular-nums">
                    ₹{currentPrice}/{service.unit}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-display font-extrabold text-[15px] sm:text-base text-[#081B33] tabular-nums">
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
            {(priceInfo.isPassRate || (passCover.eligible && tierTheme)) && (
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                {priceInfo.isPassRate && !showFreePrice && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#B7D6F7] bg-[#EAF4FF] text-[#0A4E9B] px-2 py-0.5 text-[9.5px] font-semibold">
                    <span className="w-1 h-1 rounded-full bg-[#0A6FD8]" />
                    <span>Andes Pass · ₹{effectivePaidPrice}/{service.unit}</span>
                  </span>
                )}
                {passCover.eligible && tierTheme && (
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
                    <span className="text-[#526071] text-[10px]">
                      {hasPlanLeft
                        ? allowance === 'kg'
                          ? `${liveLeft.toFixed(1)} kg left`
                          : `${liveLeft} left`
                        : `0 left · extra at ₹${effectivePaidPrice}`}
                    </span>
                  )
                )}
              </div>
            )}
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
              <span className="w-6 text-center font-bold text-xs tabular-nums">
                {quantity}
              </span>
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
    </div>
  );
};

export default NewServiceCard;
