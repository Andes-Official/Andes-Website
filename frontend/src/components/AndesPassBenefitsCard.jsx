import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { PIECE_KEYS, PIECE_LABELS } from '../services/subscriptionService';
import { getTierTheme } from '../utils/tierTheme';

const formatShortDate = (dateVal) => {
  if (!dateVal) return '';
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const COMPACT_PIECE_LABELS = {
  iron: 'Iron',
  ironing: 'Iron',
  dry_cleaning: 'Dry Clean',
  shoe_cleaning: 'Shoes',
  wash_fold: 'W&F',
  wash_iron: 'W&I',
};

const buildBalanceCells = (sub) => {
  if (!sub || sub.unlimited || sub.kind === 'perks') return [];
  const cells = [];

  if (sub.kind !== 'piece' && Number(sub.planKg) > 0) {
    const rem = Number(sub.remainingKg || 0);
    const total = Number(sub.planKg || 0);
    const remText = Number.isInteger(rem) ? String(rem) : rem.toFixed(1);
    cells.push({
      key: 'kg',
      value: `${remText}/${total}`,
      unit: 'kg',
      label: sub.kgService === 'wash_fold' ? 'W&F' : 'W&I',
    });
  }

  if (sub.kind !== 'kg' && sub.pieces) {
    for (const k of PIECE_KEYS) {
      const total = Number(sub.pieces[k] || 0);
      if (total <= 0) continue;
      const left = Number(sub.piecesLeft?.[k] ?? total);
      cells.push({
        key: k,
        value: `${left}/${total}`,
        unit: '',
        label: COMPACT_PIECE_LABELS[k] || PIECE_LABELS[k] || k,
      });
    }
  }

  if (typeof sub.pickupsLeft === 'number') {
    const tot = Number(sub.pickupsTotal || 0);
    cells.push({
      key: 'pickups',
      value: tot > 0 ? `${sub.pickupsLeft}/${tot}` : String(sub.pickupsLeft),
      unit: '',
      label: 'Pickups',
    });
  }

  return cells;
};

const buildPassExtraChipLabel = (pass) => {
  const hasSep = pass?.separateWash !== false;
  const hasPriority = pass?.prioritySlots !== false;
  const has120 = pass?.guarantee120Min !== false;
  if (hasSep && hasPriority) return 'Separate wash · Priority';
  if (hasSep && has120) return 'Separate wash · 120-min';
  if (hasPriority && has120) return 'Priority · 120-min';
  if (hasSep) return 'Separate wash';
  if (hasPriority) return 'Priority slots';
  if (has120) return '120-min guarantee';
  return '';
};

const buildPassFooterText = (pass, cashbackConfig) => {
  const parts = [];
  if (pass?.prioritySlots !== false) parts.push('Priority slots');
  if (pass?.guarantee120Min !== false) parts.push('120-min guarantee');
  if (cashbackConfig?.enabled && Number(cashbackConfig.percent) > 0) {
    parts.push(`${cashbackConfig.percent}% cashback`);
  }
  return parts.join(' · ');
};

export const ServicesMembershipCard = ({
  variant = 'sidebar',
  activeSubscription = null,
  activePass = null,
  cashbackConfig = null,
  effectiveCashbackMinOrder = 149,
  className = '',
}) => {
  const hasSub = Boolean(activeSubscription?.active);
  const isUnlimited = Boolean(hasSub && activeSubscription?.unlimited);
  const hasPass = Boolean(activePass?.active && !activePass?.inheritedFromEmployeeBenefit);

  if (!hasSub && !hasPass) return null;

  const steamRate = Number(activePass?.steamIroningRate ?? 10);
  const regSteamRate = Number(activePass?.regularSteamIroningRate ?? 15);
  const freeDel = Number(activePass?.freeDeliveryAbove ?? 149);
  const hasSteamPerk = Boolean(hasPass && activePass?.freeSteamIroningUpgrade !== false);
  const passExtraLabel = hasPass ? buildPassExtraChipLabel(activePass) : '';
  const passExpiryShort = hasPass ? formatShortDate(activePass?.expiryDate) : '';
  const subExpiryShort = hasSub && !isUnlimited ? formatShortDate(activeSubscription?.expiryDate) : '';
  const showCashback = Boolean(
    !isUnlimited && cashbackConfig?.enabled && Number(cashbackConfig.percent) > 0
  );

  // ── Scenario 1: Mobile compact single-strip summary ────────────────────
  if (variant === 'compact') {
    if (isUnlimited) {
      const theme = getTierTheme(activeSubscription);
      return (
        <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-2.5 ${theme.softSurface} ${className}`}>
          <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xs font-bold tracking-tight truncate">
                {activeSubscription.label || 'Employee Benefit'} · Unlimited
              </p>
              <p className={`text-[11px] truncate mt-0.5 ${theme.softMuted}`}>
                Every service, pickup &amp; fee billed ₹0
              </p>
            </div>
            <Link
              to="/dashboard/subscriptions"
              className={`text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${theme.softEyebrow} hover:underline`}
            >
              <span>Details</span>
              <FaArrowRight size={9} />
            </Link>
          </div>
        </div>
      );
    }

    if (hasSub) {
      const theme = getTierTheme(activeSubscription);
      const cells = buildBalanceCells(activeSubscription);
      const summaryBits = cells.map((c) => {
        const left = String(c.value).split('/')[0];
        if (c.key === 'kg') return `${left} kg`;
        if (c.key === 'dry_cleaning') return `${left} DC`;
        if (c.key === 'pickups') return `${left} pickup${left === '1' ? '' : 's'}`;
        return `${left} ${c.label.toLowerCase()}`;
      });
      if (hasSteamPerk) summaryBits.push(`₹${steamRate} steam`);
      if (hasPass && (freeDel <= 0 || freeDel < 300)) {
        summaryBits.push(freeDel <= 0 ? 'Free del' : `₹${freeDel}+ free del`);
      } else if (!hasPass && showCashback) {
        summaryBits.push(`${cashbackConfig.percent}% cashback`);
      }

      return (
        <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-2.5 ${theme.softSurface} ${className}`}>
          <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-display text-xs font-bold tracking-tight truncate">
                  {activeSubscription.label || `${theme.shortName} Subscription`}
                </span>
                {hasPass && (
                  <Link
                    to="/dashboard/pass"
                    className="inline-flex items-center gap-1 rounded-full bg-[#EAF4FF] border border-[#B7D6F7] text-[#0A4E9B] px-1.5 py-0.5 text-[9.5px] font-semibold leading-none shrink-0"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#0A6FD8]" />
                    <span>Pass</span>
                  </Link>
                )}
              </div>
              <p className={`text-[11px] truncate mt-0.5 ${theme.softMuted}`}>
                {summaryBits.length > 0 ? summaryBits.join(' · ') : 'Active benefits ready at checkout'}
              </p>
            </div>
            <Link
              to="/dashboard/subscriptions"
              className={`text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${theme.softEyebrow} hover:underline`}
            >
              <span>Details</span>
              <FaArrowRight size={9} />
            </Link>
          </div>
        </div>
      );
    }

    // Pass only (compact)
    const passBits = [];
    if (hasSteamPerk) passBits.push(`₹${steamRate}/pc steam`);
    passBits.push(freeDel <= 0 ? 'Free del' : `₹${freeDel}+ free del`);
    if (activePass.separateWash !== false) passBits.push('Separate wash');
    return (
      <div className={`relative overflow-hidden rounded-2xl border border-[#C5DCF6] bg-[#F4F9FF] text-[#081B33] pl-4 pr-3.5 py-2.5 ${className}`}>
        <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0A6FD8]" />
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="font-display text-xs font-bold tracking-tight truncate block">
              {activePass.label || 'Andes Pass'}
            </span>
            <p className="text-[11px] text-[#4A617A] truncate mt-0.5">
              {passBits.join(' · ')}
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

  // ── Scenario 2: Desktop sidebar — Employee Benefit (unlimited) ─────────
  if (isUnlimited) {
    const theme = getTierTheme(activeSubscription);
    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-3 ${theme.softSurface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${theme.badgeDot}`} />
            <p className="font-display text-[13.5px] font-bold tracking-tight truncate">
              {activeSubscription.label || 'Employee Benefit'}
            </p>
            <span className={`font-mono text-[9.5px] uppercase tracking-wider font-semibold shrink-0 ${theme.softEyebrow}`}>
              · Unlimited
            </span>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className={`text-[11px] font-semibold shrink-0 ${theme.softEyebrow} hover:underline`}
          >
            Details
          </Link>
        </div>
        <p className={`text-[11.5px] mt-1 ${theme.softMuted}`}>
          Every service, pickup &amp; fee billed ₹0
        </p>
      </div>
    );
  }

  // ── Scenario 3: Desktop sidebar — Subscription (alone or + Andes Pass) ─
  if (hasSub) {
    const theme = getTierTheme(activeSubscription);
    const title = activeSubscription.label || `${theme.shortName} Subscription`;
    const cells = buildBalanceCells(activeSubscription);
    const gridColsClass =
      cells.length <= 2
        ? 'grid-cols-2'
        : cells.length === 3
        ? 'grid-cols-3'
        : 'grid-cols-4';

    const showPassFreeDel = hasPass && (freeDel <= 0 || freeDel < 300);

    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-3 space-y-2.5 ${theme.softSurface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />

        {/* 1-line header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-display text-[13.5px] font-bold tracking-tight truncate">
              {title}
            </span>
            {hasPass && (
              <Link
                to="/dashboard/pass"
                title={passExpiryShort ? `Andes Pass · till ${passExpiryShort}` : 'Manage Andes Pass'}
                className="inline-flex items-center gap-1 rounded-full bg-[#EAF4FF] hover:bg-[#DCEEFF] border border-[#B7D6F7] text-[#0A4E9B] px-1.5 py-0.5 text-[9.5px] font-semibold leading-none shrink-0 transition-colors"
              >
                <span className="w-1 h-1 rounded-full bg-[#0A6FD8]" />
                <span>Pass</span>
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0 text-[11px]">
            {subExpiryShort && (
              <span className={`${theme.softMuted} tabular-nums`}>
                till {subExpiryShort}
              </span>
            )}
            <Link
              to="/dashboard/subscriptions"
              className={`font-semibold ${theme.softEyebrow} hover:underline`}
            >
              Details
            </Link>
          </div>
        </div>

        {/* 1-row balance grid */}
        {cells.length > 0 && (
          <div className={`grid ${gridColsClass} gap-1.5`}>
            {cells.map((cell) => (
              <div
                key={cell.key}
                className="rounded-xl bg-white/80 border border-black/[0.06] px-2 py-1.5 text-center min-w-0"
              >
                <p className={`font-display text-[12.5px] font-bold leading-tight tabular-nums truncate ${theme.softValue}`}>
                  {cell.value}
                  {cell.unit ? <span className="text-[10px] font-semibold ml-0.5">{cell.unit}</span> : null}
                </p>
                <p className={`text-[10px] leading-tight truncate mt-0.5 ${theme.softMuted}`}>
                  {cell.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Single deduplicated perk chip row */}
        {(hasSteamPerk || showPassFreeDel || passExtraLabel || showCashback) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {hasSteamPerk && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4FF] border border-[#B7D6F7] text-[#0A4E9B] px-2 py-0.5 text-[10px] font-semibold leading-tight tabular-nums">
                <span>Steam iron ₹{steamRate}/pc</span>
                {regSteamRate > steamRate && (
                  <span className="line-through text-[#6384A6] font-normal">₹{regSteamRate}</span>
                )}
              </span>
            )}
            {showPassFreeDel && (
              <span className="inline-flex items-center rounded-full bg-[#EAF4FF] border border-[#B7D6F7] text-[#0A4E9B] px-2 py-0.5 text-[10px] font-semibold leading-tight tabular-nums">
                {freeDel <= 0 ? 'Free delivery' : `Free delivery ₹${freeDel}+`}
              </span>
            )}
            {passExtraLabel && (
              <span className="inline-flex items-center rounded-full bg-[#EAF4FF] border border-[#B7D6F7] text-[#0A4E9B] px-2 py-0.5 text-[10px] font-semibold leading-tight">
                {passExtraLabel}
              </span>
            )}
            {showCashback && (
              <span className={`inline-flex items-center rounded-full bg-white/85 border ${theme.softRule} ${theme.softValue} px-2 py-0.5 text-[10px] font-semibold leading-tight tabular-nums`}>
                {cashbackConfig.percent}% cashback (₹{effectiveCashbackMinOrder}+)
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // ── Scenario 4: Desktop sidebar — Andes Pass only ──────────────────────
  const passStats = [];
  if (hasSteamPerk) {
    passStats.push({
      key: 'steam',
      value: `₹${steamRate}/pc`,
      strike: regSteamRate > steamRate ? `₹${regSteamRate}` : '',
      label: 'Steam Iron',
    });
  }
  passStats.push({
    key: 'delivery',
    value: freeDel <= 0 ? 'Always' : `₹${freeDel}+`,
    strike: '',
    label: 'Free Del.',
  });
  if (activePass.separateWash !== false) {
    passStats.push({
      key: 'separate',
      value: '100%',
      strike: '',
      label: 'Separate',
    });
  }
  const passGridCols =
    passStats.length <= 1 ? 'grid-cols-1' : passStats.length === 2 ? 'grid-cols-2' : 'grid-cols-3';
  const passFooter = buildPassFooterText(activePass, cashbackConfig);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#C5DCF6] bg-[#F4F9FF] text-[#081B33] pl-4 pr-3.5 py-3 space-y-2.5 ${className}`}>
      <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0A6FD8]" />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8] shrink-0" />
          <span className="font-display text-[13.5px] font-bold tracking-tight truncate">
            {activePass.label || 'Andes Pass'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[11px]">
          {passExpiryShort && (
            <span className="text-[#4A617A] tabular-nums">till {passExpiryShort}</span>
          )}
          <Link to="/dashboard/pass" className="font-semibold text-[#0A5EC2] hover:underline">
            Manage
          </Link>
        </div>
      </div>

      <div className={`grid ${passGridCols} gap-1.5`}>
        {passStats.map((stat) => (
          <div
            key={stat.key}
            className="rounded-xl bg-white/85 border border-[#D4E6FA] px-2 py-1.5 text-center min-w-0"
          >
            <p className="font-display text-[12.5px] font-bold leading-tight text-[#081B33] tabular-nums truncate">
              {stat.value}
              {stat.strike && (
                <span className="ml-1 text-[10px] font-normal text-[#6B84A0] line-through">
                  {stat.strike}
                </span>
              )}
            </p>
            <p className="text-[10px] leading-tight text-[#4A617A] truncate mt-0.5">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {passFooter && (
        <p className="text-[10.5px] text-[#3C5672] font-medium truncate">
          {passFooter}
        </p>
      )}
    </div>
  );
};

export default ServicesMembershipCard;
