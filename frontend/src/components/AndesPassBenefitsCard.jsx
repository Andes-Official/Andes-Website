import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';

const AndesPassBenefitsCard = ({
  variant = 'sidebar',
  activePass,
  className = '',
}) => {
  if (!activePass?.active || activePass.inheritedFromEmployeeBenefit) return null;

  const title = activePass.label || 'Andes Pass';
  const steamRate = Number(activePass.steamIroningRate ?? 10);
  const regSteamRate = Number(activePass.regularSteamIroningRate ?? 15);
  const freeDel = Number(activePass.freeDeliveryAbove ?? 149);
  const hasSteamPerk = activePass.freeSteamIroningUpgrade !== false;

  const expiryLabel = activePass.expiryDate
    ? activePass.expiryDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  if (variant === 'compact') {
    const bits = [];
    if (hasSteamPerk) bits.push(`Steam iron ₹${steamRate}/pc`);
    bits.push(freeDel <= 0 ? 'Free delivery' : `Free delivery ≥₹${freeDel}`);
    if (activePass.separateWash !== false) bits.push('Separate wash');
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border border-[#C5DCF6] bg-[#F4F9FF] text-[#081B33] pl-4 pr-3.5 py-3 ${className}`}
      >
        <span
          aria-hidden="true"
          className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0A6FD8]"
        />
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#0A5EC2]">
                ANDES PASS
              </span>
              <span className="font-display text-xs font-bold tracking-tight truncate">
                {title}
              </span>
            </div>
            <p className="text-[11px] text-[#4A617A] truncate mt-0.5">
              {bits.join(' · ')}
            </p>
          </div>
          <Link
            to="/dashboard/pass"
            className="text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 text-[#0A5EC2] hover:underline"
          >
            <span>Manage</span>
            <FaArrowRight size={9} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#C5DCF6] bg-[#F4F9FF] text-[#081B33] pl-5 pr-4 py-4 space-y-3 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0A6FD8]"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#0A5EC2]">
            ANDES PASS · VIP PERKS
          </p>
          <p className="font-display text-[15px] font-bold tracking-tight truncate mt-0.5">
            {title}
          </p>
        </div>
        <Link
          to="/dashboard/pass"
          className="text-[11px] font-semibold shrink-0 pt-0.5 text-[#0A5EC2] hover:underline"
        >
          Manage
        </Link>
      </div>

      <div className="divide-y divide-[#D7E6F8] border-y border-[#D7E6F8]">
        {hasSteamPerk && (
          <div className="flex items-center justify-between gap-2 py-2 text-xs">
            <div className="min-w-0">
              <p className="text-[#3C5672] truncate">Steam Ironing</p>
              <p className="text-[10px] text-[#5D7692] truncate">
                Auto-upgraded on paid iron
              </p>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <span className="font-semibold text-[#081B33]">₹{steamRate}/cloth</span>
              {regSteamRate > steamRate && (
                <span className="ml-1.5 text-[10.5px] text-[#6B84A0] line-through">
                  ₹{regSteamRate}
                </span>
              )}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 py-2 text-xs">
          <span className="text-[#3C5672] truncate">Free Pickup &amp; Drop</span>
          <span className="font-semibold tabular-nums shrink-0 text-[#081B33]">
            {freeDel <= 0 ? 'Always free' : `Orders ₹${freeDel}+`}
          </span>
        </div>
        {activePass.separateWash !== false && (
          <div className="flex items-center justify-between gap-2 py-2 text-xs">
            <span className="text-[#3C5672] truncate">Wash &amp; Care</span>
            <span className="font-semibold shrink-0 text-[#081B33]">100% separate</span>
          </div>
        )}
        {(activePass.prioritySlots !== false || activePass.guarantee120Min !== false) && (
          <div className="flex items-center justify-between gap-2 py-2 text-xs">
            <span className="text-[#3C5672] truncate">Slots &amp; Resolution</span>
            <span className="font-semibold shrink-0 text-[#081B33]">
              {activePass.prioritySlots !== false && activePass.guarantee120Min !== false
                ? 'Priority · 120-min'
                : activePass.prioritySlots !== false
                ? 'Priority slots'
                : '120-min guarantee'}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#4A617A]">
          {expiryLabel ? `Valid till ${expiryLabel}` : '30-day VIP perks'}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#0A5EC2]">
          ACTIVE
        </span>
      </div>
    </div>
  );
};

export default AndesPassBenefitsCard;
