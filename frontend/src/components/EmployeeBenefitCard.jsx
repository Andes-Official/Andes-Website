import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowRight,
  FaBolt,
  FaCheckCircle,
  FaCrown,
  FaShieldAlt,
  FaTruck,
  FaTshirt,
} from 'react-icons/fa';

const PRIVILEGE_TILES = [
  {
    key: 'wash',
    title: 'Wash & Fold / Wash & Iron',
    value: 'Unlimited',
    detail: 'Every kg covered at ₹0',
    icon: FaTshirt,
  },
  {
    key: 'dry_clean',
    title: 'Dry Cleaning',
    value: 'Unlimited',
    detail: 'Suits, sarees, lehengas & couture',
    icon: FaCrown,
  },
  {
    key: 'iron',
    title: 'Steam Ironing',
    value: 'Unlimited',
    detail: 'Plain & saree press included',
    icon: FaCheckCircle,
  },
  {
    key: 'shoes',
    title: 'Shoes, Bags & Household',
    value: 'Unlimited',
    detail: 'Sneakers, quilts, curtains & bags',
    icon: FaShieldAlt,
  },
  {
    key: 'pickups',
    title: 'Doorstep Pickups & Delivery',
    value: 'Unlimited',
    detail: 'Any day, any slot, ₹0 minimum',
    icon: FaTruck,
  },
  {
    key: 'fees',
    title: 'Express & Convenience Fees',
    value: '₹0 Waived',
    detail: 'Regular & 4-hour Instant covered',
    icon: FaBolt,
  },
];

