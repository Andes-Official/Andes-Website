import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaCheckCircle, FaGift } from 'react-icons/fa';
import { fetchSubscriptionPlans } from '../services/subscriptionService';
import { DEFAULT_ANDES_PASS, fetchAndesPassPlan } from '../services/passService';
import { getTierTheme } from '../utils/tierTheme';

const MonthlyPassesSpotlight = ({ compact = false }) => {
  const [plans, setPlans] = useState([]);
  const [passCatalog, setPassCatalog] = useState(DEFAULT_ANDES_PASS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchSubscriptionPlans().catch(() => ({ regular: [] })),
      fetchAndesPassPlan().catch(() => DEFAULT_ANDES_PASS),
    ])
      .then(([res, passRes]) => {
        if (!alive) return;
        const subsOnly = (res.regular || []).filter((p) => p.kind !== 'perks');
        setPlans(subsOnly.slice(0, 3));
        if (passRes) setPassCatalog(passRes);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!loading && plans.length === 0) return null;

  return (
    <div className="space-y-8">
      {/* Separate Andes Pass editorial strip */}
      <div className="rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] border-l-4 border-l-[#0A6FD8] px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#0A6FD8]">
              {passCatalog.promoTag || 'ANDES PASS'}
            </span>
            <span className="text-xs text-[#64748B]">· Separate from Subscriptions</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#081B33]">
            Andes Pass — ₹{passCatalog.price}
            {passCatalog.originalPrice > passCatalog.price && (
              <span className="ml-1.5 text-sm font-normal text-[#64748B] line-through">₹{passCatalog.originalPrice}</span>
            )}
            <span className="text-xs font-medium text-[#526071] ml-1.5">/ {passCatalog.validityDays} days</span>
          </h3>
          <p className="text-xs sm:text-sm text-[#526071]">
            Free pickup &amp; delivery above ₹{passCatalog.freeDeliveryAbove}, 100% separate wash, ₹{passCatalog.steamIroningRate}/cloth steam ironing, priority slots &amp; 120-min guarantee.
          </p>
        </div>
        <Link
          to="/pass"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 self-start sm:self-auto"
        >
          <span>Explore Andes Pass</span>
          <FaArrowRight size={10} />
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#0A6FD8]">
            Monthly Subscriptions
          </p>
          <h2
            className={`font-display font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08] ${
              compact ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Pay less every month.{' '}
            <span className="font-serif-accent italic font-normal">Ironing included.</span>
          </h2>
          <p className="text-sm text-[#526071] leading-relaxed">
            Prepaid monthly laundry subscriptions that auto-apply ₹0 at checkout across web and app, with 48-hour turnaround and wallet cashback up to 20%.
          </p>
        </div>

        <Link
          to="/dashboard/subscriptions"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs sm:text-sm font-semibold transition-colors self-start sm:self-auto shrink-0"
        >
          <span>Compare subscriptions</span>
          <FaArrowRight size={11} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-[#FDFCFA] border border-[#E5E1D8]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {plans.map((plan) => {
            const theme = getTierTheme(plan);
            const savePct =
              plan.originalPrice > plan.price
                ? Math.round(((plan.originalPrice - plan.price) / plan.originalPrice) * 100)
                : 0;
            return (
              <div
                key={plan.id}
                data-snow-pile
                className={`relative overflow-hidden rounded-2xl border pl-6 pr-5 sm:pr-6 py-6 flex flex-col justify-between gap-5 transition-all ${theme.surface}`}
              >
                <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-1 ${theme.accentSpine}`} />

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${theme.eyebrow}`}>
                      {theme.code}
                    </span>
                    {savePct > 0 ? (
                      <span className={`text-[10.5px] font-semibold border px-2.5 py-0.5 rounded-full ${theme.pill}`}>
                        Save {savePct}%
                      </span>
                    ) : (
                      <span className={`text-[11px] font-medium ${theme.muted}`}>
                        {plan.validityDays} days
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold tracking-[-0.02em]">
                      {plan.label}
                    </h3>
                    <p className={`text-xs mt-0.5 leading-relaxed ${theme.muted}`}>
                      {plan.subtitle}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2">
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

                  <ul className={`space-y-2 pt-3.5 border-t text-xs ${theme.innerRule} ${theme.isDark ? 'text-slate-200' : 'text-[#475569]'}`}>
                    {plan.kind === 'perks' ? (
                      (plan.featuredBenefits?.length > 0
                        ? plan.featuredBenefits.slice(0, 4).map((b) => b.title)
                        : plan.highlights.slice(0, 4)
                      ).map((line) => (
                        <li key={line} className="flex items-start gap-2 font-semibold">
                          <FaCheckCircle size={11} className={`${theme.eyebrow} shrink-0 mt-0.5`} />
                          <span>{line}</span>
                        </li>
                      ))
                    ) : (
                      <>
                        {plan.pieces?.dry_cleaning > 0 && (
                          <li className="flex items-center gap-2 font-semibold">
                            <FaCheckCircle size={11} className={`${theme.eyebrow} shrink-0`} />
                            <span>Any {plan.pieces.dry_cleaning} dry cleaning pieces</span>
                          </li>
                        )}
                        {plan.kg > 0 && (
                          <li className="flex items-center gap-2 font-semibold">
                            <FaCheckCircle size={11} className={`${theme.eyebrow} shrink-0`} />
                            <span>
                              {plan.kg} kg {plan.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron'}
                            </span>
                          </li>
                        )}
                        {plan.cardLines && plan.cardLines.length > 0 ? (
                          plan.cardLines.slice(0, 4).map((line) => (
                            <li key={line} className="flex items-start gap-2">
                              <FaCheckCircle size={11} className={`${theme.eyebrow} shrink-0 mt-0.5`} />
                              <span>{line}</span>
                            </li>
                          ))
                        ) : (
                          <li className="flex items-center gap-2">
                            <FaCheckCircle size={11} className={`${theme.eyebrow} shrink-0`} />
                            <span>{plan.pickupSummary || 'Free doorstep pickup & drop'}</span>
                          </li>
                        )}
                      </>
                    )}
                  </ul>

                  {plan.pieces?.iron > 0 && (
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${theme.pill}`}>
                      <FaGift size={11} className="shrink-0" />
                      <span>Bonus: {plan.pieces.iron} ironing pieces included</span>
                    </div>
                  )}
                </div>

                <Link
                  to="/dashboard/subscriptions"
                  className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-xs font-semibold transition-colors ${theme.ctaPrimary}`}
                >
                  <span>Choose {plan.label}</span>
                  <FaArrowRight size={10} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MonthlyPassesSpotlight;
