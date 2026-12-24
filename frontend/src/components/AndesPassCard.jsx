import React, { useEffect, useRef, useState } from 'react';
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaClock,
  FaCrown,
  FaExpand,
  FaGift,
  FaHeadset,
  FaLeaf,
  FaPlay,
  FaShieldAlt,
  FaStar,
  FaTimes,
  FaTruck,
  FaVolumeMute,
  FaVolumeUp,
} from 'react-icons/fa';
import AndesLogo from './AndesLogo';

const ICON_MAP = {
  truck: { Icon: FaTruck, box: 'bg-[#E6F2FF] text-[#0A6FD8]', chip: 'text-[#0A6FD8]' },
  shield: { Icon: FaShieldAlt, box: 'bg-[#E7F8EE] text-[#15803D]', chip: 'text-[#15803D]' },
  sparkles: { Icon: FaStar, box: 'bg-[#FFF5D6] text-[#B45309]', chip: 'text-[#B45309]' },
  bolt: { Icon: FaBolt, box: 'bg-[#EAF3FF] text-[#0A6FD8]', chip: 'text-[#0A6FD8]' },
  leaf: { Icon: FaLeaf, box: 'bg-[#E8F8EE] text-[#15803D]', chip: 'text-[#15803D]' },
  headset: { Icon: FaHeadset, box: 'bg-[#EEF2FF] text-[#3730A3]', chip: 'text-[#3730A3]' },
  clock: { Icon: FaClock, box: 'bg-[#FEF3C7] text-[#B45309]', chip: 'text-[#B45309]' },
  check: { Icon: FaCheckCircle, box: 'bg-[#EEF5FC] text-[#084A94]', chip: 'text-[#084A94]' },
  gift: { Icon: FaGift, box: 'bg-[#FFF5D6] text-[#B45309]', chip: 'text-[#B45309]' },
  crown: { Icon: FaCrown, box: 'bg-[#FFF5D6] text-[#92400E]', chip: 'text-[#92400E]' },
};

function renderIconTile(iconName, small = false) {
  const entry = ICON_MAP[String(iconName || '').toLowerCase()] || ICON_MAP.check;
  const { Icon, box } = entry;
  return (
    <div
      className={`${
        small ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-lg'
      } ${box} flex items-center justify-center shrink-0`}
    >
      <Icon size={small ? 11 : 13} />
    </div>
  );
}

function renderMiniIcon(iconName) {
  const entry = ICON_MAP[String(iconName || '').toLowerCase()] || ICON_MAP.check;
  const { Icon, chip } = entry;
  return <Icon size={10} className={`${chip} shrink-0`} />;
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
const DEFAULT_REEL_VOLUME = 0.22;

function MutedReelTile({ src, onExpand, fullBleed = false, className = '' }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.volume = DEFAULT_REEL_VOLUME;
    setMuted(true);
  }, [src]);

  const toggleMute = (e) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const next = !muted;
    if (!next) {
      el.volume = DEFAULT_REEL_VOLUME;
    }
    el.muted = next;
    setMuted(next);
  };

  return (
    <div
      onClick={onExpand}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onExpand?.();
        }
      }}
      aria-label="Preview Andes Pass reel"
      className={`relative overflow-hidden bg-[#081B33] cursor-pointer group ${
        fullBleed ? '' : 'rounded-xl border border-[#E5E1D8] shadow-sm'
      } ${className}`}
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        loop
        muted={muted}
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          e.currentTarget.volume = DEFAULT_REEL_VOLUME;
          e.currentTarget.defaultMuted = true;
        }}
        className="w-full h-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081B33]/60 via-transparent to-transparent" />
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? 'Unmute preview (low volume)' : 'Mute preview'}
        title={muted ? 'Unmute (22% volume)' : 'Mute'}
        className="absolute bottom-2.5 left-2.5 w-7 h-7 rounded-full bg-[#081B33]/75 hover:bg-[#081B33] text-white flex items-center justify-center backdrop-blur-xs transition-colors"
      >
        {muted ? <FaVolumeMute size={10} /> : <FaVolumeUp size={10} />}
      </button>
      <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-[#081B33]/75 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 backdrop-blur-xs transition-opacity">
        <FaExpand size={9} />
      </span>
    </div>
  );
}

