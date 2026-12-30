import React from 'react';
import { useOrder } from '../context/OrderContext';
import { Link } from 'react-router-dom';
import { getTierTheme } from '../utils/tierTheme';
import { toast } from 'react-toastify';
import {
  planAllowanceFor,
  planRoomFor,
  PIECE_LABELS,
} from '../services/subscriptionService';
import {
  FaShoppingBag,
  FaTrash,
  FaArrowRight,
  FaMinus,
  FaPlus,
  FaBolt,
  FaCheckCircle,
  FaTruck,
  FaCrown,
} from 'react-icons/fa';

const CartSidebar = ({
  freeDeliveryThreshold = 300,
  deliveryFee = 30,
  minOrderValue = 149,
  standardTurnaroundHours = 48,
  activeSubscription = null,
  activePass = null,
  passSteamIroning = null,
  planCover = null,
  planPercent = null,
  passUpsell = null,
}) => {
  const {
    cart,
    cartMode,
    cartBillingMode,
    isPlanCart,
    totalItems,
    totalPrice,
    removeFromCart,
    updateQuantity,
  } = useOrder();

  const freeDeliveryMin = Math.max(0, Number(freeDeliveryThreshold ?? 300));
  const showAlwaysFree = freeDeliveryMin <= 0;
  const passDiscount = Number(planCover?.estimatedCoverAmount || 0);
  const planPercentDiscount = Number(planPercent?.discount || 0);
  const passSteamDiscount = Number(passSteamIroning?.discount || 0);
  const effectivePaidItemTotal = Math.max(0, totalPrice - passSteamDiscount);
  const netSubtotal = Math.max(0, totalPrice - passDiscount - planPercentDiscount - passSteamDiscount);
  const isUnlimited = Boolean(activeSubscription?.active && activeSubscription?.unlimited);
  const showPlanBadge = isPlanCart && !isUnlimited;
  const tierTheme = activeSubscription?.active ? getTierTheme(activeSubscription) : null;

  const handleIncrease = (item) => {
    if (showPlanBadge) {
      const room = planRoomFor(item, activeSubscription, cart, cartBillingMode);
      if (item.quantity >= room) {
        const allowance = planAllowanceFor(item, item?.serviceMode || 'regular', activeSubscription);
        const label = PIECE_LABELS[allowance] || 'plan';
        toast.info(
          `Plan limit reached: No ${label} items left on your plan. Add extra items in a separate paid order.`
        );
        return;
      }
    }
    updateQuantity(item.id, item.quantity + 1);
  };
  const freeDeliveryUnlocked = Boolean(planCover?.usesPlan) || effectivePaidItemTotal >= freeDeliveryMin;
  const remainingForFree = freeDeliveryUnlocked ? 0 : Math.max(0, freeDeliveryMin - effectivePaidItemTotal);
  const progressPct = freeDeliveryUnlocked
    ? 100
    : freeDeliveryMin > 0
    ? Math.min(100, (effectivePaidItemTotal / freeDeliveryMin) * 100)
    : 100;

  if (totalItems === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#E5E1D8] shadow-[0_8px_30px_rgba(8,27,51,0.04)] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-extrabold text-[#0B2545]">Your bag</h3>
          <span className="text-xs font-semibold text-slate-400">0 items</span>
        </div>
        <div className="text-center py-5 px-2">
          <div className="bg-[#F4F8FD] rounded-2xl w-12 h-12 mx-auto mb-3 flex items-center justify-center text-brand/40">
            <FaShoppingBag size={18} />
          </div>
          <p className="text-sm font-bold text-[#0B2545]">Start building your bag</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {showAlwaysFree
              ? 'Always free pickup & delivery on your account.'
              : freeDeliveryMin < 100000
                ? freeDeliveryMin <= minOrderValue
                  ? `Min. order ₹${minOrderValue} · Free pickup & delivery included.`
                  : `Min. order ₹${minOrderValue}. ${deliveryFee > 0 ? `₹${deliveryFee} delivery below ₹${freeDeliveryMin}, free above.` : `Free pickup & delivery on orders ₹${freeDeliveryMin}+.`}`
                : `Add per-kg wash loads or per-piece garments to continue.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E5E1D8] shadow-[0_12px_32px_rgba(8,27,51,0.07)] p-5">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-base font-extrabold text-[#0B2545]">Your bag</h3>
          <span className="text-xs font-bold bg-[#EEF7FF] text-brand px-2 py-0.5 rounded-full">
            {totalItems}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {showPlanBadge && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${tierTheme?.cardTag || 'bg-[#EEF5FC] border-[#C9DDF3] text-[#084A94]'}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tierTheme?.badgeDot || 'bg-[#0A6FD8]'}`} />
              <span>{tierTheme?.shortName || 'Plan'} order</span>
            </span>
          )}
          {cartMode === 'instant' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
              <FaBolt size={9} /> 4h Instant
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-slate-500">
              {Number(activeSubscription?.turnaroundHours || standardTurnaroundHours || 48)}h Standard
            </span>
          )}
        </div>
      </div>

      {/* Free Delivery Progress Bar */}
      <div className="mt-3.5 p-3 rounded-xl bg-[#F8FBFF] border border-slate-100 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          {remainingForFree === 0 ? (
            <>
              <FaCheckCircle className="text-emerald-600 shrink-0" size={12} />
              <span className="text-emerald-800">Free doorstep pickup &amp; delivery unlocked!</span>
            </>
          ) : (
            <>
              <FaTruck className="text-brand shrink-0" size={12} />
              <span className="text-slate-700">
                Add <strong className="text-[#0B2545]">₹{Math.ceil(remainingForFree)}</strong> more for free pickup
              </span>
            </>
          )}
        </div>
        <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              remainingForFree === 0 ? 'bg-emerald-500' : 'bg-brand'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Cart Items */}
      <div className="mt-4 space-y-3 max-h-[340px] overflow-y-auto pr-1">
        {cart.map((item) => {
          const breakdown = planCover?.lineBreakdown?.[item.id];
          const steamLine = !breakdown?.coveredQty ? passSteamIroning?.lineDiscounts?.[item.id] : null;
          const lineNet = breakdown
            ? breakdown.extraAmount
            : steamLine
            ? steamLine.unitPassRate * item.quantity
            : item.price * item.quantity;
          return (
            <div
              key={item.id}
              className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#0B2545] truncate">
                  {item.displayName || item.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {steamLine ? (
                    <>
                      <span className="font-semibold text-[#0A5EC2]">
                        ₹{steamLine.unitPassRate}/{item.unit}
                      </span>
                      <span className="ml-1 text-[10.5px] text-slate-400 line-through">
                        ₹{steamLine.unitOriginalRate}
                      </span>
                      <span className="ml-1.5 text-[10.5px] font-semibold text-[#0A6FD8]">
                        · Andes Pass
                      </span>
                    </>
                  ) : (
                    <>₹{item.price}/{item.unit}</>
                  )}
                  {breakdown?.coveredQty > 0 && (
                    <span className={`ml-1.5 text-[11px] font-semibold ${tierTheme?.subPrice || 'text-[#0A5EC2]'}`}>
                      · {breakdown.coveredQty} free with plan
                      {breakdown.extraQty > 0 ? ` + ${breakdown.extraQty} × ₹${item.price}` : ''}
                    </span>
                  )}
                </p>
                <div className="inline-flex items-center gap-2 mt-2 bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-0.5">
                  <button
                    type="button"
                    aria-label="Decrease"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-1 text-slate-500 hover:text-brand"
                  >
                    <FaMinus size={9} />
                  </button>
                  <span className="text-xs font-bold text-[#0B2545] w-4 text-center tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase"
                    onClick={() => handleIncrease(item)}
                    className="p-1 text-slate-500 hover:text-brand"
                  >
                    <FaPlus size={9} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="text-right">
                  <span
                    className={`text-sm font-extrabold tabular-nums ${
                      lineNet === 0 || steamLine ? (tierTheme?.subPrice || 'text-[#0A5EC2]') : 'text-[#0B2545]'
                    }`}
                  >
                    ₹{lineNet.toFixed(0)}
                  </span>
                  {(breakdown?.coveredAmount > 0 || steamLine) && (
                    <span className="block text-[10px] text-slate-400 line-through tabular-nums">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1"
                  aria-label="Remove item"
                >
                  <FaTrash size={11} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Smart Pass Savings Upsell for non-subscribers */}
      {!activeSubscription?.active && passUpsell && (
        <div className="mt-4 p-3 rounded-xl bg-[#07172C] text-white space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7CC4FF]">
            <FaCrown size={9} />
            <span>Save with {passUpsell.plan.label}</span>
          </div>
          <p className="text-xs font-semibold leading-snug">
            {passUpsell.immediateSavings > 0
              ? `Save ₹${Math.round(passUpsell.immediateSavings)} right away with ${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo)`
              : `₹${Math.round(passUpsell.coveredNow)} of this bag is covered under ${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo)`}
          </p>
          <Link
            to="/dashboard/subscriptions"
            data-amp-event="CTA Clicked"
            data-amp-section="cart_sidebar"
            data-amp-tag="cart_pass_upsell"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7CC4FF] hover:text-white transition-colors"
          >
            <span>Explore subscriptions</span>
            <FaArrowRight size={9} />
          </Link>
        </div>
      )}

      {/* Subtotal + Checkout */}
      <div className="border-t border-slate-100 mt-4 pt-4 space-y-3">
        {passDiscount > 0 && (() => {
          const t = getTierTheme(activeSubscription);
          return (
            <div className={`flex justify-between items-center rounded-xl border px-3 py-2 text-xs font-semibold ${t.checkoutSurface}`}>
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.badgeDot}`} />
                <span className="truncate">
                  {activeSubscription?.label || `${t.shortName} Pass`}
                  {activeSubscription?.unlimited ? ' · Unlimited' : ' cover'}
                </span>
              </span>
              <span className={`tabular-nums shrink-0 ${t.checkoutValue}`}>
                -₹{passDiscount.toFixed(0)}
              </span>
            </div>
          );
        })()}
        {passSteamDiscount > 0 && (
          <div className="flex justify-between items-center rounded-xl border border-[#C5DCF6] bg-[#F4F9FF] px-3 py-2 text-xs font-semibold text-[#081B33]">
            <span className="inline-flex items-center gap-2 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-[#0A6FD8]" />
              <span className="truncate">
                {activePass?.label || 'Andes Pass'} · Steam Iron (₹{passSteamIroning.rate}/pc)
              </span>
            </span>
            <span className="tabular-nums shrink-0 text-[#0A5EC2]">
              -₹{passSteamDiscount.toFixed(0)}
            </span>
          </div>
        )}
        {planPercentDiscount > 0 && (
          <div className={`flex justify-between items-center text-xs font-semibold ${tierTheme?.subPrice || 'text-[#0A5EC2]'}`}>
            <span>{planPercent.label || `Plan discount (${planPercent.percent}% off)`}</span>
            <span className="tabular-nums">-₹{planPercentDiscount.toFixed(0)}</span>
          </div>
        )}
        <div className="flex justify-between items-baseline">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Estimated subtotal
          </span>
          <span className="font-display text-xl font-extrabold text-[#0B2545] tabular-nums">
            ₹{netSubtotal.toFixed(0)}
          </span>
        </div>

        <Link
          to="/order"
          data-amp-event="Checkout Initiated"
          data-amp-section="cart_sidebar"
          data-amp-tag="cart_sidebar_checkout"
          data-amp-value={String(Math.round(netSubtotal))}
          className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm transition-colors shadow-[0_6px_18px_rgba(10,111,216,0.22)]"
        >
          <span>Schedule pickup</span>
          <FaArrowRight size={11} />
        </Link>
      </div>
    </div>
  );
};

export default CartSidebar;
