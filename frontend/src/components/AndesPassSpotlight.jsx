import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaCheck } from 'react-icons/fa';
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
    `Free pickup & delivery above ₹${pass.freeDeliveryAbove ?? 149}`,
    '100% separate wash',
    `₹${pass.steamIroningRate ?? 10}/cloth steam ironing upgrade`,
    'Priority pickup & delivery slots',
    'Priority customer support',
    '120-min guaranteed issue resolution',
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
      regular: '6–10 PM fixed',
      pass: 'Priority',
    },
    {
      label: 'Resolution',
      regular: '48–72h',
      pass: '120 min',
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-[#F6F4EF] border-y border-[#E5E1D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E1D8] px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#0A6FD8]">
              <span>{pass.promoTag || 'ANDES PASS'}</span>
            </div>

            <div className="space-y-2.5 max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.06]">
                Every order,{' '}
                <span className="font-serif-accent italic font-normal text-[#0A6FD8]">
                  treated like VIP.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#526071] leading-relaxed">
                Everyday VIP perks on pay-per-order laundry. Pays for itself on your first order.
              </p>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tabular-nums">
                ₹{pass.price}
              </span>
              {Number(pass.originalPrice) > Number(pass.price) && (
                <span className="text-base text-[#64748B] line-through tabular-nums">
                  ₹{pass.originalPrice}
                </span>
              )}
              <span className="text-sm font-medium text-[#526071]">
                / {pass.validityDays || 30} days
              </span>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-1 text-xs sm:text-sm text-[#081B33]">
              {corePerks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 font-medium">
                  <FaCheck size={11} className="text-[#0A6FD8] shrink-0 mt-1" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              <Link
                to="/pass"
                className="inline-flex items-center gap-2 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] px-6 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span>Explore Andes Pass</span>
                <FaArrowRight size={11} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#FDFCFA] border border-[#E5E1D8] border-l-4 border-l-[#0A6FD8] overflow-hidden shadow-sm">
              <div className="grid grid-cols-12 px-5 py-3.5 border-b border-[#E5E1D8] bg-white text-[10.5px] font-mono font-bold uppercase tracking-[0.14em] text-[#64748B]">
                <span className="col-span-4">Perk</span>
                <span className="col-span-4">Regular</span>
                <span className="col-span-4 text-right text-[#0A6FD8]">Andes Pass</span>
              </div>
              <div className="divide-y divide-[#E5E1D8]">
                {compareRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 items-center gap-2 px-5 py-4 text-xs sm:text-sm"
                  >
                    <span className="col-span-4 font-semibold text-[#081B33]">{row.label}</span>
                    <span className="col-span-4 text-[#64748B]">{row.regular}</span>
                    <span className="col-span-4 text-right font-bold text-[#081B33] tabular-nums">
                      {row.pass}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AndesPassSpotlight;
