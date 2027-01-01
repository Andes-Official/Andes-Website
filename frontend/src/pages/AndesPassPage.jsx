import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaClock,
  FaCrown,
  FaHeadset,
  FaShieldAlt,
  FaStar,
  FaTruck,
  FaVolumeMute,
  FaVolumeUp,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ANDES_PASS, fetchAndesPassPlan } from '../services/passService';
import { trackEvent } from '../utils/analytics';

const AndesPassPage = () => {
  const { currentUser } = useAuth();
  const [pass, setPass] = useState(DEFAULT_ANDES_PASS);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    fetchAndesPassPlan().then(setPass).catch(() => {});
  }, []);

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !muted;
    if (!next) el.volume = 0.22;
    el.muted = next;
    setMuted(next);
    trackEvent('Feature Used', { feature: 'andes_pass_reel', action: next ? 'muted' : 'unmuted' });
  };

  const ctaTo = currentUser?.uid ? '/dashboard/pass' : '/login?next=/dashboard/pass';
  const freeDelThreshold = pass.freeDeliveryAbove ?? 149;
  const regDelThreshold = pass.regularFreeDeliveryAbove ?? 300;
  const regDelFee = pass.regularDeliveryFee ?? 30;
  const steamRate = pass.steamIroningRate ?? 10;
  const regSteamRate = pass.regularSteamIroningRate ?? 15;
  const firstOrderSavings = regDelFee + Math.max(0, regSteamRate - steamRate) * 5;

  const perkBento = [
    {
      Icon: FaTruck,
      title: `Free pickup & drop ≥₹${freeDelThreshold}`,
      body: `Save ₹${regDelFee} on every wash between ₹${freeDelThreshold} and ₹${regDelThreshold}, starting order #1.`,
    },
    {
      Icon: FaShieldAlt,
      title: '100% separate wash',
      body: 'Your garments run in their own dedicated drum every single time, even during peak days.',
    },
    {
      Icon: FaStar,
      title: `Steam ironing at ₹${steamRate}/cloth`,
      body: `Free upgrade to crisp steam press at ₹${steamRate} instead of ₹${regSteamRate} per cloth.`,
    },
    {
      Icon: FaBolt,
      title: 'Priority slots',
      body: 'Skip the fixed 18:00–22:00 queue with first access to your preferred pickup & drop timing.',
    },
    {
      Icon: FaHeadset,
      title: 'Priority customer support',
      body: 'Jump straight to our dedicated team whenever you have a timing or garment request.',
    },
    {
      Icon: FaClock,
      title: '120-min issue resolution',
      body: 'Guaranteed resolution within 120 minutes flat instead of the standard 48–72 hour window.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#081B33] font-sans pb-24 md:pb-0">
      <Helmet>
        <title>Andes Pass — VIP Laundry Perks for ₹49 | Andes Laundry</title>
        <meta
          name="description"
          content="Get Andes Pass for ₹49 with the New Year's Eve Special (regular ₹99) for 30 days: free pickup & delivery on ₹149+, 100% separate wash, ₹10 steam ironing, priority slots, and 120-min issue resolution."
        />
        <link rel="canonical" href="https://andes.co.in/pass" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://andes.co.in/pass" />
        <meta property="og:title" content="Andes Pass — VIP Laundry Perks for ₹49 | Andes Laundry" />
        <meta
          property="og:description"
          content="Get Andes Pass for ₹49 with the New Year's Eve Special (regular ₹99) for 30 days: free pickup & delivery on ₹149+, 100% separate wash, ₹10 steam ironing, priority slots, and 120-min issue resolution."
        />
        <meta property="og:image" content="https://andes.co.in/og/pass.jpg?v=2" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://andes.co.in/pass" />
        <meta name="twitter:title" content="Andes Pass — VIP Laundry Perks for ₹49 | Andes Laundry" />
        <meta
          name="twitter:description"
          content="Get Andes Pass for ₹49 with the New Year's Eve Special (regular ₹99) for 30 days: free pickup & delivery on ₹149+, 100% separate wash, ₹10 steam ironing, priority slots, and 120-min issue resolution."
        />
        <meta name="twitter:image" content="https://andes.co.in/og/pass.jpg?v=2" />
      </Helmet>

      {/* Deep Andes Navy Editorial Hero */}
      <section className="relative overflow-hidden bg-[#07172C] text-white pt-20 pb-10 sm:pt-36 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(10,111,216,0.32),transparent_58%)]"
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5B089]/40 bg-[#C5B089]/15 px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#E8D5B0]">
                <span>{pass.promoTag || 'ANDES PASS'}</span>
              </div>

              <h1 className="font-display text-[2.1rem] sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-[-0.04em] leading-[1.03] text-white">
                Every order,{' '}
                <span className="font-serif-accent italic font-normal text-[#7CC4FF]">
                  treated like VIP.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Andes Pass unlocks VIP perks on every pay-per-order wash and pays for itself on your very first order.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums text-white">
                    ₹{pass.price}
                  </span>
                  {pass.originalPrice > pass.price && (
                    <span className="text-xl text-slate-400 line-through tabular-nums">
                      ₹{pass.originalPrice}
                    </span>
                  )}
                  <span className="text-sm font-medium text-slate-300">
                    / {pass.validityDays} days · recurring monthly
                  </span>
                </div>
                <span className="rounded-full bg-emerald-400/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Pays for itself in 1 order
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1" data-amp-section="pass_hero">
                <Link
                  to={ctaTo}
                  data-amp-event="Andes Pass CTA Clicked"
                  data-amp-tag="pass_hero_primary"
                  data-amp-value={String(pass.price)}
                  className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-2 rounded-full bg-[#F7F5F0] hover:bg-white px-5 sm:px-6 py-3 text-sm font-bold text-[#081B33] transition-colors shadow-sm whitespace-nowrap"
                >
                  <span>{currentUser?.uid ? 'Manage Andes Pass' : 'Get Andes Pass'}</span>
                  <FaArrowRight size={11} />
                </Link>
                <Link
                  to="/services"
                  data-amp-event="CTA Clicked"
                  data-amp-tag="pass_hero_explore_services"
                  className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 hover:bg-white/15 px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap"
                >
                  Explore services
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-white/10 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <FaCheck size={10} className="text-[#C5B089]" /> ₹0 delivery ≥₹{freeDelThreshold}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaCheck size={10} className="text-[#C5B089]" /> 100% separate wash
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaCheck size={10} className="text-[#C5B089]" /> 120-min guarantee
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl ring-1 ring-white/20 bg-[#0B5AD9] shadow-[0_28px_70px_-18px_rgba(0,0,0,0.65)] aspect-[9/16] w-full max-w-[225px] sm:max-w-[305px] mx-auto lg:ml-auto">
                <video
                  ref={videoRef}
                  src="/media/andes-pass-launch.mp4?v=nye2027"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="none"
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute reel' : 'Mute reel'}
                  className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#081B33]/75 text-white border border-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-[#081B33] transition-colors"
                >
                  {muted ? <FaVolumeMute size={13} /> : <FaVolumeUp size={13} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Perk Editorial Bento + First-Order Savings Math */}
      <section className="py-14 sm:py-20 border-b border-[#E5E1D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0A6FD8]">
              Included with every order
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#081B33]">
              Six VIP perks built for everyday laundry.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {perkBento.map(({ Icon, title, body }) => (
              <div
                key={title}
                className="rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] flex items-start gap-3.5 sm:block p-4 sm:p-6 space-y-0 sm:space-y-3 shadow-xs"
              >
                <span className="w-10 h-10 rounded-xl bg-[#EDF5FD] text-[#0A6FD8] border border-[#CFE2F8] flex items-center justify-center shrink-0">
                  <Icon size={15} />
                </span>
                <div className="space-y-0.5 sm:space-y-1 min-w-0">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#081B33]">{title}</h3>
                  <p className="text-xs sm:text-[13.5px] text-[#526071] leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#CFE2F8] bg-[#EFF6FF] px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0A5EC2]">
                First-order math
              </p>
              <p className="text-sm sm:text-[15px] text-[#081B33] font-medium">
                1 wash order (₹200 + 5 steam-ironed shirts): save <strong>₹{regDelFee} delivery</strong> + <strong>₹{Math.max(0, regSteamRate - steamRate) * 5} steam ironing</strong> = <strong>₹{firstOrderSavings} saved</strong> on a ₹{pass.price} Pass.
              </p>
            </div>
            <Link
              to={ctaTo}
              data-amp-event="Andes Pass CTA Clicked"
              data-amp-section="pass_savings_math"
              data-amp-tag="pass_math_unlock"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors shrink-0 self-start sm:self-auto"
            >
              <span>Unlock Pass</span>
              <FaArrowRight size={10} />
            </Link>
          </div>
        </div>
      </section>

      {/* Regular Users vs Andes Pass Users Table */}
      <section className="py-14 sm:py-20 border-b border-[#E5E1D8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em]">
              Regular orders vs. Andes Pass
            </h2>
            <p className="text-sm text-[#526071]">
              Exact side-by-side benefits unlocked immediately after activation.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] shadow-sm">
            {/* Mobile stacked comparison cards (zero horizontal scroll) */}
            <div className="sm:hidden divide-y divide-[#E5E1D8]">
              {(pass.comparisonRows || []).map((row) => (
                <div key={row.feature} className="p-4 space-y-2.5">
                  <p className="font-display text-xs font-bold text-[#081B33]">{row.feature}</p>
                  <div className="grid grid-cols-2 divide-x divide-[#E5E1D8] rounded-xl border border-[#E5E1D8] overflow-hidden text-[11.5px]">
                    <div className="bg-white p-2.5 text-[#64748B] leading-snug">
                      <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400 mb-0.5">
                        Regular
                      </span>
                      {row.regular}
                    </div>
                    <div className="bg-[#EFF6FF] p-2.5 font-semibold text-[#081B33] leading-snug">
                      <span className="block font-mono text-[9px] uppercase tracking-wider text-[#0A5EC2] mb-0.5">
                        Andes Pass
                      </span>
                      <span className="inline-flex items-start gap-1.5">
                        <FaCheck size={9} className="text-[#0A6FD8] shrink-0 mt-1" />
                        <span>{row.pass}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E1D8] bg-white text-[11px] font-mono uppercase tracking-[0.14em] text-[#64748B]">
                  <tr>
                    <th className="px-5 py-4">Feature</th>
                    <th className="px-5 py-4">Regular Users</th>
                    <th className="px-5 py-4 bg-[#0B1F3A] text-[#E8D5B0]">
                      Andes Pass · ₹{pass.price}/mo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8]">
                  {(pass.comparisonRows || []).map((row) => (
                    <tr key={row.feature} className="align-top">
                      <td className="px-5 py-4 font-semibold text-[#081B33]">{row.feature}</td>
                      <td className="px-5 py-4 text-[#64748B]">{row.regular}</td>
                      <td className="px-5 py-4 font-semibold text-[#081B33] bg-[#EFF6FF]/75">
                        <span className="inline-flex items-start gap-2">
                          <FaCheck size={12} className="text-[#0A6FD8] shrink-0 mt-1" />
                          <span>{row.pass}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Pairing Section */}
      <section className="py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em]">
              Want prepaid monthly laundry too?
            </h2>
            <p className="text-sm text-[#526071]">
              Keep Andes Pass for everyday perks, or pair it with a Monthly Subscription anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA] border-l-4 border-l-[#0A6FD8] p-6 space-y-3">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0A6FD8]">
                Andes Pass · ₹{pass.price}/mo
              </p>
              <h3 className="font-display text-xl font-bold">Everyday VIP perks</h3>
              <p className="text-sm text-[#526071] leading-relaxed">
                For pay-per-order customers who want free delivery above ₹{freeDelThreshold}, ₹{steamRate}/cloth steam ironing, separate wash, priority slots, and a 120-minute guarantee.
              </p>
              <Link
                to={ctaTo}
                data-amp-event="Andes Pass CTA Clicked"
                data-amp-section="pass_pairing"
                data-amp-tag="pass_bottom_activate"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline"
              >
                <span>Activate Andes Pass</span>
                <FaArrowRight size={11} />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E5E1D8] bg-[#081B33] text-white p-6 space-y-3">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#C5B089]">
                Monthly Subscriptions
              </p>
              <h3 className="font-display text-xl font-bold flex items-center gap-2">
                <FaCrown size={16} className="text-[#C5B089]" /> Plus &amp; Premium
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Prepaid monthly dry cleaning and ironing allowance with up to 20% wallet cashback on paid orders. You can hold 1 Subscription alongside your Andes Pass.
              </p>
              <Link
                to="/dashboard/subscriptions"
                data-amp-event="CTA Clicked"
                data-amp-section="pass_pairing"
                data-amp-tag="pass_compare_subscriptions"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7CC4FF] hover:underline"
              >
                <span>Compare Subscriptions</span>
                <FaArrowRight size={11} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile sticky bottom CTA bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#07172C]/95 backdrop-blur-md border-t border-white/15 px-4 pt-3 safe-area-pb flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-extrabold text-white tabular-nums">
              ₹{pass.price}
            </span>
            {pass.originalPrice > pass.price && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                ₹{pass.originalPrice}
              </span>
            )}
            <span className="text-[11px] text-slate-300">/{pass.validityDays}d</span>
          </div>
          <p className="text-[10.5px] text-slate-300 truncate">
            Free del. ₹{freeDelThreshold}+ · ₹{steamRate} steam iron
          </p>
        </div>
        <Link
          to={ctaTo}
          data-amp-event="Andes Pass CTA Clicked"
          data-amp-section="pass_mobile_sticky"
          data-amp-tag="pass_sticky_cta"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F7F5F0] hover:bg-white px-5 py-2.5 text-xs font-bold text-[#081B33] transition-colors shrink-0 whitespace-nowrap"
        >
          <span>{currentUser?.uid ? 'Manage Pass' : 'Get Andes Pass'}</span>
          <FaArrowRight size={10} />
        </Link>
      </div>
    </div>
  );
};

export default AndesPassPage;