export const EmployeeBenefitBadge = ({ label = 'Employee Benefit', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#071426] via-[#0D233D] to-[#081A2E] text-[#F4D993] border border-[#E8C97E]/40 px-3 py-1 text-xs font-semibold shadow-sm ${className}`}
  >
    <FaCrown size={10} className="text-[#E8C97E] shrink-0" />
    <span>{label}</span>
    <span className="text-[#E8C97E]/60">·</span>
    <span className="text-white/95 font-bold">∞ Unlimited</span>
  </span>
);

const EmployeeBenefitCard = ({
  variant = 'hero',
  activeSub,
  memberName = '',
  memberPhone = '',
  className = '',
}) => {
  const title = activeSub?.label || 'Employee Benefit';
  const startedLabel = activeSub?.startDate
    ? activeSub.startDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  if (variant === 'compact') {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#060F1D] via-[#0B1E36] to-[#0D293A] border border-[#E8C97E]/30 px-4 py-3 text-white shadow-[0_10px_28px_rgba(6,15,29,0.22)] ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3DC9B]/70 to-transparent"
        />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F3DC9B]/25 to-[#C59B43]/15 border border-[#E8C97E]/40 text-[#F3DC9B] flex items-center justify-center shrink-0">
              <FaCrown size={12} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="font-display text-xs font-bold text-white tracking-tight truncate">
                  {title}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8C97E]/15 border border-[#E8C97E]/35 px-2 py-0.5 text-[10px] font-bold text-[#F4D993]">
                  ∞ Unlimited · ₹0
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate mt-0.5">
                All services, pickups &amp; fees complimentary
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className="text-[11px] font-semibold text-[#F4D993] hover:text-white inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>Pass</span>
            <FaArrowRight size={9} />
          </Link>
        </div>
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#060F1D] via-[#0B1E35] to-[#0D2A3C] border border-[#E8C97E]/35 p-4 text-white shadow-[0_16px_38px_rgba(6,15,29,0.24)] space-y-3.5 ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3DC9B]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#E8C97E]/15 blur-2xl"
        />

        <div className="relative flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F3DC9B]/25 to-[#C59B43]/15 border border-[#E8C97E]/40 text-[#F3DC9B] flex items-center justify-center shrink-0">
              <FaCrown size={14} />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#E8C97E]">
                Andes Team Privilege
              </p>
              <p className="font-display text-sm font-bold text-white leading-tight truncate mt-0.5">
                {title}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className="text-[11px] font-semibold text-[#F4D993] hover:text-white transition-colors shrink-0 pt-0.5"
          >
            Pass
          </Link>
        </div>

        <div className="relative grid grid-cols-2 gap-1.5">
          {[
            ['Wash & Iron / Fold', 'Unlimited'],
            ['Dry Cleaning', 'Unlimited'],
            ['Ironing & Shoes', 'Unlimited'],
            ['Pickups & Fees', '₹0 Waived'],
          ].map(([label, val]) => (
            <div
              key={label}
              className="rounded-xl bg-white/[0.06] border border-white/10 px-2.5 py-2"
            >
              <p className="text-[10px] text-slate-300/90 leading-tight truncate">{label}</p>
              <p className="font-display text-xs font-bold text-[#F4D993] mt-0.5">{val}</p>
            </div>
          ))}
        </div>

        <div className="relative flex items-center justify-between pt-2 border-t border-white/10 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Every item billed ₹0</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8C97E]/85">
            All-Access
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#060F1D] via-[#0B1E36] to-[#0E2B3E] border border-[#E8C97E]/35 p-5 sm:p-6 text-white shadow-[0_18px_45px_rgba(6,15,29,0.22)] ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3DC9B]/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-10 w-52 h-52 rounded-full bg-[#E8C97E]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-10 w-44 h-44 rounded-full bg-emerald-400/10 blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F3DC9B]/25 to-[#C59B43]/15 border border-[#E8C97E]/45 text-[#F4D993] flex items-center justify-center shrink-0 shadow-inner">
              <FaCrown size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8C97E]">
                  Andes Team Privilege
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active · Unlimited
                </span>
              </div>
              <div className="flex items-baseline gap-2.5 flex-wrap mt-1">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                  {title}
                </h2>
                <span className="font-serif-accent italic text-base sm:text-lg text-[#F4D993]">
                  Complimentary all-access
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Unlimited wash, dry cleaning, ironing, shoes &amp; pickups · ₹0 payable on every order
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/dashboard/subscriptions"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
            >
              <span>View pass</span>
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F3DC9B] to-[#D9B35F] hover:from-[#F8E6B3] hover:to-[#E2BE6B] text-[#081628] text-xs font-bold shadow-[0_6px_20px_rgba(232,201,126,0.28)] transition-all"
            >
              <span>Place ₹0 order</span>
              <FaArrowRight size={10} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Default: variant === 'hero' (Subscriptions page centerpiece)
  return (
    <section
      className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#050C18] via-[#0A1C33] to-[#0D293B] border border-[#E8C97E]/35 p-6 sm:p-8 lg:p-10 text-white shadow-[0_28px_70px_rgba(5,12,24,0.34)] ${className}`}
    >
      {/* Top brushed-gold specular rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#F5E0A3]/85 to-transparent"
      />
      {/* Ambient radial light washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[#E8C97E]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-16 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl"
      />
      {/* Subtle architectural line pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #F5E0A3 1px, transparent 1px), linear-gradient(to bottom, #F5E0A3 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative space-y-7">
        {/* Top Crest & Live Status */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#F5E0A3]/25 via-[#D8B25D]/15 to-transparent border border-[#E8C97E]/45 text-[#F5E0A3] flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <FaCrown className="text-xl sm:text-2xl" />
            </div>
            <div>
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#E8C97E]">
                Andes Team Privilege · All-Access
              </p>
              <div className="flex items-baseline gap-3 flex-wrap mt-1">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {title}
                </h2>
                <span className="font-serif-accent italic text-xl sm:text-2xl text-[#F5E0A3]">
                  Unlimited, always.
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-300/35 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active · Complimentary</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8C97E]/15 border border-[#E8C97E]/35 px-3.5 py-1.5 font-mono text-xs font-bold text-[#F5E0A3]">
              ₹0 ON ALL ITEMS
            </span>
          </div>
        </div>

        {/* Summary Copy */}
        <p className="max-w-2xl text-sm text-slate-300 leading-relaxed">
          Your personal Andes account is unlocked for unlimited laundry, dry cleaning, steam ironing, footwear, and household care. Every item, pickup, delivery, and express fee automatically bills at <strong className="text-white font-semibold">₹0</strong> across web and mobile.
        </p>

        {/* 6-Tile Unlimited Privilege Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PRIVILEGE_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.key}
                className="group rounded-2xl bg-white/[0.055] hover:bg-white/[0.085] border border-white/10 hover:border-[#E8C97E]/35 p-4 transition-all duration-200 backdrop-blur-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E8C97E]/12 border border-[#E8C97E]/30 text-[#F4D993] flex items-center justify-center shrink-0">
                    <Icon size={14} />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8C97E]/15 border border-[#E8C97E]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#F5E0A3]">
                    {tile.value === 'Unlimited' ? '∞ Unlimited' : tile.value}
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-white mt-3 leading-snug">
                  {tile.title}
                </p>
                <p className="text-xs text-slate-300/85 mt-0.5 leading-relaxed">
                  {tile.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Member Credential Footer */}
        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            {memberName && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  Member
                </p>
                <p className="font-semibold text-white mt-0.5">{memberName}</p>
              </div>
            )}
            {memberPhone && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  Registered Phone
                </p>
                <p className="font-mono font-semibold text-slate-200 mt-0.5">{memberPhone}</p>
              </div>
            )}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                Validity
              </p>
              <p className="font-semibold text-[#F4D993] mt-0.5">
                Ongoing{startedLabel ? ` · Since ${startedLabel}` : ' · Active until revoked'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#F5E0A3] via-[#E8C97E] to-[#D4AE57] hover:from-[#FAF0C8] hover:to-[#E2BE6B] text-[#071426] font-display text-xs sm:text-sm font-extrabold shadow-[0_10px_28px_rgba(232,201,126,0.3)] transition-all active:scale-[0.99]"
            >
              <span>Place ₹0 Order</span>
              <FaArrowRight size={11} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EmployeeBenefitCard;