function PromoReelModal({ open, src, title, onClose }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(DEFAULT_REEL_VOLUME);

  useEffect(() => {
    if (!open) return undefined;
    setMuted(true);
    setVolume(DEFAULT_REEL_VOLUME);
    const el = videoRef.current;
    if (el) {
      el.defaultMuted = true;
      el.muted = true;
      el.volume = DEFAULT_REEL_VOLUME;
      el.play?.().catch(() => {});
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !src) return null;

  const toggleMute = () => {
    const el = videoRef.current;
    const next = !muted;
    if (el) {
      if (!next) el.volume = volume;
      el.muted = next;
    }
    setMuted(next);
  };

  const handleVolumeChange = (e) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    const el = videoRef.current;
    if (el) {
      el.volume = nextVol;
      if (nextVol > 0 && muted) {
        el.muted = false;
        setMuted(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[140] bg-[#081B33]/75 backdrop-blur-[3px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Andes Pass preview'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[340px] rounded-2xl overflow-hidden bg-[#081B33] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-[9/16] w-full bg-black relative">
          <video
            ref={videoRef}
            src={src}
            autoPlay
            loop
            muted={muted}
            playsInline
            controls={false}
            onLoadedMetadata={(e) => {
              e.currentTarget.volume = volume;
              e.currentTarget.defaultMuted = true;
            }}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#081B33]/75 hover:bg-[#081B33] text-white flex items-center justify-center backdrop-blur-xs"
          >
            <FaTimes size={13} />
          </button>
          <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-full bg-[#081B33]/80 px-3 py-1.5 backdrop-blur-xs">
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center gap-1.5 text-white text-xs font-semibold shrink-0"
            >
              {muted ? <FaVolumeMute size={11} /> : <FaVolumeUp size={11} />}
              <span>{muted ? 'Muted' : `${Math.round(volume * 100)}%`}</span>
            </button>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={handleVolumeChange}
              aria-label="Preview volume"
              className="w-full h-1 accent-[#C5B089] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const AndesPassCard = ({
  plan,
  isSelected = false,
  isCurrentActive = false,
  disabled = false,
  onSelect,
  promoVideoSrc = null,
}) => {
  const [compactExpanded, setCompactExpanded] = useState(false);
  const [reelOpen, setReelOpen] = useState(false);

  if (!plan) return null;

  const sizeRaw = String(plan.webCardSize || 'standard').trim().toLowerCase();
  const size = sizeRaw === 'compact' || sizeRaw === 'expanded' ? sizeRaw : 'standard';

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

  const heroStart = safeHex(plan.heroBgStart, '#14253D');
  const heroEnd = safeHex(plan.heroBgEnd, '#0B1626');
  const accent = safeHex(plan.accentColor, '#C5B089');
  const accentInk = contrastText(accent);

  const eyebrow = plan.eyebrowText !== undefined ? plan.eyebrowText : 'Launch Pass';
  const passPill = plan.passPillText !== undefined ? plan.passPillText : 'pass';
  const featuredBadge =
    plan.featuredSectionTitle !== undefined ? plan.featuredSectionTitle : 'Included benefits';
  const vipHeading =
    plan.vipSectionTitle !== undefined
      ? plan.vipSectionTitle
      : `Plus ${vipPerks.length} more VIP perk${vipPerks.length === 1 ? '' : 's'}`;
  const vipRight =
    plan.vipRightLabel !== undefined ? plan.vipRightLabel : `All in ₹${price}`;
  const trustItems = Array.isArray(plan.trustBadges)
    ? plan.trustBadges.filter(Boolean)
    : ['Instant Activation', ...(plan.savingsText ? [plan.savingsText] : [])];
  const trustTag = plan.trustRightTag !== undefined ? plan.trustRightTag : plan.offerLabel || '';

  const ctaText = isCurrentActive
    ? 'Active on your account'
    : disabled
    ? 'Available after current pass ends'
    : isSelected
    ? 'Selected · Proceed below'
    : plan.ctaLabel || 'Unlock Pass Now';

  const outerRingClass =
    isCurrentActive || isSelected
      ? 'border-[#0A6FD8]/55 ring-2 ring-[#0A6FD8]/25'
      : 'border-[#D8E1EC]';

  const navyBgStyle = {
    background: `linear-gradient(155deg, ${heroStart} 0%, ${heroEnd} 100%)`,
  };

  const renderCtaButton = (fullWidth = false, lightOnDark = true) => (
    <button
      type="button"
      disabled={isCurrentActive || disabled}
      onClick={() => onSelect?.(plan)}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors shrink-0 ${
        fullWidth ? 'w-full' : ''
      } ${
        isCurrentActive
          ? lightOnDark
            ? 'bg-white/15 text-white border border-white/25 cursor-default'
            : 'bg-[#EEF5FC] text-[#084A94] border border-[#C9DDF3] cursor-default'
          : disabled
          ? lightOnDark
            ? 'bg-white/10 text-slate-300 border border-white/15 cursor-not-allowed'
            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          : lightOnDark
          ? 'bg-[#F7F5F0] hover:bg-white text-[#102038] shadow-sm'
          : 'bg-[#14253D] hover:bg-[#0A6FD8] text-white shadow-sm'
      }`}
    >
      <span>{ctaText}</span>
      {!isCurrentActive && !disabled && <FaArrowRight size={11} />}
    </button>
  );

  // ── COMPACT LAYOUT (slim bar + expandable perk drawer) ───────────────────
  if (size === 'compact') {
    const totalPerks = featured.length + vipPerks.length;
    return (
      <>
        <div
          className={`relative overflow-hidden rounded-2xl border bg-[#FDFCFA] shadow-soft transition-all ${outerRingClass}`}
        >
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-1 z-10"
            style={{ backgroundColor: accent }}
          />
          <div
            className="relative pl-6 pr-5 py-4 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            style={navyBgStyle}
          >
            <div className="pointer-events-none absolute inset-0 bg-[#061529]/28" />
            <div className="relative space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {eyebrow && (
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
                    {eyebrow}
                  </span>
                )}
                {plan.promoTag && (
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: accent, color: accentInk }}
                  >
                    {plan.promoTag}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <AndesLogo withWhiteBg className="w-7 h-7 rounded-lg p-0.5 shadow-sm shrink-0" alt="Andes" />
                <h3 className="font-display text-xl font-bold tracking-tight text-white">
                  {plan.label || 'Andes Pass'}
                </h3>
                {passPill && (
                  <span
                    className="px-2 py-0.5 rounded-md font-display font-bold text-xs leading-none"
                    style={{ backgroundColor: accent, color: accentInk }}
                  >
                    {passPill}
                  </span>
                )}
                {plan.subtitle && (
                  <span className="text-xs text-slate-200/85 hidden sm:inline">
                    · {plan.subtitle}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {featured.slice(0, 3).map((b, i) => (
                  <span
                    key={`cf-${i}`}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-white/95"
                  >
                    <FaCheck size={8} style={{ color: accent }} />
                    <span className="truncate max-w-[200px]">{b.title}</span>
                  </span>
                ))}
                {totalPerks > 0 && (
                  <button
                    type="button"
                    onClick={() => setCompactExpanded((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-white transition-colors"
                  >
                    <span>
                      {compactExpanded ? 'Hide perks' : `+${Math.max(vipPerks.length, totalPerks - 3 || totalPerks)} perks`}
                    </span>
                    {compactExpanded ? <FaChevronUp size={9} /> : <FaChevronDown size={9} />}
                  </button>
                )}
                {promoVideoSrc && (
                  <button
                    type="button"
                    onClick={() => setReelOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white/90 transition-colors"
                  >
                    <FaPlay size={8} />
                    <span>Watch reel</span>
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex flex-wrap lg:flex-nowrap items-center justify-between lg:justify-end gap-4 shrink-0 pt-2 lg:pt-0 border-t border-white/15 lg:border-t-0">
              <div className="text-left lg:text-right">
                <div className="flex items-baseline lg:justify-end gap-1.5">
                  <span className="font-display text-2xl font-bold text-white tabular-nums">
                    ₹{price}
                  </span>
                  {original > price && (
                    <span className="text-xs text-slate-300 line-through tabular-nums">
                      ₹{original}
                    </span>
                  )}
                  <span className="text-[11px] text-slate-300">/ {validityDays}d</span>
                  {savePct > 0 && (
                    <span
                      className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold"
                      style={{ backgroundColor: accent, color: accentInk }}
                    >
                      {savePct}% OFF
                    </span>
                  )}
                </div>
                {(plan.offerLabel || plan.calloutText) && (
                  <p className="text-[11px] text-slate-200/80 mt-0.5">
                    {plan.offerLabel || plan.calloutText}
                  </p>
                )}
              </div>
              {renderCtaButton(false, true)}
            </div>
          </div>

          {compactExpanded && (
            <div className="pl-6 pr-5 py-4 bg-[#FDFCFA] border-t border-[#E6E2D8] space-y-3">
              {featured.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {featured.map((b, i) => (
                    <div key={`ce-${i}`} className="flex items-start gap-2.5">
                      {renderIconTile(b.icon, true)}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#081B33] leading-snug">{b.title}</p>
                        {b.subtitle && (
                          <p className="text-[11px] text-[#526071] mt-0.5 leading-snug">{b.subtitle}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {vipPerks.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-[#E6E2D8]">
                  {vipPerks.map((p, i) => (
                    <span
                      key={`cv-${i}`}
                      title={p.subtitle || p.title}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F5F0] border border-[#E5E1D8] text-[11px] font-semibold text-[#081B33]"
                    >
                      {renderMiniIcon(p.icon)}
                      <span>{p.title}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <PromoReelModal
          open={reelOpen}
          src={promoVideoSrc}
          title={plan.label}
          onClose={() => setReelOpen(false)}
        />
      </>
    );
  }

  // ── EXPANDED LAYOUT (cohesive editorial showcase, ~400px tall) ───────────
  if (size === 'expanded') {
    return (
      <>
        <div
          className={`relative overflow-hidden rounded-2xl border bg-[#FDFCFA] shadow-soft transition-all ${outerRingClass}`}
        >
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-1 z-10"
            style={{ backgroundColor: accent }}
          />
          <div
            className="relative pl-6 pr-5 sm:pr-6 py-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={navyBgStyle}
          >
            <div className="pointer-events-none absolute inset-0 bg-[#061529]/28" />
            <div className="relative space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {eyebrow && (
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                    {eyebrow}
                  </span>
                )}
                {plan.promoTag && (
                  <span
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: accent, color: accentInk }}
                  >
                    {plan.promoTag}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <AndesLogo withWhiteBg className="w-8 h-8 rounded-lg p-1 shadow-sm" alt="Andes" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {plan.label || 'Andes Pass'}
                </h3>
                {passPill && (
                  <span
                    className="px-2.5 py-0.5 rounded-lg font-display font-bold text-sm leading-none"
                    style={{ backgroundColor: accent, color: accentInk }}
                  >
                    {passPill}
                  </span>
                )}
              </div>
              {plan.subtitle && (
                <p className="text-xs sm:text-sm text-slate-200/85 max-w-xl">{plan.subtitle}</p>
              )}
              <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-0.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-medium text-white/90">
                {plan.validityStripText ? (
                  <span>{plan.validityStripText}</span>
                ) : (
                  <>
                    <span>Validity: {validityDays} days</span>
                    {savePct > 0 && (
                      <>
                        <span className="opacity-40">·</span>
                        <span>
                          {savePct}% off <span className="line-through opacity-70">₹{original}</span>
                        </span>
                      </>
                    )}
                    <span className="opacity-40">·</span>
                    <span className="font-semibold" style={{ color: accent }}>Get at ₹{price}</span>
                  </>
                )}
              </div>
            </div>

            {promoVideoSrc && (
              <div className="relative flex items-center gap-2 shrink-0">
                <MutedReelTile
                  src={promoVideoSrc}
                  onExpand={() => setReelOpen(true)}
                  className="hidden md:block w-[92px] aspect-[9/16] max-h-[160px] border-white/20"
                />
                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-white"
                >
                  <FaPlay size={9} />
                  <span>Preview pass reel</span>
                </button>
              </div>
            )}
          </div>

          <div className="pl-6 pr-5 sm:pr-6 py-5 space-y-4 bg-[#FDFCFA]">
            {featured.length > 0 && (
              <div className="space-y-2.5">
                {(featuredBadge || plan.calloutText) && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {featuredBadge ? (
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0A5EC2]">
                        {featuredBadge}
                      </span>
                    ) : <span />}
                    {plan.calloutText && (
                      <span className="text-xs font-semibold text-emerald-700">{plan.calloutText}</span>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {featured.map((b, i) => (
                    <div
                      key={`ef-${i}`}
                      className="rounded-xl bg-white border border-[#E6E2D8] p-3.5 flex items-start gap-2.5"
                    >
                      {renderIconTile(b.icon)}
                      <div className="min-w-0">
                        <p className="font-display text-[13px] font-bold text-[#081B33] leading-snug">
                          {b.title}
                        </p>
                        {b.subtitle && (
                          <p className="text-[11.5px] text-[#526071] mt-0.5 leading-snug">
                            {b.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {vipPerks.length > 0 && (
              <div className="pt-3 border-t border-[#E6E2D8] space-y-2.5">
                {(vipHeading || vipRight) && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {vipHeading ? (
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#526071]">
                        {vipHeading}
                      </span>
                    ) : <span />}
                    {vipRight && (
                      <span className="text-[11px] font-semibold text-[#0A6FD8]">{vipRight}</span>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {vipPerks.map((p, i) => (
                    <div
                      key={`ev-${i}`}
                      className="rounded-xl bg-[#F7F5F0]/80 border border-[#E5E1D8] p-3 flex items-start gap-2.5"
                    >
                      {renderIconTile(p.icon, true)}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#081B33] leading-tight">{p.title}</p>
                        {p.subtitle && (
                          <p className="text-[11px] text-[#526071] mt-0.5 leading-snug">
                            {p.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3.5 border-t border-[#E6E2D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-display text-2xl font-bold text-[#081B33] tabular-nums">
                    ₹{price}
                  </span>
                  {original > price && (
                    <span className="text-sm text-slate-400 line-through tabular-nums">
                      ₹{original}
                    </span>
                  )}
                  <span className="text-xs text-[#526071]">/ {validityDays}d</span>
                  {savePct > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-bold">
                      Save {savePct}%
                    </span>
                  )}
                </div>
                {(trustItems.length > 0 || trustTag) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#526071]">
                    {trustItems.map((item, i) => (
                      <span key={`et-${i}`} className="inline-flex items-center gap-1">
                        <FaCheck size={9} className="text-[#0A6FD8]" />
                        <span>{item}</span>
                      </span>
                    ))}
                    {trustTag && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF6ED] text-[#876B32] border border-[#E0D2B4] text-[10px] font-semibold">
                        {trustTag}
                      </span>
                    )}
                  </div>
                )}
              </div>
              {renderCtaButton(false, false)}
            </div>
          </div>
        </div>
        <PromoReelModal
          open={reelOpen}
          src={promoVideoSrc}
          title={plan.label}
          onClose={() => setReelOpen(false)}
        />
      </>
    );
  }

  // ── STANDARD LAYOUT (DEFAULT — seamless 2- or 3-panel triptych, ~280px) ──
  return (
    <>
      <div
        className={`relative overflow-hidden rounded-2xl border bg-[#FDFCFA] shadow-soft transition-all ${outerRingClass}`}
      >
        <span
          aria-hidden="true"
          className="absolute left-0 top-0 bottom-0 w-1 z-10"
          style={{ backgroundColor: accent }}
        />

        <div className="flex flex-col lg:flex-row items-stretch">
          {/* Left Navy Spotlight Panel */}
          <div
            className="relative lg:w-[33%] shrink-0 pl-6 pr-5 py-5 text-white flex flex-col justify-between gap-4"
            style={navyBgStyle}
          >
            <div className="pointer-events-none absolute inset-0 bg-[#061529]/28" />
            <div className="relative space-y-3">
              {(eyebrow || plan.promoTag) && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {eyebrow ? (
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                      {eyebrow}
                    </span>
                  ) : <span />}
                  {plan.promoTag && (
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider"
                      style={{ backgroundColor: accent, color: accentInk }}
                    >
                      {plan.promoTag}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2.5 flex-wrap">
                <AndesLogo withWhiteBg className="w-8 h-8 rounded-lg p-1 shadow-sm shrink-0" alt="Andes" />
                <h3 className="font-display text-2xl font-bold tracking-tight text-white">
                  {plan.label || 'Andes Pass'}
                </h3>
                {passPill && (
                  <span
                    className="px-2 py-0.5 rounded-md font-display font-bold text-xs leading-none"
                    style={{ backgroundColor: accent, color: accentInk }}
                  >
                    {passPill}
                  </span>
                )}
              </div>

              {plan.subtitle && (
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  {plan.subtitle}
                </p>
              )}
            </div>

            <div className="relative space-y-3 pt-3 border-t border-white/15">
              <div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-display text-3xl font-bold text-white tabular-nums">
                    ₹{price}
                  </span>
                  {original > price && (
                    <span className="text-sm text-slate-300 line-through tabular-nums">
                      ₹{original}
                    </span>
                  )}
                  <span className="text-xs text-slate-300">/ {validityDays}d</span>
                  {savePct > 0 && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ backgroundColor: accent, color: accentInk }}
                    >
                      {savePct}% OFF
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-200/80 mt-0.5">
                  {plan.validityStripText || plan.offerLabel || `Valid for ${validityDays} days`}
                </p>
              </div>
              {renderCtaButton(true, true)}
            </div>
          </div>

          {/* Middle Alabaster Perks Panel */}
          <div className="flex-1 min-w-0 p-5 flex flex-col justify-between gap-3 bg-[#FDFCFA]">
            <div className="space-y-3">
              {/* Featured Benefits */}
              <div className="space-y-2.5">
                {(featuredBadge || plan.calloutText) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E2D8]">
                    {featuredBadge ? (
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0A5EC2]">
                        {featuredBadge}
                      </span>
                    ) : <span />}
                    {plan.calloutText && (
                      <span className="text-xs font-semibold text-emerald-700">
                        {plan.calloutText}
                      </span>
                    )}
                  </div>
                )}

                {featured.length > 0 && (
                  <div className="space-y-2">
                    {featured.map((b, i) => (
                      <div key={`sf-${i}`} className="flex items-start gap-2.5">
                        {renderIconTile(b.icon, true)}
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-[13px] font-bold text-[#081B33] leading-snug">
                            {b.title}
                          </p>
                          {b.subtitle && (
                            <p className="text-[11.5px] text-[#526071] leading-snug">
                              {b.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* VIP Perks as compact pill chips */}
              {vipPerks.length > 0 && (
                <div className="pt-2.5 border-t border-[#E6E2D8] space-y-2">
                  {(vipHeading || vipRight) && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {vipHeading ? (
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#526071]">
                          {vipHeading}
                        </span>
                      ) : <span />}
                      {vipRight && (
                        <span className="text-[11px] font-semibold text-[#0A6FD8]">
                          {vipRight}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {vipPerks.map((p, i) => (
                      <span
                        key={`sv-${i}`}
                        title={p.subtitle || p.title}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F5F0] border border-[#E5E1D8] text-[11px] font-semibold text-[#081B33]"
                      >
                        {renderMiniIcon(p.icon)}
                        <span>{p.title}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom trust & mobile reel chip */}
            {(trustItems.length > 0 || trustTag || promoVideoSrc) && (
              <div className="pt-2.5 border-t border-[#E6E2D8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526071]">
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-medium text-[#081B33]">
                  {trustItems.map((item, i) => (
                    <span key={`st-${i}`} className="inline-flex items-center gap-1">
                      <FaCheck size={9} className="text-[#0A6FD8]" />
                      <span>{item}</span>
                    </span>
                  ))}
                  {promoVideoSrc && (
                    <button
                      type="button"
                      onClick={() => setReelOpen(true)}
                      className="md:hidden inline-flex items-center gap-1 text-[#0A6FD8] font-semibold"
                    >
                      <FaPlay size={8} />
                      <span>Preview pass reel</span>
                    </button>
                  )}
                </div>
                {trustTag && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FAF6ED] text-[#876B32] border border-[#E0D2B4] text-[10px] font-semibold">
                    {trustTag}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Right Full-Bleed Motion Panel (preview only, edge-to-edge flush) */}
          {promoVideoSrc && (
            <div className="hidden md:block w-[162px] xl:w-[174px] shrink-0 self-stretch border-l border-[#E6E2D8] bg-[#0B1626] relative">
              <MutedReelTile
                src={promoVideoSrc}
                onExpand={() => setReelOpen(true)}
                fullBleed
                className="w-full h-full min-h-[260px]"
              />
            </div>
          )}
        </div>
      </div>

      <PromoReelModal
        open={reelOpen}
        src={promoVideoSrc}
        title={plan.label}
        onClose={() => setReelOpen(false)}
      />
    </>
  );
};

export default AndesPassCard;
