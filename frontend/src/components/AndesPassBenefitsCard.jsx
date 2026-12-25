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

const LEDGER_PIECE_LABELS = {
  iron: 'Ironing',
  ironing: 'Ironing',
  dry_cleaning: 'Dry Clean',
  shoe_cleaning: 'Shoes',
  wash_fold: 'Wash',
  wash_iron: 'Wash',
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
      left: remText,
      total: String(total),
      unit: 'kg',
      label: 'Wash',
    });
  }

  if (sub.kind !== 'kg' && sub.pieces) {
    for (const k of PIECE_KEYS) {
      const total = Number(sub.pieces[k] || 0);
      if (total <= 0) continue;
      const left = Number(sub.piecesLeft?.[k] ?? total);
      cells.push({
        key: k,
        left: String(left),
        total: String(total),
        unit: '',
        label: LEDGER_PIECE_LABELS[k] || PIECE_LABELS[k] || k,
      });
    }
  }

  if (typeof sub.pickupsLeft === 'number') {
    const tot = Number(sub.pickupsTotal || 0);
    cells.push({
      key: 'pickups',
      left: String(sub.pickupsLeft),
      total: tot > 0 ? String(tot) : '',
      unit: '',
      label: 'Pickups',
    });
  }

  return cells;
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
  const passExpiryShort = hasPass ? formatShortDate(activePass?.expiryDate) : '';
  const subExpiryShort = hasSub && !isUnlimited ? formatShortDate(activeSubscription?.expiryDate) : '';
  const showCashback = Boolean(
    !isUnlimited && cashbackConfig?.enabled && Number(cashbackConfig.percent) > 0
  );

  // ── Mobile compact single-strip summary ────────────────────────────────
  if (variant === 'compact') {
    if (isUnlimited) {
      const theme = getTierTheme(activeSubscription);
      return (
        <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-2.5 ${theme.softSurface} ${className}`}>
          <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className={`font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] ${theme.softEyebrow}`}>
                ATELIER · UNLIMITED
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
        if (c.key === 'kg') return `${c.left} kg`;
        if (c.key === 'dry_cleaning') return `${c.left} DC`;
        if (c.key === 'pickups') return `${c.left} pickup${c.left === '1' ? '' : 's'}`;
        if (c.key === 'iron' || c.key === 'ironing') return `${c.left} iron`;
        return `${c.left} ${c.label.toLowerCase()}`;
      });
      if (hasSteamPerk) summaryBits.push(`₹${steamRate} steam`);

      const eyebrowText = hasPass
        ? `${theme.shortName.toUpperCase()} · + ANDES PASS`
        : theme.code;

      return (
        <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-2.5 ${theme.softSurface} ${className}`}>
          <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className={`font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] truncate ${theme.softEyebrow}`}>
                {eyebrowText}
              </p>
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
    if (hasSteamPerk) passBits.push(`Steam iron ₹${steamRate}/pc`);
    passBits.push(freeDel <= 0 ? 'Free delivery' : `Free delivery ₹${freeDel}+`);
    if (activePass.separateWash !== false) passBits.push('Separate wash');
    return (
      <div className={`relative overflow-hidden rounded-2xl border border-[#C5DCF6] bg-[#F4F9FF] text-[#081B33] pl-4 pr-3.5 py-2.5 ${className}`}>
        <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0A6FD8]" />
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#0A5EC2]">
              ANDES PASS
            </p>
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

  // ── Desktop sidebar: Employee Benefit (unlimited) ──────────────────────
  if (isUnlimited) {
    const theme = getTierTheme(activeSubscription);
    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-5 pr-4 py-3.5 space-y-2.5 ${theme.softSurface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className={`font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] truncate ${theme.softEyebrow}`}>
              ATELIER · TEAM ALL-ACCESS
            </p>
            <Link
              to="/dashboard/subscriptions"
              className={`text-[11px] font-semibold shrink-0 ${theme.softEyebrow} hover:underline`}
            >
              Details
            </Link>
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-0.5">
            <p className="font-display text-[15px] font-bold tracking-tight truncate">
              {activeSubscription.label || 'Employee Benefit'}
            </p>
            <span className={`font-mono text-[10px] uppercase tracking-wider font-semibold shrink-0 ${theme.softEyebrow}`}>
              Unlimited
            </span>
          </div>
        </div>
        <div className={`flex items-center justify-between gap-2 border-t ${theme.softRule} pt-2.5`}>
          <p className={`text-[11.5px] truncate ${theme.softMuted}`}>
            Every service, pickup &amp; fee billed ₹0
          </p>
          <span className={`font-mono text-[10px] uppercase tracking-wider font-semibold shrink-0 ${theme.softEyebrow}`}>
            ACTIVE
          </span>
        </div>
      </div>
    );
  }

  // ── Desktop sidebar: Subscription (alone or + Andes Pass) ──────────────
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

    const footerItems = [];
    if (hasPass) {
      if (hasSteamPerk) footerItems.push(`Steam iron ₹${steamRate}`);
      if (freeDel <= 0 || freeDel < 300) {
        footerItems.push(freeDel <= 0 ? 'Free delivery' : `Free del. ₹${freeDel}+`);
      }
      if (showCashback) {
        footerItems.push(`${cashbackConfig.percent}% cashback`);
      } else if (activePass.separateWash !== false) {
        footerItems.push('Separate wash');
      }
    } else if (showCashback) {
      footerItems.push(`${cashbackConfig.percent}% wallet cashback on ₹${effectiveCashbackMinOrder}+`);
    } else {
      footerItems.push('Auto-applied at checkout');
    }
    const footerLine = footerItems.join(' · ');

    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-5 pr-4 py-3.5 space-y-3 ${theme.softSurface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />

        {/* Clean 2-line header */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em]">
              <span className={`shrink-0 ${theme.softEyebrow}`}>
                {hasPass ? theme.shortName : theme.code}
              </span>
              {hasPass && (
                <>
                  <span className="opacity-40">·</span>
                  <Link
                    to="/dashboard/pass"
                    title={passExpiryShort ? `Andes Pass · till ${passExpiryShort}` : 'Manage Andes Pass'}
                    className="text-[#0A5EC2] hover:underline truncate"
                  >
                    + ANDES PASS
                  </Link>
                </>
              )}
            </div>
            <Link
              to="/dashboard/subscriptions"
              className={`text-[11px] font-semibold shrink-0 ${theme.softEyebrow} hover:underline`}
            >
              Details
            </Link>
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-0.5">
            <p className="font-display text-[15px] font-bold tracking-tight truncate">
              {title}
            </p>
            {subExpiryShort && (
              <span className={`text-[11px] shrink-0 tabular-nums ${theme.softMuted}`}>
                Till {subExpiryShort}
              </span>
            )}
          </div>
        </div>

        {/* Hairline balance strip directly on surface */}
        {cells.length > 0 && (
          <div className={`grid ${gridColsClass} divide-x ${theme.softRule} border-y ${theme.softRule} py-2.5`}>
            {cells.map((cell) => (
              <div key={cell.key} className="px-2 first:pl-0 last:pr-0 text-center min-w-0">
                <p className="leading-none truncate">
                  <span className={`font-display text-[15px] font-bold tabular-nums ${theme.softValue}`}>
                    {cell.left}
                  </span>
                  {cell.total && (
                    <span className={`text-[11px] font-medium tabular-nums ${theme.softMuted}`}>
                      /{cell.total}
                      {cell.unit ? ` ${cell.unit}` : ''}
                    </span>
                  )}
                </p>
                <p className={`text-[11px] leading-tight truncate mt-0.5 ${theme.softMuted}`}>
                  {cell.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Single quiet footer line */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <p className={`truncate font-medium ${theme.softMuted}`} title={footerLine}>
            {footerLine}
          </p>
          {hasPass ? (
            <Link to="/dashboard/pass" className="text-[#0A5EC2] font-semibold shrink-0 hover:underline">
              Pass
            </Link>
          ) : (
            <span className={`font-mono text-[9.5px] uppercase tracking-wider font-semibold shrink-0 ${theme.softEyebrow}`}>
              {activeSubscription.usedUp ? 'Used up' : 'Active'}
            </span>
          )}
        </div>
      </div>
    );
  }

  // ── Desktop sidebar: Andes Pass only ───────────────────────────────────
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
    label: 'Free Delivery',
  });
  if (activePass.separateWash !== false) {
    passStats.push({
      key: 'separate',
      value: '100%',
      strike: '',
      label: 'Separate Wash',
    });
  }
  const passGridCols =
    passStats.length <= 1 ? 'grid-cols-1' : passStats.length === 2 ? 'grid-cols-2' : 'grid-cols-3';
  const passFooter = buildPassFooterText(activePass, cashbackConfig);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#C5DCF6] bg-[#F4F9FF] text-[#081B33] pl-5 pr-4 py-3.5 space-y-3 ${className}`}>
      <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0A6FD8]" />

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#0A5EC2]">
            ANDES PASS · VIP PERKS
          </p>
          <Link to="/dashboard/pass" className="text-[11px] font-semibold text-[#0A5EC2] shrink-0 hover:underline">
            Manage
          </Link>
        </div>
        <div className="flex items-baseline justify-between gap-2 mt-0.5">
          <p className="font-display text-[15px] font-bold tracking-tight truncate">
            {activePass.label || 'Andes Pass'}
          </p>
          {passExpiryShort && (
            <span className="text-[11px] text-[#4A617A] shrink-0 tabular-nums">
              Till {passExpiryShort}
            </span>
          )}
        </div>
      </div>

      <div className={`grid ${passGridCols} divide-x divide-[#D7E6F8] border-y border-[#D7E6F8] py-2.5`}>
        {passStats.map((stat) => (
          <div key={stat.key} className="px-2 first:pl-0 last:pr-0 text-center min-w-0">
            <p className="leading-none truncate">
              <span className="font-display text-[15px] font-bold text-[#081B33] tabular-nums">
                {stat.value}
              </span>
              {stat.strike && (
                <span className="ml-1 text-[10.5px] font-normal text-[#6B84A0] line-through tabular-nums">
                  {stat.strike}
                </span>
              )}
            </p>
            <p className="text-[11px] leading-tight text-[#4A617A] truncate mt-0.5">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px]">
        <p className="truncate font-medium text-[#4A617A]" title={passFooter || 'VIP perks active'}>
          {passFooter || 'VIP perks active'}
        </p>
        <span className="font-mono text-[9.5px] uppercase tracking-wider font-semibold text-[#0A5EC2] shrink-0">
          ACTIVE
        </span>
      </div>
    </div>
  );
};

export default ServicesMembershipCard;
