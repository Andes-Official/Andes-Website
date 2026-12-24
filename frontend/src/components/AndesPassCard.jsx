import React from 'react';
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaCheckCircle,
  FaClock,
  FaCrown,
  FaGift,
  FaHeadset,
  FaLeaf,
  FaShieldAlt,
  FaStar,
  FaTruck,
} from 'react-icons/fa';
import AndesLogo from './AndesLogo';

const ICON_MAP = {
  truck: { Icon: FaTruck, box: 'bg-[#E6F2FF] text-[#0A6FD8]' },
  shield: { Icon: FaShieldAlt, box: 'bg-[#E7F8EE] text-[#15803D]' },
  sparkles: { Icon: FaStar, box: 'bg-[#FFF5D6] text-[#B45309]' },
  bolt: { Icon: FaBolt, box: 'bg-[#EAF3FF] text-[#0A6FD8]' },
  leaf: { Icon: FaLeaf, box: 'bg-[#E8F8EE] text-[#15803D]' },
  headset: { Icon: FaHeadset, box: 'bg-[#EEF2FF] text-[#3730A3]' },
  clock: { Icon: FaClock, box: 'bg-[#FEF3C7] text-[#B45309]' },
  check: { Icon: FaCheckCircle, box: 'bg-[#EEF5FC] text-[#084A94]' },
  gift: { Icon: FaGift, box: 'bg-[#FFF5D6] text-[#B45309]' },
  crown: { Icon: FaCrown, box: 'bg-[#FFF5D6] text-[#92400E]' },
};

function renderIconTile(iconName, small = false) {
  const entry = ICON_MAP[String(iconName || '').toLowerCase()] || ICON_MAP.check;
  const { Icon, box } = entry;
  return (
    <div
      className={`${
        small ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl'
      } ${box} flex items-center justify-center shrink-0`}
    >
      <Icon size={small ? 13 : 16} />
    </div>
  );
}

function buildFallbackFeatured(plan) {
  const list = [];
  if (plan.freeDeliveryAbove !== null && plan.freeDeliveryAbove !== undefined && plan.freeDeliveryAbove !== '') {
    const t = Number(plan.freeDeliveryAbove);
    list.push({
      icon: 'truck',
      title: t <= 0 ? 'FREE Pickup & Delivery on every order' : `FREE Pickup & Delivery Above ₹${t}`,
      subtitle: 'Zero delivery fees on eligible orders from order #1.',
    });
  }
  if (plan.separateWash) {
    list.push({
      icon: 'shield',
      title: '100% Separate Washing & Drying',
      subtitle: "Your clothes never mix with anyone else's.",
    });
  }
  if (plan.freeSteamIroningUpgrade) {
    list.push({
      icon: 'sparkles',
      title: 'FREE Steam Ironing Upgrade',
      subtitle: 'Crisp steam finish on your clothes at ₹0 extra.',
    });
  }
  return list;
}

function buildFallbackVip(plan) {
  const list = [];
  if (plan.prioritySlots) {
    list.push({ icon: 'bolt', title: 'Priority Slots', subtitle: 'First access to fastest pickup & delivery.' });
  }
  if (plan.ecoFriendly) {
    list.push({ icon: 'leaf', title: 'Eco-Friendly Only', subtitle: 'Gentle, skin-safe eco care on every load.' });
  }
  if (plan.support24x7) {
    list.push({ icon: 'headset', title: '24×7 Support', subtitle: 'Dedicated team ready whenever you need help.' });
  }
  if (plan.guarantee120Min) {
    list.push({ icon: 'clock', title: '120-Min Guarantee', subtitle: 'Issues resolved in 120 minutes flat.' });
  }
  return list;
}

function contrastText(hex) {
  const clean = String(hex || '#F5C542').trim().replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return '#082449';
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? '#082449' : '#FFFFFF';
}

const VALID_HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const safeHex = (v, fallback) => (VALID_HEX.test(String(v || '').trim()) ? String(v).trim() : fallback);

