import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaCheckCircle, FaExpand, FaGift, FaTimes, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { fetchSubscriptionPlans } from '../services/subscriptionService';
import { getTierTheme } from '../utils/tierTheme';

const PASS_LAUNCH_REEL_SRC = '/media/andes-pass-launch.mp4';

const MonthlyPassesSpotlight = ({ compact = false }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reelOpen, setReelOpen] = useState(false);
  const [modalMuted, setModalMuted] = useState(true);
  const miniVideoRef = useRef(null);
  const modalVideoRef = useRef(null);

  useEffect(() => {
    const el = miniVideoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
  }, [loading]);

  useEffect(() => {
    if (!reelOpen) return undefined;
    setModalMuted(true);
    const el = modalVideoRef.current;
    if (el) {
      el.defaultMuted = true;
      el.muted = true;
      el.play?.().catch(() => {});
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setReelOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reelOpen]);

  useEffect(() => {
    let alive = true;
    fetchSubscriptionPlans()
      .then((res) => {
        if (alive) setPlans((res.regular || []).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!loading && plans.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] font-semibold text-[#0A6FD8]">
            Andes Membership Tiers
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
            Prepaid passes auto-apply ₹0 at checkout across web and app, with any-day pickup, 48-hour turnaround, and wallet cashback up to 20%.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
          {!compact && (
            <button
              type="button"
              onClick={() => setReelOpen(true)}
              aria-label="Preview Andes Pass reel"
              title="Preview Andes Pass reel (muted)"
              className="hidden sm:block relative w-[52px] h-[92px] rounded-xl overflow-hidden bg-[#081B33] border border-[#E5E1D8] shadow-sm hover:border-[#0A6FD8]/40 transition-all group shrink-0"
            >
              <video
                ref={miniVideoRef}
                src={PASS_LAUNCH_REEL_SRC}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
              />
              <span className="absolute inset-0 bg-[#081B33]/10 group-hover:bg-[#081B33]/30 flex items-center justify-center transition-colors">
                <FaExpand size={10} className="text-white opacity-0 group-hover:opacity-100 drop-shadow transition-opacity" />
              </span>
            </button>
          )}
          <Link
            to="/dashboard/subscriptions"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
          >
            <span>Compare all tiers</span>
            <FaArrowRight size={11} />
          </Link>
        </div>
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

      {reelOpen && (
        <div
          className="fixed inset-0 z-[140] bg-[#081B33]/75 backdrop-blur-[3px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Andes Pass reel preview"
          onClick={() => setReelOpen(false)}
        >
          <div
            className="relative w-full max-w-[340px] rounded-2xl overflow-hidden bg-[#081B33] border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[9/16] w-full bg-black relative">
              <video
                ref={modalVideoRef}
                src={PASS_LAUNCH_REEL_SRC}
                autoPlay
                loop
                muted={modalMuted}
                playsInline
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setReelOpen(false)}
                aria-label="Close preview"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#081B33]/75 hover:bg-[#081B33] text-white flex items-center justify-center"
              >
                <FaTimes size={13} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !modalMuted;
                  if (modalVideoRef.current) modalVideoRef.current.muted = next;
                  setModalMuted(next);
                }}
                className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#081B33]/80 hover:bg-[#081B33] text-white text-xs font-semibold"
              >
                {modalMuted ? <FaVolumeMute size={11} /> : <FaVolumeUp size={11} />}
                <span>{modalMuted ? 'Muted · Tap for sound' : 'Sound on'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyPassesSpotlight;
