import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { PIECE_KEYS, PIECE_LABELS } from '../services/subscriptionService';
import { getTierTheme } from '../utils/tierTheme';

const EMPLOYEE_LEDGER = [
  ['Wash & Fold / Wash & Iron', 'Unlimited', 'Every kg covered'],
  ['Dry Cleaning & Ethnic Wear', 'Unlimited', 'Suits, sarees, lehengas'],
  ['Steam & Saree Ironing', 'Unlimited', 'Plain & delicate press'],
  ['Footwear, Bags & Household', 'Unlimited', 'Shoes, quilts, curtains'],
  ['Doorstep Pickups & Delivery', 'Unlimited', 'Any day, no minimum'],
  ['Express & Service Fees', 'Waived (₹0)', 'Regular & 4h Instant'],
];

export const TierBadge = ({ activeSub, className = '' }) => {
  if (!activeSub?.active) return null;
  const theme = getTierTheme(activeSub);
  const label = activeSub.unlimited
    ? activeSub.label || 'Employee Benefit'
    : activeSub.label || `${theme.shortName} Subscription`;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-tight ${theme.badge} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${theme.badgeDot}`} />
      <span>{label}</span>
      {activeSub.unlimited ? (
        <span className="opacity-75 font-mono text-[10px] uppercase tracking-wider">Unlimited</span>
      ) : activeSub.expiryDate ? (
        <span className="opacity-70 text-[10.5px]">
          · till{' '}
          {activeSub.expiryDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          })}
        </span>
      ) : null}
    </span>
  );
};

function buildPerksPassRows(activeSub) {
  const rows = [];
  if (Array.isArray(activeSub?.featuredBenefits)) {
    for (const b of activeSub.featuredBenefits) {
      if (b?.title) rows.push([b.title, 'Included', b.subtitle || 'Active on every order', null]);
    }
  }
  if (Array.isArray(activeSub?.vipPerks)) {
    for (const p of activeSub.vipPerks) {
      if (p?.title) rows.push([p.title, 'Included', p.subtitle || 'VIP perk', null]);
    }
  }
  if (rows.length > 0) return rows;
  if (activeSub?.freeDeliveryAbove !== null && activeSub?.freeDeliveryAbove !== undefined) {
    const t = Number(activeSub.freeDeliveryAbove);
    rows.push([
      t <= 0 ? 'Free Pickup & Delivery' : `Free Pickup & Delivery Above ₹${t}`,
      'Included',
      'Zero delivery fee on eligible orders',
      null,
    ]);
  }
  const customOrderPerks = Array.isArray(activeSub?.orderPerks)
    ? activeSub.orderPerks.filter((p) => p && p.enabled !== false && p.label)
    : [];
  if (customOrderPerks.length > 0) {
    for (const p of customOrderPerks) {
      rows.push([p.label, 'Included', 'Active on your orders', null]);
    }
  } else {
    if (activeSub?.separateWash) rows.push(['100% Separate Washing & Drying', 'Included', 'Dedicated hygiene wash', null]);
    if (activeSub?.freeSteamIroningUpgrade) rows.push(['FREE Steam Ironing Upgrade', 'Included', 'Upgraded finish at ₹0 extra', null]);
    if (activeSub?.prioritySlots) rows.push(['Priority Slots', 'Included', 'First access to pickup slots', null]);
    if (activeSub?.ecoFriendly) rows.push(['Eco-Friendly Only', 'Included', 'Skin-safe eco chemicals', null]);
    if (activeSub?.support24x7) rows.push(['24×7 Support', 'Included', 'Dedicated support access', null]);
    if (activeSub?.guarantee120Min) rows.push(['120-Min Guarantee', 'Included', 'Fast issue resolution', null]);
  }
  if (rows.length === 0) rows.push(['VIP Pass Benefits', 'Active', 'Applied automatically to your orders', null]);
  return rows;
}

function buildTierLedgerRows(activeSub) {
  if (activeSub?.unlimited) return EMPLOYEE_LEDGER;
  if (activeSub?.kind === 'perks') return buildPerksPassRows(activeSub);
  const rows = [];
  if (activeSub?.kind !== 'piece' && Number(activeSub?.planKg) > 0) {
    const washLabel = activeSub.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron';
    const rem = Number(activeSub.remainingKg || 0);
    const total = Number(activeSub.planKg || 0);
    rows.push([
      washLabel,
      `${Number.isInteger(rem) ? rem : rem.toFixed(1)} / ${total} kg`,
      'Remaining weight',
      total > 0 ? Math.max(0, Math.min(100, Math.round((rem / total) * 100))) : 0,
    ]);
  }
  if (activeSub?.kind !== 'kg' && activeSub?.pieces) {
    for (const k of PIECE_KEYS) {
      const total = Number(activeSub.pieces[k] || 0);
      if (total <= 0) continue;
      const left = Number(activeSub.piecesLeft?.[k] ?? total);
      rows.push([
        PIECE_LABELS[k] || k,
        `${left} / ${total} left`,
        'Included pieces',
        total > 0 ? Math.max(0, Math.min(100, Math.round((left / total) * 100))) : 0,
      ]);
    }
  }
  if (typeof activeSub?.pickupsLeft === 'number') {
    const tot = activeSub.pickupsTotal;
    rows.push([
      'Free Pickups',
      tot ? `${activeSub.pickupsLeft} / ${tot} left` : `${activeSub.pickupsLeft} left`,
      activeSub.extraPickupFee > 0 ? `₹${activeSub.extraPickupFee} per extra pickup` : 'Doorstep included',
      tot ? Math.max(0, Math.min(100, Math.round((activeSub.pickupsLeft / tot) * 100))) : null,
    ]);
  }
  if (Number(activeSub?.walletCashbackPercent) > 0) {
    rows.push([
      'Wallet Cashback',
      `${activeSub.walletCashbackPercent}% back`,
      `On paid orders ₹${activeSub.walletCashbackMinOrder || 149}+`,
      null,
    ]);
  }
  if (rows.length === 0) {
    rows.push(['Pass Benefits', 'Active', 'Auto-applied at checkout', null]);
  }
  return rows;
}

function buildCompactSummary(activeSub) {
  if (activeSub?.unlimited) {
    return 'Unlimited wash, dry cleaning, ironing, shoes & pickups · ₹0 on all orders';
  }
  if (activeSub?.kind === 'perks') {
    const bits = [];
    if (activeSub.freeDeliveryAbove !== null && activeSub.freeDeliveryAbove !== undefined) {
      const t = Number(activeSub.freeDeliveryAbove);
      bits.push(t <= 0 ? 'Free delivery' : `Free delivery ≥₹${t}`);
    }
    const customOrderPerks = Array.isArray(activeSub.orderPerks)
      ? activeSub.orderPerks.filter((p) => p && p.enabled !== false && p.label)
      : [];
    if (customOrderPerks.length > 0) {
      customOrderPerks.slice(0, 2).forEach((p) => bits.push(p.label));
    } else {
      if (activeSub.separateWash) bits.push('Separate wash');
      if (activeSub.freeSteamIroningUpgrade) bits.push('Free steam ironing');
      if (activeSub.prioritySlots) bits.push('Priority slots');
    }
    if (bits.length === 0 && Array.isArray(activeSub.featuredBenefits)) {
      activeSub.featuredBenefits.slice(0, 3).forEach((b) => { if (b?.title) bits.push(b.title); });
    }
    return bits.length > 0 ? bits.slice(0, 3).join(' · ') : 'VIP perks active on your orders';
  }
  const bits = [];
  if (activeSub?.kind !== 'piece' && Number(activeSub?.planKg) > 0) {
    bits.push(`${Number(activeSub.remainingKg || 0).toFixed(1)} kg left`);
  }
  for (const k of PIECE_KEYS) {
    const total = Number(activeSub?.pieces?.[k] || 0);
    if (total <= 0) continue;
    const left = Number(activeSub?.piecesLeft?.[k] ?? total);
    bits.push(`${left} ${PIECE_LABELS[k].toLowerCase()} left`);
  }
  if (typeof activeSub?.pickupsLeft === 'number') {
    bits.push(`${activeSub.pickupsLeft} pickup${activeSub.pickupsLeft === 1 ? '' : 's'} left`);
  }
  return bits.length > 0 ? bits.join(' · ') : 'Active pass ready at checkout';
}

const TierMembershipCard = ({
  variant = 'hero',
  activeSub,
  standardTurnaroundHours = 48,
  memberName = '',
  memberPhone = '',
  className = '',
}) => {
  if (!activeSub?.active) return null;

  const theme = getTierTheme(activeSub);
  const isEmployee = theme.key === 'employee';
  const title = activeSub.label || (isEmployee ? 'Employee Benefit' : `${theme.shortName} Subscription`);
  const summary = buildCompactSummary(activeSub);
  const ledgerRows = buildTierLedgerRows(activeSub);

  const startedLabel = activeSub.startDate
    ? activeSub.startDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';
  const expiryLabel =
    !isEmployee && activeSub.expiryDate
      ? activeSub.expiryDate.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '';

  // ── Variant: compact (mobile Services top strip) ─────────────────────────
  if (variant === 'compact') {
    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-4 pr-3.5 py-3 ${theme.softSurface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] ${theme.softEyebrow}`}>
                {theme.code}
              </span>
              <span className="font-display text-xs font-bold tracking-tight truncate">{title}</span>
            </div>
            <p className={`text-[11px] truncate mt-0.5 ${theme.softMuted}`}>{summary}</p>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className={`text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${theme.softEyebrow} hover:underline`}
          >
            <span>Pass</span>
            <FaArrowRight size={9} />
          </Link>
        </div>
      </div>
    );
  }

  // ── Variant: sidebar (desktop Services sticky card) ──────────────────────
  if (variant === 'sidebar') {
    const previewRows = isEmployee
      ? [
          ['Wash & Fold / Iron', 'Unlimited'],
          ['Dry Cleaning', 'Unlimited'],
          ['Ironing & Shoes', 'Unlimited'],
          ['Pickups & Fees', 'Waived'],
        ]
      : ledgerRows.slice(0, 4).map(([l, v]) => [l, v]);

    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-5 pr-4 py-4 space-y-3.5 ${theme.softSurface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[3px] ${theme.softAccentSpine}`} />

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] ${theme.softEyebrow}`}>
              {theme.code}
            </p>
            <p className="font-display text-[15px] font-bold tracking-tight truncate mt-0.5">{title}</p>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className={`text-[11px] font-semibold shrink-0 pt-0.5 ${theme.softEyebrow} hover:underline`}
          >
            Details
          </Link>
        </div>

        <div className={`divide-y ${theme.softRule} border-t border-b ${theme.softRule}`}>
          {previewRows.map(([label, val]) => (
            <div key={label} className="flex items-center justify-between gap-2 py-2 text-xs">
              <span className={`${theme.softMuted} truncate`}>{label}</span>
              <span className={`font-semibold tabular-nums shrink-0 ${theme.softValue}`}>{val}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className={theme.softMuted}>
            {isEmployee
              ? 'Every service billed ₹0'
              : expiryLabel
              ? `Valid till ${expiryLabel}`
              : 'Auto-applied at checkout'}
          </span>
          <span className={`font-mono text-[10px] uppercase tracking-wider font-semibold ${theme.softEyebrow}`}>
            {activeSub.usedUp ? 'Used up' : 'Active'}
          </span>
        </div>
      </div>
    );
  }

  // ── Variant: banner (Dashboard overview strip) ───────────────────────────
  if (variant === 'banner') {
    return (
      <div className={`relative overflow-hidden rounded-2xl border pl-5 pr-4 sm:pr-5 py-4 ${theme.surface} ${className}`}>
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-1 ${theme.accentSpine}`} />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${theme.eyebrow}`}>
                {theme.code}
              </span>
              <span className={`text-[10.5px] font-semibold border rounded-full px-2.5 py-0.5 ${theme.pill}`}>
                {isEmployee ? 'Unlimited' : activeSub.usedUp ? 'Used up' : 'Active'}
              </span>
              {!isEmployee && typeof activeSub.daysLeft === 'number' && (
                <span className={`text-[11px] font-medium ${theme.muted}`}>
                  {activeSub.daysLeft}d remaining
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight">{title}</h2>
              <span className={`font-serif-accent italic text-sm sm:text-base ${theme.serifAccent}`}>
                {theme.tagline}
              </span>
            </div>
            <p className={`text-xs leading-relaxed ${theme.muted}`}>{summary}</p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/dashboard/subscriptions"
              className={`inline-flex items-center justify-center px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${theme.ctaSecondary}`}
            >
              View subscription
            </Link>
            <Link
              to="/services"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${theme.ctaPrimary}`}
            >
              <span>{isEmployee ? 'Book ₹0 order' : 'Use plan in cart'}</span>
              <FaArrowRight size={10} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Variant: hero (Subscriptions page architectural membership pass) ─────
  const isPremium = theme.key === 'premium';
  const isStudent = theme.key === 'student';
  const isPlus = theme.key === 'plus';

  return (
    <section
      className={`relative overflow-hidden ${
        isEmployee ? 'rounded-[24px]' : 'rounded-2xl'
      } border ${theme.surface} ${
        isEmployee
          ? 'p-2 sm:p-2.5 shadow-[0_24px_60px_-24px_rgba(8,12,20,0.45)]'
          : isPremium
          ? 'p-5 sm:p-7 shadow-[0_12px_32px_-20px_rgba(8,27,51,0.34)]'
          : 'p-5 sm:p-7 shadow-soft'
      } ${className}`}
    >
      {/* Whisper-thin hairline rule for Premium */}
      {isPremium && (
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[1px] bg-[#C5B089]/40" />
      )}
      {/* Left architectural rank spine for Starter, Student & Plus */}
      {!isEmployee && !isPremium && (
        <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-1 ${theme.accentSpine}`} />
      )}
      {/* Editorial corner registration ticks for Employee Benefit only */}
      {isEmployee && (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 w-3 h-3 border-t border-l border-[#D6BE8A]/45" />
          <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 w-3 h-3 border-t border-r border-[#D6BE8A]/45" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 w-3 h-3 border-b border-l border-[#D6BE8A]/45" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 w-3 h-3 border-b border-r border-[#D6BE8A]/45" />
        </>
      )}

      {/* Inner double-frame hairline for Employee Benefit (physical letterpress keycard craft) */}
      <div
        className={
          isEmployee
            ? 'rounded-[20px] border border-[#D6BE8A]/25 px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9'
            : ''
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* Left Masthead & Member Credential (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className={`flex items-center justify-between gap-3 ${isStudent ? 'pb-2.5 border-b border-[#D6DFEE]' : ''}`}>
                <span className={`font-mono text-[10.5px] font-semibold uppercase tracking-[0.22em] ${theme.eyebrow}`}>
                  {theme.code}
                </span>
                <span className={`text-[11px] font-semibold border rounded-full px-2.5 py-0.5 whitespace-nowrap shrink-0 ${theme.pill}`}>
                  {isEmployee ? 'Active · Unlimited' : activeSub.usedUp ? 'Used up' : 'Active'}
                </span>
              </div>

              <div>
                <h2 className={`font-display font-bold tracking-[-0.03em] leading-[1.08] ${
                  isEmployee ? 'text-3xl sm:text-[34px]' : 'text-2xl sm:text-[28px]'
                }`}>
                  {title}
                </h2>
                <p className={`${
                  isEmployee
                    ? 'font-serif-accent italic text-xl sm:text-2xl mt-1'
                    : 'font-serif-accent italic text-base sm:text-lg mt-0.5'
                } ${theme.serifAccent}`}>
                  {theme.tagline}
                </p>
              </div>

              {/* Rank-specific signature perk callout for Plus & Premium */}
              {(isPremium || isPlus) && (
                <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 py-2 border-y ${theme.innerRule} text-[11.5px] font-medium ${
                  isPremium ? 'text-[#DCE4EE]' : theme.muted
                }`}>
                  {isPremium ? (
                    <>
                      {Number(activeSub?.discountPercent) > 0 && (
                        <>
                          <span>{activeSub.discountPercent}% off paid orders</span>
                          <span className="opacity-40">·</span>
                        </>
                      )}
                      <span>{Number(activeSub?.walletCashbackPercent || 20)}% wallet cashback</span>
                      <span className="opacity-40">·</span>
                      <span>Any-day pickups</span>
                      <span className="opacity-40">·</span>
                      <span>{Number(activeSub?.turnaroundHours || standardTurnaroundHours || 48)}h turnaround</span>
                    </>
                  ) : (
                    <>
                      <span>5% wallet cashback</span>
                      <span className="opacity-40">·</span>
                      <span>Any-day pickups</span>
                      <span className="opacity-40">·</span>
                      <span>{Number(activeSub?.turnaroundHours || standardTurnaroundHours || 48)}h turnaround</span>
                    </>
                  )}
                </div>
              )}

              <p className={`text-xs sm:text-[13px] leading-relaxed ${theme.muted}`}>
                {isEmployee
                  ? 'Every service across laundry, dry cleaning, steam ironing, footwear, and household care bills at ₹0 automatically on web and mobile.'
                  : activeSub.carriedOver
                  ? `Includes carried-over balance: ${activeSub.carriedOver}. Auto-applies on eligible orders.`
                  : 'Your allowances apply automatically at checkout across web and the Andes mobile app.'}
              </p>
            </div>

            {/* Credential Metadata Strip */}
            <div className={`grid grid-cols-2 gap-x-5 gap-y-3 pt-4 border-t ${theme.innerRule} text-xs`}>
              {memberName && (
                <div>
                  <p className={`font-mono text-[9.5px] uppercase tracking-[0.16em] ${theme.muted}`}>
                    Member
                  </p>
                  <p className={`font-semibold mt-0.5 truncate ${theme.valueColor}`}>{memberName}</p>
                </div>
              )}
              {memberPhone && (
                <div>
                  <p className={`font-mono text-[9.5px] uppercase tracking-[0.16em] ${theme.muted}`}>
                    Account
                  </p>
                  <p className={`font-mono font-medium mt-0.5 truncate ${theme.valueColor}`}>{memberPhone}</p>
                </div>
              )}
              <div>
                <p className={`font-mono text-[9.5px] uppercase tracking-[0.16em] ${theme.muted}`}>
                  {isEmployee ? 'Validity' : 'Valid until'}
                </p>
                <p className={`font-semibold mt-0.5 ${theme.valueColor}`}>
                  {isEmployee
                    ? startedLabel
                      ? `Ongoing · Since ${startedLabel}`
                      : 'Ongoing'
                    : expiryLabel || 'Active'}
                </p>
              </div>
              {!isEmployee && typeof activeSub.daysLeft === 'number' && (
                <div>
                  <p className={`font-mono text-[9.5px] uppercase tracking-[0.16em] ${theme.muted}`}>
                    Remaining
                  </p>
                  <p className={`font-semibold mt-0.5 tabular-nums ${theme.valueColor}`}>
                    {activeSub.daysLeft} day{activeSub.daysLeft === 1 ? '' : 's'}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to="/services"
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${theme.ctaPrimary}`}
              >
                <span>{isEmployee ? 'Place ₹0 order' : 'Use plan in cart'}</span>
                <FaArrowRight size={11} />
              </Link>
              <Link
                to="/dashboard/orders"
                className={`inline-flex items-center justify-center px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${theme.ctaSecondary}`}
              >
                Order history
              </Link>
            </div>
          </div>

          {/* Right Typographic Specification Ledger (7 cols) */}
          <div className={`lg:col-span-7 lg:border-l lg:pl-9 ${theme.innerRule}`}>
            <div className="flex items-center justify-between pb-3 border-b border-current/10">
              <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.eyebrow}`}>
                {isEmployee ? 'Included Benefits' : 'Current Balance'}
              </span>
              <span className={`font-mono text-[10px] uppercase tracking-[0.16em] ${theme.muted}`}>
                {isEmployee ? 'No caps · ₹0 payable' : 'Synced live'}
              </span>
            </div>

            <div className={`divide-y ${theme.innerRule}`}>
              {ledgerRows.map(([label, value, sub, pct]) => (
                <div key={label} className="py-3.5 space-y-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className={`font-display text-sm font-semibold ${theme.valueColor}`}>
                        {label}
                      </p>
                      {sub && <p className={`text-[11.5px] mt-0.5 ${theme.muted}`}>{sub}</p>}
                    </div>
                    <span
                      className={`shrink-0 font-display text-sm sm:text-[15px] font-bold tabular-nums ${
                        isEmployee ? theme.eyebrow : theme.valueColor
                      }`}
                    >
                      {value}
                    </span>
                  </div>
                  {typeof pct === 'number' && (
                    <div className={`w-full h-1 rounded-full overflow-hidden ${theme.meterTrack}`}>
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${theme.meterFill}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TierMembershipCard;
