import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaTshirt,
  FaMinus,
  FaPlus,
  FaTrash,
  FaExclamationCircle,
  FaShoppingBag,
  FaArrowRight,
  FaBolt,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useServiceCatalog, toCartItem } from '../../utils/serviceCatalog';
import {
  planAllowanceFor,
  planRoomFor,
  PIECE_LABELS,
} from '../../services/subscriptionService';
import { resolvePassAutoUpgradedService } from '../../services/passService';
import ConfirmModal from '../common/ConfirmModal';

const CartReviewStep = ({
  cart,
  cartMode,
  cartBillingMode = '',
  activeSubscription = null,
  activePass = null,
  passSteamIroning = null,
  planPercent = null,
  updateQuantity,
  removeFromCart,
  clearCart,
  totalPrice,
  isBelowMOV,
  minOrderValue,
  onNext,
  addToCart,
  planCover = null,
}) => {
  const { services } = useServiceCatalog();
  const [confirmClear, setConfirmClear] = useState(false);

  const isUnlimited = Boolean(activeSubscription?.active && activeSubscription?.unlimited);
  const isPlanCart = cartBillingMode === 'plan' && !isUnlimited;
  const passDiscount = Number(planCover?.estimatedCoverAmount || 0);
  const planPercentDiscount = Number(planPercent?.discount || 0);
  const passSteamDiscount = Number(passSteamIroning?.discount || 0);
  const effectivePaidItemTotal = Math.max(0, totalPrice - passSteamDiscount);
  const netSubtotal = Math.max(0, totalPrice - passDiscount - planPercentDiscount - passSteamDiscount);

  const handleIncrease = (item) => {
    if (isPlanCart) {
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

  const quickServices = services
    .filter((s) => s.mainCategory === 'general' && !s.instantOnly)
    .slice(0, 4);

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 sm:p-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-light text-brand flex items-center justify-center mx-auto mb-4">
          <FaShoppingBag size={24} />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#0F172A]">Your cart is empty</h2>
        <p className="text-sm text-[#475569] mt-1 mb-8">
          Quick-add a popular laundry service or browse our full Pune rate card.
        </p>

        {quickServices.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 text-left">
            {quickServices.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => {
                  const { service: targetSvc, upgradedFrom, passRate } = resolvePassAutoUpgradedService(
                    service,
                    services,
                    activePass,
                    activeSubscription,
                    'regular',
                    false
                  );
                  if (window.fbq) {
                    window.fbq('track', 'AddToCart', { currency: 'INR', value: upgradedFrom ? passRate : targetSvc.price });
                  }
                  addToCart(toCartItem(targetSvc), 1, 'regular');
                  toast.success(
                    upgradedFrom
                      ? `Upgraded to Steam Iron (₹${passRate}/piece with Andes Pass)`
                      : `${targetSvc.displayName} added to cart`
                  );
                }}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-brand/40 hover:bg-white transition-all flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-brand flex items-center justify-center shrink-0">
                    <FaTshirt />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#0F172A] truncate">
                      {service.displayName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      ₹{service.price}/{service.unit}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand shrink-0">+ Add</span>
              </button>
            ))}
          </div>
        )}

        <Link to="/services" className="btn-primary px-6 py-3">
          <span>Browse all services</span>
          <FaArrowRight size={12} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-28 lg:pb-0">
      {isBelowMOV && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FaExclamationCircle className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Minimum order value is ₹{minOrderValue}
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Add ₹{(minOrderValue - effectivePaidItemTotal).toFixed(0)} more to schedule a pickup.
              </p>
            </div>
          </div>
          <Link
            to="/services"
            className="text-xs font-semibold text-brand hover:underline shrink-0"
          >
            Add items
          </Link>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Items in cart</h2>
            <span className="text-xs font-semibold bg-slate-100 text-[#475569] px-2.5 py-0.5 rounded-full">
              {cart.length}
            </span>
            {isPlanCart && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Subscription order
              </span>
            )}
            {cartMode === 'instant' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <FaBolt size={10} /> 4h Instant
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="text-xs font-semibold text-[#475569] hover:text-red-600 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-red-50"
          >
            Clear cart
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {cart.map((item) => {
            const breakdown = planCover?.lineBreakdown?.[item.id] || null;
            const coveredQty = breakdown?.coveredQty || 0;
            const extraQty = breakdown ? breakdown.extraQty : item.quantity;
            const steamLine = coveredQty === 0 ? passSteamIroning?.lineDiscounts?.[item.id] : null;
            const fullLineTotal = item.price * item.quantity;
            const payableLineTotal = breakdown
              ? breakdown.extraAmount
              : steamLine
              ? steamLine.unitPassRate * item.quantity
              : fullLineTotal;
            return (
            <div key={item.id} className="p-3.5 sm:px-5 sm:py-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-slate-50 border border-[#E2E8F0] shrink-0 flex items-center justify-center">
            {item.image ? (
              <img
                src={item.image}
                alt={item.displayName || item.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <FaTshirt className="text-slate-300 text-lg sm:text-xl" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-[#0F172A] leading-snug sm:truncate">
              {item.displayName || item.name}
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              {steamLine ? (
                <>
                  <span className="font-semibold text-[#0A5EC2]">
                    ₹{steamLine.unitPassRate}/{item.unit}
                  </span>
                  <span className="ml-1.5 text-slate-400 line-through">
                    ₹{steamLine.unitOriginalRate}
                  </span>
                </>
              ) : (
                <>₹{item.price}/{item.unit}</>
              )}
            </p>
            {steamLine && (
              <p className="text-[11px] font-semibold text-[#0A6FD8] mt-0.5">
                Andes Pass · ₹{steamLine.unitPassRate}/{item.unit}
              </p>
            )}
            {coveredQty > 0 && (
              <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                {extraQty > 0
                  ? `${coveredQty} free with plan + ${extraQty} × ₹${item.price}`
                  : `${coveredQty} free with plan`}
              </p>
            )}
          </div>

          <div className="sm:hidden text-right shrink-0">
            {coveredQty > 0 || steamLine ? (
              <div>
                <p className={`font-bold text-sm tabular-nums ${steamLine ? 'text-[#0A5EC2]' : 'text-emerald-700'}`}>
                  ₹{payableLineTotal.toFixed(0)}
                </p>
                <p className="text-[11px] text-slate-400 line-through tabular-nums">
                  ₹{fullLineTotal.toFixed(0)}
                </p>
              </div>
            ) : (
              <p className="font-bold text-sm text-[#0F172A] tabular-nums">
                ₹{fullLineTotal.toFixed(0)}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 pl-[60px] sm:pl-0 shrink-0">
          <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] h-9">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() =>
                item.quantity > 1
                  ? updateQuantity(item.id, item.quantity - 1)
                  : removeFromCart(item.id)
              }
              className="w-8 h-full flex items-center justify-center text-[#475569] hover:text-brand"
            >
              <FaMinus size={10} />
            </button>
            <span className="w-7 text-center text-xs font-bold text-[#0F172A] tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => handleIncrease(item)}
              className="w-8 h-full flex items-center justify-center text-brand"
            >
              <FaPlus size={10} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => removeFromCart(item.id)}
            aria-label="Remove item"
            className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <FaTrash size={12} />
          </button>

          <div className="hidden sm:block text-right min-w-[64px]">
            {coveredQty > 0 || steamLine ? (
              <div>
                <p className={`font-bold text-sm tabular-nums ${steamLine ? 'text-[#0A5EC2]' : 'text-emerald-700'}`}>
                  ₹{payableLineTotal.toFixed(0)}
                </p>
                <p className="text-[11px] text-slate-400 line-through tabular-nums">
                  ₹{fullLineTotal.toFixed(0)}
                </p>
              </div>
            ) : (
              <p className="font-bold text-sm text-[#0F172A] tabular-nums">
                ₹{fullLineTotal.toFixed(0)}
              </p>
            )}
            <button
              type="button"
              onClick={() => removeFromCart(item.id)}
              className="text-xs text-slate-400 hover:text-red-600 mt-0.5 inline-flex items-center gap-1"
            >
              <FaTrash size={10} />
            </button>
          </div>
        </div>
      </div>
            </div>
            );
          })}
        </div>

        <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <Link to="/services" className="text-xs font-semibold text-brand hover:underline">
            + Add more services
          </Link>
          <div className="text-right">
            {passSteamDiscount > 0 && (
              <p className="text-[11px] font-semibold text-[#0A5EC2]">
                Andes Pass steam ironing -₹{passSteamDiscount.toFixed(0)}
              </p>
            )}
            {(passDiscount > 0 || planPercentDiscount > 0) && (
              <p className="text-[11px] font-semibold text-emerald-700">
                {passDiscount > 0
                  ? `Pass cover -₹${passDiscount.toFixed(0)}`
                  : `${planPercent.label} -₹${planPercentDiscount.toFixed(0)}`}
              </p>
            )}
            <p className="text-sm font-bold text-[#0F172A]">
              Subtotal: ₹{netSubtotal.toFixed(0)}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 lg:static bg-white lg:bg-transparent border-t lg:border-0 border-[#E2E8F0] px-4 pt-3 safe-area-pb lg:p-0 z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <p className="text-xs text-[#475569]">Item subtotal</p>
            <p className="font-display text-lg font-bold text-[#0F172A]">
              ₹{netSubtotal.toFixed(0)}
            </p>
          </div>
          <button
            type="button"
            onClick={onNext}
            disabled={isBelowMOV}
            className="btn-primary flex-1 lg:w-full py-3.5 text-base"
          >
            <span>Continue to pickup & payment</span>
            <FaArrowRight size={13} />
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmClear}
        title="Clear your cart?"
        description="All selected items will be removed from your cart."
        confirmLabel="Clear cart"
        onConfirm={() => {
          clearCart();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};

export default CartReviewStep;
