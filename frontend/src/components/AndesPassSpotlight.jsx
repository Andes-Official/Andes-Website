import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaClock,
  FaHeadset,
  FaShieldAlt,
  FaStar,
  FaTruck,
} from 'react-icons/fa';
import { DEFAULT_ANDES_PASS, fetchAndesPassPlan } from '../services/passService';

const AndesPassSpotlight = () => {
  const [pass, setPass] = useState(DEFAULT_ANDES_PASS);

  useEffect(() => {
    let alive = true;
    fetchAndesPassPlan()
      .then((res) => {
        if (alive && res) setPass(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (pass?.active === false) return null;

  const corePerks = [
    { Icon: FaTruck, label: `Free pickup & delivery above ₹${pass.freeDeliveryAbove ?? 149}` },
    { Icon: FaShieldAlt, label: '100% separate wash' },
    { Icon: FaStar, label: `₹${pass.steamIroningRate ?? 10}/cloth steam ironing upgrade` },
    { Icon: FaBolt, label: 'Priority pickup & delivery slots' },
    { Icon: FaHeadset, label: 'Priority customer support' },
    { Icon: FaClock, label: '120-min guaranteed issue resolution' },
  ];

  const compareRows = [
    {
      label: 'Delivery fee',
      regular: `₹${pass.regularDeliveryFee ?? 30} under ₹${pass.regularFreeDeliveryAbove ?? 300}`,
      pass: `Free ≥₹${pass.freeDeliveryAbove ?? 149}`,
    },
    {
      label: 'Steam ironing',
      regular: `₹${pass.regularSteamIroningRate ?? 15}/cloth`,
      pass: `₹${pass.steamIroningRate ?? 10}/cloth`,
    },
    {
      label: 'Pickup slots',
      regular: '18:00–22:00 fixed',
      pass: 'Priority',
    },
    {
      label: 'Resolution',
      regular: '48–72h',
      pass: '120 min',
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-[#F6F4EF] border-y border-[#E5E1D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#07172C] text-white p-5 sm:p-10 lg:p-12 shadow-[0_24px_60px_-24px_rgba(7,23,44,0.45)] border border-[#C5B089]/20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(10,111,216,0.32),transparent_58%)]"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5B089]/40 bg-[#C5B089]/15 px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#E8D5B0]">
                <span>{pass.promoTag || 'ANDES PASS'}</span>
              </div>

              <div className="space-y-2.5 max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-[-0.035em] leading-[1.06]">
                  Every order,{' '}
                  <span className="font-serif-accent italic font-normal text-[#7CC4FF]">
                    treated like VIP.
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Everyday VIP perks on pay-per-order laundry. Pays for itself on your very first order.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    ₹{pass.price}
                  </span>
                  {Number(pass.originalPrice) > Number(pass.price) && (
                    <span className="text-base text-slate-400 line-through tabular-nums">
                      ₹{pass.originalPrice}
                    </span>
                  )}
                  <span className="text-sm font-medium text-slate-300">
                    / {pass.validityDays || 30} days
                  </span>
                </div>
                <span className="rounded-full bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Pays for itself in 1 order
                </span>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-1 text-xs sm:text-sm text-slate-100">
                {corePerks.map(({ Icon, label }) => (
                  <li key={label} className="flex items-center gap-2.5 font-medium">
                    <span className="w-6 h-6 rounded-lg bg-white/10 border border-white/10 text-[#7CC4FF] flex items-center justify-center shrink-0">
                      <Icon size={10} />
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  to="/pass"
                  className="w-full sm:w-auto justify-center inline-flex items-center gap-2 rounded-full bg-[#F7F5F0] hover:bg-white px-6 py-3 text-sm font-bold text-[#081B33] transition-colors shadow-sm"
                >
                  <span>Explore Andes Pass</span>
                  <FaArrowRight size={11} />
                </Link>
                <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                  <FaCheck size={10} className="text-[#C5B089]" /> Cancel anytime · instant activation
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/[0.06] backdrop-blur-sm border border-white/15 overflow-hidden">
                <div className="grid grid-cols-12 px-3.5 py-3 sm:px-5 sm:py-3.5 border-b border-white/10 bg-white/[0.04] text-[10px] sm:text-[10.5px] font-mono font-bold uppercase tracking-[0.14em] text-slate-400">
                  <span className="col-span-4">Perk</span>
                  <span className="col-span-4">Regular</span>
                  <span className="col-span-4 text-right text-[#E8D5B0]">Andes Pass</span>
                </div>
                <div className="divide-y divide-white/10">
                  {compareRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-12 items-center gap-2 px-3.5 py-3 sm:px-5 sm:py-4 text-[11.5px] sm:text-sm"
                    >
                      <span className="col-span-4 font-semibold text-white">{row.label}</span>
                      <span className="col-span-4 text-slate-400">{row.regular}</span>
                      <span className="col-span-4 text-right font-bold text-[#7CC4FF] tabular-nums">
                        {row.pass}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AndesPassSpotlight;
