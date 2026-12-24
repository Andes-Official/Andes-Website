import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  FaArrowRight,
  FaCheck,
  FaCrown,
  FaVolumeMute,
  FaVolumeUp,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ANDES_PASS, fetchAndesPassPlan } from '../services/passService';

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
  };

  const ctaTo = currentUser?.uid ? '/dashboard/pass' : '/login?next=/dashboard/pass';

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#081B33] font-sans">
      <Helmet>
        <title>Andes Pass | VIP Laundry Perks on Every Order</title>
        <meta
          name="description"
          content="Get Andes Pass for ₹49 during Christmas Week (regular ₹99) for 30 days: free pickup & delivery above ₹149, 100% separate wash, ₹10 steam ironing, priority slots, and 120-min issue resolution."
        />
        <link rel="canonical" href="https://andes.co.in/pass" />
      </Helmet>

      {/* Clean Editorial Hero */}
      <section className="pt-28 pb-14 sm:pt-36 sm:pb-20 border-b border-[#E5E1D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E1D8] px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#0A6FD8]">
                <span>{pass.promoTag || 'ANDES PASS'}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.04]">
                Every order,{' '}
                <span className="font-serif-accent italic font-normal text-[#0A6FD8]">
                  treated like VIP.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#526071] leading-relaxed max-w-xl">
                Andes Pass unlocks VIP perks on every pay-per-order wash and pays for itself on your very first order.
              </p>

              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums text-[#081B33]">
                  ₹{pass.price}
                </span>
                {pass.originalPrice > pass.price && (
                  <span className="text-xl text-[#64748B] line-through tabular-nums">
                    ₹{pass.originalPrice}
                  </span>
                )}
                <span className="text-sm font-medium text-[#526071]">
                  / {pass.validityDays} days · recurring monthly
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={ctaTo}
                  className="inline-flex items-center gap-2 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] px-6 py-3 text-sm font-semibold text-white transition-colors"
                >
                  <span>{currentUser?.uid ? 'Manage Andes Pass' : 'Get Andes Pass'}</span>
                  <FaArrowRight size={11} />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E1D8] hover:border-[#081B33]/40 px-5 py-3 text-sm font-semibold text-[#081B33] transition-colors"
                >
                  Explore services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-[#E5E1D8] bg-[#0B5AD9] shadow-[0_20px_50px_-18px_rgba(8,27,51,0.28)] aspect-[9/16] w-full max-w-[280px] sm:max-w-[300px] mx-auto lg:ml-auto">
                <video
                  ref={videoRef}
                  src="/media/andes-pass-launch.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute reel' : 'Mute reel'}
                  className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#081B33]/75 text-white flex items-center justify-center backdrop-blur-sm hover:bg-[#081B33]"
                >
                  {muted ? <FaVolumeMute size={13} /> : <FaVolumeUp size={13} />}
                </button>
              </div>
            </div>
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

          <div className="overflow-hidden rounded-2xl border border-[#E5E1D8] bg-[#FDFCFA]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E1D8] bg-white text-[11px] font-mono uppercase tracking-[0.14em] text-[#64748B]">
                  <tr>
                    <th className="px-5 py-4">Feature</th>
                    <th className="px-5 py-4">Regular Users</th>
                    <th className="px-5 py-4 text-[#0A6FD8]">Andes Pass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8]">
                  {(pass.comparisonRows || []).map((row) => (
                    <tr key={row.feature} className="align-top">
                      <td className="px-5 py-4 font-semibold text-[#081B33]">{row.feature}</td>
                      <td className="px-5 py-4 text-[#526071]">{row.regular}</td>
                      <td className="px-5 py-4 font-semibold text-[#081B33]">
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

      {/* Andes Pass vs Monthly Subscriptions Explainer */}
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
                For pay-per-order customers who want free delivery above ₹{pass.freeDeliveryAbove}, ₹{pass.steamIroningRate}/cloth steam ironing, separate wash, priority slots, and a 120-minute guarantee.
              </p>
              <Link to={ctaTo} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline">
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
              <Link to="/dashboard/subscriptions" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7CC4FF] hover:underline">
                <span>Compare Subscriptions</span>
                <FaArrowRight size={11} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AndesPassPage;