const AndesPassCard = ({
  plan,
  isSelected = false,
  isCurrentActive = false,
  disabled = false,
  onSelect,
}) => {
  if (!plan) return null;

  const featured =
    Array.isArray(plan.featuredBenefits) && plan.featuredBenefits.length > 0
      ? plan.featuredBenefits
      : buildFallbackFeatured(plan);
  const vipPerks =
    Array.isArray(plan.vipPerks) && plan.vipPerks.length > 0
      ? plan.vipPerks
      : buildFallbackVip(plan);

  const original = Number(plan.originalPrice || 0);
  const price = Number(plan.price || 0);
  const savePct = original > price && original > 0 ? Math.round(((original - price) / original) * 100) : 0;
  const validityDays = Number(plan.validityDays || 30);

  const heroStart = safeHex(plan.heroBgStart, '#0A3A82');
  const heroEnd = safeHex(plan.heroBgEnd, '#061D42');
  const accent = safeHex(plan.accentColor, '#F5C542');
  const accentInk = contrastText(accent);

  const eyebrow = plan.eyebrowText !== undefined ? plan.eyebrowText : 'Introducing';
  const passPill = plan.passPillText !== undefined ? plan.passPillText : 'pass';
  const featuredBadge =
    plan.featuredSectionTitle !== undefined ? plan.featuredSectionTitle : 'Exclusive Benefits';
  const vipHeading =
    plan.vipSectionTitle !== undefined
      ? plan.vipSectionTitle
      : `Plus ${vipPerks.length} more VIP perk${vipPerks.length === 1 ? '' : 's'}`;
  const vipRight =
    plan.vipRightLabel !== undefined ? plan.vipRightLabel : `All included in ₹${price}`;
  const trustItems = Array.isArray(plan.trustBadges)
    ? plan.trustBadges.filter(Boolean)
    : ['Instant Activation', ...(plan.savingsText ? [plan.savingsText] : [])];
  const trustTag = plan.trustRightTag !== undefined ? plan.trustRightTag : plan.offerLabel || '';

  return (
    <div
      className={`overflow-hidden rounded-[28px] border bg-[#F4F8FD] shadow-[0_18px_48px_-24px_rgba(8,43,94,0.42)] transition-all ${
        isCurrentActive || isSelected ? 'border-[#0A6FD8] ring-2 ring-[#0A6FD8]/30' : 'border-[#CFE0F5]'
      }`}
    >
      {/* Dynamic Header */}
      <div
        className="relative px-5 sm:px-8 pt-6 pb-8 text-white"
        style={{ background: `linear-gradient(135deg, ${heroStart} 0%, ${heroEnd} 100%)` }}
      >
        {(eyebrow || plan.promoTag) && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            {eyebrow ? (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-white/75">
                {eyebrow}
              </span>
            ) : <span />}
            {plan.promoTag && (
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider shadow-xs"
                style={{ backgroundColor: accent, color: accentInk }}
              >
                {plan.promoTag}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <AndesLogo withWhiteBg className="w-10 h-10 rounded-xl p-1 shadow-sm" alt="Andes" />
          <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {plan.label || 'Andes Pass'}
          </span>
          {passPill && (
            <span
              className="inline-flex items-center px-3 py-1 rounded-xl font-display font-extrabold text-lg sm:text-xl leading-none shadow-sm"
              style={{ backgroundColor: accent, color: accentInk }}
            >
              {passPill}
            </span>
          )}
        </div>

        {plan.subtitle && (
          <p className="text-center text-xs sm:text-sm text-sky-100/85 mt-2.5 max-w-lg mx-auto">
            {plan.subtitle}
          </p>
        )}

        <div className="mt-5 flex justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-[11.5px] font-semibold backdrop-blur-xs">
            {plan.validityStripText ? (
              <span>{plan.validityStripText}</span>
            ) : (
              <>
                <span>Validity: {validityDays} Days</span>
                {savePct > 0 && (
                  <>
                    <span className="opacity-40">|</span>
                    <span>
                      {savePct}% OFF on <span className="line-through opacity-75">₹{original}</span>
                    </span>
                  </>
                )}
                <span className="opacity-40">|</span>
                <span className="font-bold" style={{ color: accent }}>Get at ₹{price}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 sm:px-7 -mt-4 pb-6 space-y-5">
        {/* Featured Exclusive Benefits Card */}
        {(featured.length > 0 || featuredBadge || plan.calloutText) && (
          <div className="rounded-2xl bg-white border border-[#DCE7F4] shadow-soft p-4 sm:p-5 space-y-3.5">
            {(featuredBadge || plan.calloutText) && (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                {featuredBadge ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E8F3FF] text-[#0A5EC2] text-[10px] font-extrabold uppercase tracking-wider">
                    {featuredBadge}
                  </span>
                ) : <span />}
                {plan.calloutText && (
                  <span className="text-xs font-bold text-[#15803D]">{plan.calloutText}</span>
                )}
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {featured.map((b, idx) => (
                <div key={`feat-${idx}`} className="flex items-start gap-3.5 py-3 first:pt-1 last:pb-0">
                  {renderIconTile(b.icon)}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm sm:text-[15px] font-bold text-[#081B33] leading-snug">
                      {b.title}
                    </p>
                    {b.subtitle && (
                      <p className="text-xs text-[#526071] mt-0.5 leading-relaxed">{b.subtitle}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIP Perks 2-col Grid */}
        {vipPerks.length > 0 && (
          <div className="space-y-3">
            {(vipHeading || vipRight) && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                {vipHeading ? (
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#334155]">
                    {vipHeading}
                  </span>
                ) : <span />}
                {vipRight && <span className="text-xs font-bold text-[#0A6FD8]">{vipRight}</span>}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {vipPerks.map((p, idx) => (
                <div
                  key={`vip-${idx}`}
                  className="rounded-2xl bg-white border border-[#DCE7F4] p-4 flex items-start gap-3"
                >
                  {renderIconTile(p.icon, true)}
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-bold text-[#081B33]">
                      {p.title}
                    </p>
                    {p.subtitle && (
                      <p className="text-[11.5px] text-[#526071] mt-0.5 leading-snug">
                        {p.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Trust Strip */}
        {(trustItems.length > 0 || trustTag) && (
          <div className="rounded-2xl bg-white border border-[#DCE7F4] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold text-[#081B33]">
              {trustItems.map((item, idx) => (
                <span key={`tb-${idx}`} className="inline-flex items-center gap-1.5">
                  <FaCheck size={10} className="text-[#0A6FD8]" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
            {trustTag && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[10.5px] font-bold">
                {trustTag}
              </span>
            )}
          </div>
        )}

        {/* Price + Action Bar */}
        <div className="rounded-2xl bg-white border border-[#CFE0F5] px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tabular-nums">
                ₹{price}
              </span>
              {original > price && (
                <span className="text-sm text-slate-400 line-through tabular-nums">
                  ₹{original}
                </span>
              )}
              {savePct > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#E7F8EE] text-[#15803D] text-[10.5px] font-extrabold">
                  {savePct}% OFF
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#526071] mt-0.5">
              {plan.offerLabel || `Valid for ${validityDays} days`}
            </p>
          </div>

          <button
            type="button"
            disabled={isCurrentActive || disabled}
            onClick={() => onSelect?.(plan)}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-colors shrink-0 ${
              isCurrentActive
                ? 'bg-[#EEF5FC] text-[#084A94] border border-[#C9DDF3] cursor-default'
                : disabled
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-[#0A6FD8] hover:bg-[#0859B0] text-white shadow-[0_8px_20px_-6px_rgba(10,111,216,0.5)]'
            }`}
          >
            <span>
              {isCurrentActive
                ? 'Active on your account'
                : disabled
                ? 'Available after current pass ends'
                : isSelected
                ? 'Selected · Proceed below'
                : plan.ctaLabel || 'Unlock Pass Now'}
            </span>
            {!isCurrentActive && !disabled && <FaArrowRight size={11} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AndesPassCard;
