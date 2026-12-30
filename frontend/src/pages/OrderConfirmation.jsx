import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaClock, FaTruck, FaArrowRight, FaStar, FaSnowflake } from 'react-icons/fa';
import AndesLogo from '../components/AndesLogo';
import SnowCap from '../components/holiday/SnowCap';
import { trackEvent } from '../utils/analytics';
import { emitSnowPuff, useHoliday } from '../context/HolidayContext';

const GOOGLE_REVIEW_URL = 'https://maps.app.goo.gl/vyhuTfA5ZEgF4wi48?g_st=iw';

const OrderConfirmation = () => {
  const location = useLocation();
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const showWinterConfirm = isWinter && features?.festiveAccents !== false;
  const showNewYearConfirm = isNewYear && newYearFeatures?.festiveAccents !== false;
  const showFestiveConfirm = showWinterConfirm || showNewYearConfirm;
  const logoWrapRef = useRef(null);
  const { orderId, finalTotal, pickupTime, dropTime } = location.state || {};

  useEffect(() => {
    window.scrollTo(0, 0);
    trackEvent('Order Confirmation Viewed', {
      order_id: orderId || undefined,
      final_total: finalTotal !== undefined ? Number(finalTotal) : undefined,
      has_drop_estimate: Boolean(dropTime),
    });
    if (window.fbq && finalTotal) {
      window.fbq('track', 'Purchase', { currency: 'INR', value: finalTotal });
    }
  }, [orderId, finalTotal, dropTime]);

  useEffect(() => {
    if (!showFestiveConfirm) return undefined;
    const t = window.setTimeout(() => {
      if (!logoWrapRef.current) return;
      const r = logoWrapRef.current.getBoundingClientRect();
      emitSnowPuff(r.left + r.width / 2, r.top + r.height * 0.25, 18);
    }, 250);
    return () => window.clearTimeout(t);
  }, [showFestiveConfirm]);

  return (
    <div className="holiday-winter-section min-h-[85vh] bg-[#F8FAFC] pt-28 pb-16 px-4 flex items-center justify-center">
      <Helmet>
        <title>Order Confirmed | Andes Laundry</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div
        data-snow-pile
        className="relative max-w-lg w-full bg-white rounded-2xl border border-[#E2E8F0] shadow-card p-6 sm:p-10 text-center space-y-6"
      >
        <SnowCap variant="ledge" />
        <div ref={logoWrapRef} className="relative flex justify-center pt-2">
          {showNewYearConfirm ? (
            <>
              <FaStar
                aria-hidden="true"
                size={12}
                className="holiday-confirm-flake pointer-events-none absolute -top-1 left-[calc(50%-62px)] text-[#D4AF37]"
                style={{ animationDelay: '0s' }}
              />
              <FaStar
                aria-hidden="true"
                size={10}
                className="holiday-confirm-flake pointer-events-none absolute top-4 left-[calc(50%-78px)] text-amber-300"
                style={{ animationDelay: '0.8s' }}
              />
              <FaStar
                aria-hidden="true"
                size={13}
                className="holiday-confirm-flake pointer-events-none absolute -top-2 left-[calc(50%+50px)] text-[#D4AF37]"
                style={{ animationDelay: '1.4s' }}
              />
              <FaStar
                aria-hidden="true"
                size={10}
                className="holiday-confirm-flake pointer-events-none absolute top-5 left-[calc(50%+66px)] text-sky-400"
                style={{ animationDelay: '2.1s' }}
              />
            </>
          ) : showWinterConfirm ? (
            <>
              <FaSnowflake
                aria-hidden="true"
                size={12}
                className="holiday-confirm-flake pointer-events-none absolute -top-1 left-[calc(50%-62px)] text-sky-400"
                style={{ animationDelay: '0s' }}
              />
              <FaSnowflake
                aria-hidden="true"
                size={10}
                className="holiday-confirm-flake pointer-events-none absolute top-4 left-[calc(50%-78px)] text-sky-300"
                style={{ animationDelay: '0.8s' }}
              />
              <FaSnowflake
                aria-hidden="true"
                size={13}
                className="holiday-confirm-flake pointer-events-none absolute -top-2 left-[calc(50%+50px)] text-sky-400"
                style={{ animationDelay: '1.4s' }}
              />
              <FaSnowflake
                aria-hidden="true"
                size={10}
                className="holiday-confirm-flake pointer-events-none absolute top-5 left-[calc(50%+66px)] text-amber-300"
                style={{ animationDelay: '2.1s' }}
              />
            </>
          ) : null}
          <AndesLogo
            variant="celebrate"
            interactive
            withWhiteBg
            showPartyBadge={false}
            className="h-20 w-20 rounded-3xl p-3 shadow-lg border border-sky-100"
            alt="Order confirmed"
          />
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Pickup scheduled!
          </h1>
          <p className="text-sm text-[#475569] mt-2 leading-relaxed">
            Your order has been sent to our Pune operations team. You&apos;ll see your live rider assignment and handover OTP right in My Orders.
          </p>
        </div>

        {(orderId || pickupTime || finalTotal !== undefined) && (
          <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 text-left space-y-2.5 text-sm">
            {orderId && (
              <div className="flex justify-between">
                <span className="text-[#475569]">Order ID</span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  #{String(orderId).slice(-8).toUpperCase()}
                </span>
              </div>
            )}
            {pickupTime && (
              <div className="flex justify-between gap-4">
                <span className="text-[#475569] inline-flex items-center gap-1.5">
                  <FaClock size={12} /> Pickup
                </span>
                <span className="font-medium text-[#0F172A] text-right">{pickupTime}</span>
              </div>
            )}
            {dropTime && (
              <div className="flex justify-between gap-4">
                <span className="text-[#475569] inline-flex items-center gap-1.5">
                  <FaTruck size={12} /> Est. delivery
                </span>
                <span className="font-medium text-[#0F172A] text-right">{dropTime}</span>
              </div>
            )}
            {finalTotal !== undefined && (
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                <span className="font-semibold text-[#0F172A]">Payable amount</span>
                <span className="font-bold text-brand">₹{Number(finalTotal).toFixed(0)}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2" data-amp-section="order_confirmation">
          <Link
            to="/dashboard/orders"
            state={orderId ? { autoTrackOrderId: orderId } : undefined}
            data-amp-event="CTA Clicked"
            data-amp-tag="confirm_track_order"
            className="btn-primary flex-1 py-3"
          >
            <span>Track my order</span>
            <FaArrowRight size={12} />
          </Link>
          <Link
            to="/dashboard"
            data-amp-event="CTA Clicked"
            data-amp-tag="confirm_dashboard"
            className="btn-secondary flex-1 py-3"
          >
            Go to dashboard
          </Link>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-2 text-left">
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <FaStar className="text-amber-400 shrink-0" size={13} />
            <span>Enjoyed Andes before? Leave us a quick Google review.</span>
          </div>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-brand hover:underline shrink-0"
          >
            Review on Google &rarr;
          </a>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
