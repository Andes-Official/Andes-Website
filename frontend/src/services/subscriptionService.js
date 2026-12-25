import { collection, getDocs } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

export const PIECE_KEYS = ['iron', 'dry_cleaning', 'shoe_cleaning'];

export const PIECE_LABELS = {
  iron: 'Ironing',
  dry_cleaning: 'Dry Cleaning',
  shoe_cleaning: 'Shoe Care',
};

const round2 = (n) => Math.round(n * 100) / 100;

function firstPosNum(...vals) {
  for (const v of vals) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

function inferTier(rawTier, planId = '', label = '', unlimited = false, kind = '') {
  if (unlimited) return 'employee';
  const t = String(rawTier || '').trim().toLowerCase();
  if (t === 'pass' || t === 'premium' || t === 'plus' || t === 'starter') return t;
  if (kind === 'perks') return 'pass';
  const hay = `${planId || ''} ${label || ''}`.toLowerCase();
  if (hay.includes('premium')) return 'premium';
  if (hay.includes('plus')) return 'plus';
  if (hay.includes('starter')) return 'starter';
  if (/\bandes[_ ]pass\b/.test(hay)) return 'pass';
  return t;
}

function cleanFreeDeliveryAbove(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

function cleanOptText(val, max = 120) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

function cleanPerkCards(val, max = 8) {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const title = cleanOptText(item.title, 80);
      if (!title) return null;
      return {
        icon: cleanOptText(item.icon || 'check', 24).toLowerCase() || 'check',
        title,
        subtitle: cleanOptText(item.subtitle || item.desc || '', 160),
      };
    })
    .filter(Boolean)
    .slice(0, max);
}

function cleanHex(val) {
  const s = cleanOptText(val, 16);
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s) ? s : '';
}

function cleanTextList(val, max = 6, maxLen = 50) {
  if (!Array.isArray(val)) return [];
  return val.map((x) => cleanOptText(x, maxLen)).filter(Boolean).slice(0, max);
}

function cleanOrderPerks(val, max = 12) {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const label = cleanOptText(item.label, 80);
      const rawKey = String(item.key || label || '')
        .trim()
        .replace(/[^a-zA-Z0-9_]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 40);
      if (!label || !rawKey) return null;
      return { key: rawKey, label, enabled: item.enabled !== false };
    })
    .filter(Boolean)
    .slice(0, max);
}

function extractPassPerks(...sources) {
  let freeDeliveryAbove = null;
  for (const src of sources) {
    if (
      src &&
      typeof src === 'object' &&
      src.freeDeliveryAbove !== undefined &&
      src.freeDeliveryAbove !== null &&
      src.freeDeliveryAbove !== ''
    ) {
      const cleaned = cleanFreeDeliveryAbove(src.freeDeliveryAbove);
      if (cleaned !== null) {
        freeDeliveryAbove = cleaned;
        break;
      }
    }
  }
  const pickOrderPerks = () => {
    for (const src of sources) {
      if (src && typeof src === 'object' && Array.isArray(src.orderPerks)) {
        return cleanOrderPerks(src.orderPerks, 12);
      }
    }
    return [];
  };
  const orderPerks = pickOrderPerks();
  const pickBool = (key) =>
    sources.some((src) => src && typeof src === 'object' && src[key] === true) ||
    orderPerks.some((p) => p.enabled && p.key.toLowerCase() === key.toLowerCase());
  const pickText = (key, max = 120) => {
    for (const src of sources) {
      if (src && typeof src === 'object' && Object.prototype.hasOwnProperty.call(src, key) && typeof src[key] === 'string') {
        return cleanOptText(src[key], max);
      }
    }
    return undefined;
  };
  const pickTrustBadges = () => {
    for (const src of sources) {
      if (src && typeof src === 'object' && Array.isArray(src.trustBadges)) {
        return cleanTextList(src.trustBadges, 6, 50);
      }
    }
    return undefined;
  };
  const pickCards = (key, max = 12) => {
    for (const src of sources) {
      const arr = src && typeof src === 'object' ? cleanPerkCards(src[key], max) : [];
      if (arr.length > 0) return arr;
    }
    return [];
  };
  const pickHex = (key) => {
    for (const src of sources) {
      const h = src && typeof src === 'object' ? cleanHex(src[key]) : '';
      if (h) return h;
    }
    return '';
  };
  const pickCardSize = () => {
    for (const src of sources) {
      const v = String(src?.webCardSize || '').trim().toLowerCase();
      if (v === 'compact' || v === 'standard' || v === 'expanded') return v;
    }
    return 'standard';
  };
  return {
    freeDeliveryAbove,
    freeSteamIroningUpgrade: pickBool('freeSteamIroningUpgrade'),
    separateWash: pickBool('separateWash'),
    prioritySlots: pickBool('prioritySlots'),
    ecoFriendly: pickBool('ecoFriendly'),
    support24x7: pickBool('support24x7'),
    guarantee120Min: pickBool('guarantee120Min'),
    orderPerks,
    eyebrowText: pickText('eyebrowText', 40),
    passPillText: pickText('passPillText', 24),
    validityStripText: pickText('validityStripText', 100),
    featuredSectionTitle: pickText('featuredSectionTitle', 50),
    vipSectionTitle: pickText('vipSectionTitle', 60),
    vipRightLabel: pickText('vipRightLabel', 50),
    trustBadges: pickTrustBadges(),
    trustRightTag: pickText('trustRightTag', 50),
    heroBgStart: pickHex('heroBgStart'),
    heroBgEnd: pickHex('heroBgEnd'),
    accentColor: pickHex('accentColor'),
    promoTag: pickText('promoTag', 60) ?? '',
    offerLabel: pickText('offerLabel', 60) ?? '',
    calloutText: pickText('calloutText', 60) ?? '',
    savingsText: pickText('savingsText', 60) ?? '',
    ctaLabel: pickText('ctaLabel', 40) ?? '',
    featuredBenefits: pickCards('featuredBenefits', 10),
    vipPerks: pickCards('vipPerks', 12),
    webCardSize: pickCardSize(),
  };
}

function cleanStringList(val) {
  return Array.isArray(val)
    ? val.map((x) => String(x == null ? '' : x).trim().toLowerCase()).filter(Boolean).slice(0, 100)
    : [];
}

function firstValidScope(...vals) {
  for (const v of vals) {
    const s = String(v || '').trim().toLowerCase();
    if (s === 'all' || s === 'categories' || s === 'services') return s;
  }
  return 'all';
}

function toDateObj(val) {
  if (!val) return null;
  if (typeof val.toDate === 'function') return val.toDate();
  if (val instanceof Date) return val;
  if (typeof val === 'number') return new Date(val);
  if (typeof val === 'object' && typeof val._seconds === 'number') {
    return new Date(val._seconds * 1000);
  }
  if (typeof val === 'object' && typeof val.seconds === 'number') {
    return new Date(val.seconds * 1000);
  }
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function friendlyLabelFromPlan(planId, kind, kg, pieces = {}) {
  if (planId) {
    const cleaned = String(planId)
      .replace(/^(plan_|soc_|stu_)/i, '')
      .replace(/_m[a-z0-9]{7,}$/i, '')
      .replace(/_/g, ' ')
      .trim();
    if (cleaned) {
      return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  if (kind === 'perks') return 'Andes Pass';
  if (kind !== 'piece' && kg > 0) return `${kg} kg Plan`;
  const totalPcs = Object.values(pieces || {}).reduce((s, n) => s + (Number(n) || 0), 0);
  if (totalPcs > 0) return `${totalPcs} Piece Pass`;
  return 'Active Pass';
}

export function formatSubscriptionAllowance(activeSub) {
  if (!activeSub?.active) return '';
  if (activeSub.unlimited || activeSub.employeeBenefit) {
    return 'Unlimited • ₹0 on all items';
  }
  if (activeSub.kind === 'perks') {
    const perksList = [];
    if (activeSub.freeDeliveryAbove !== null && activeSub.freeDeliveryAbove !== undefined) {
      perksList.push(
        Number(activeSub.freeDeliveryAbove) <= 0
          ? 'Free delivery on every order'
          : `Free delivery ₹${activeSub.freeDeliveryAbove}+`
      );
    }
    if (activeSub.separateWash) perksList.push('Separate wash');
    if (activeSub.freeSteamIroningUpgrade) perksList.push('Free steam iron upgrade');
    if (activeSub.prioritySlots) perksList.push('Priority slots');
    return perksList.length > 0 ? perksList.join(' • ') : 'All VIP pass perks active';
  }
  const parts = [];
  if (activeSub.kind !== 'piece' && Number(activeSub.planKg) > 0) {
    parts.push(`${Number(activeSub.remainingKg || 0).toFixed(1)} of ${activeSub.planKg} kg left`);
  }
  if (activeSub.kind !== 'kg' && activeSub.pieces) {
    for (const k of PIECE_KEYS) {
      const total = Number(activeSub.pieces[k] || 0);
      if (total <= 0) continue;
      const left = Number(activeSub.piecesLeft?.[k] ?? total);
      parts.push(`${left}/${total} ${PIECE_LABELS[k] || k} left`);
    }
  }
  return parts.length > 0 ? parts.join(' • ') : 'Active pass benefits ready at checkout';
}

const baseName = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/_/g, ' ')
    .replace(/\s+and\s+/g, ' & ')
    .replace(/\s+/g, ' ')
    .trim();

export function isExpressOrPremiumItem(item, cartMode = 'regular') {
  if (cartMode === 'instant' || item?.instantOnly) return true;
  const cat = String(item?.mainCategory || item?.category || '').trim().toLowerCase();
  if (cat.startsWith('premium')) return true;
  const key = String(item?.name || item?.id || '').trim();
  return /_(instant|premium)$/i.test(key);
}

/**
 * Exact mirror of `andes_now_rider/functions/src/subscription_cover.ts` kgServiceKeyFor.
 */
export function planKgServiceKeyFor(item, cartMode = 'regular') {
  if (isExpressOrPremiumItem(item, cartMode)) return null;
  if (item?.unit && item.unit !== 'kg') return null;
  const raw = String(item?.name || item?.displayName || '').replace(/_regular$/i, '');
  const n = baseName(raw);
  if (n === 'wash & iron' || n === 'wash iron' || n === 'wash & steam iron' || n === 'wash steam iron') return 'wash_iron';
  if (n === 'wash & fold' || n === 'wash fold') return 'wash_fold';
  return null;
}

/**
 * Exact mirror of `andes_now_user/function/subscription_cover.ts` pieceKeyFor (Round 8 R6):
 * Footwear (shoes/footwear) and Household items count toward the Dry Cleaning allowance.
 */
export function planPieceKeyFor(item, cartMode = 'regular') {
  if (isExpressOrPremiumItem(item, cartMode)) return null;
  const cat = String(item?.mainCategory || item?.category || '').trim().toLowerCase();
  if (
    cat === 'dry cleaning' ||
    cat === 'dry_cleaning' ||
    cat === 'drycleaning' ||
    cat === 'shoes' ||
    cat === 'footwear' ||
    cat === 'household'
  ) {
    return 'dry_cleaning';
  }
  if (planKgServiceKeyFor(item, cartMode)) return null;
  const raw = String(item?.name || item?.displayName || '').replace(/_regular$/i, '');
  const n = baseName(raw);
  // Plans cover plain ironing only: Saree ironing is always charged (mirrors mobile/server).
  if (/\bsarees?\b/.test(n)) return null;
  if (/\biron(ing)?\b|\bpress(ing)?\b/.test(n)) return 'iron';
  return null;
}

function formatCarriedOver(carried, kgService = 'wash_iron') {
  if (!carried || typeof carried !== 'object') return '';
  const parts = [];
  const kg = Number(carried.kg || 0);
  if (Number.isFinite(kg) && kg > 0) {
    const label = kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron';
    parts.push(`${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg ${label}`);
  }
  const pieces = carried.pieces && typeof carried.pieces === 'object' ? carried.pieces : {};
  for (const k of PIECE_KEYS) {
    const n = Math.floor(Number(pieces[k] || 0));
    if (n > 0) parts.push(`${n} ${PIECE_LABELS[k] || k}`);
  }
  return parts.join(', ');
}

/**
 * Returns true when any active bucket (kg or pieces) has reached 80%+ usage,
 * matching `PlanStatus.renewSuggested()` on the mobile app.
 */
export function isRenewalSuggested(activeSub) {
  if (!activeSub?.active) return false;
  if (activeSub.unlimited || activeSub.employeeBenefit) return false;
  if (activeSub.kind !== 'piece' && activeSub.planKg > 0) {
    if (activeSub.usedKg / activeSub.planKg >= 0.8) return true;
  }
  if (activeSub.kind !== 'kg' && activeSub.pieces) {
    for (const k of PIECE_KEYS) {
      const total = Number(activeSub.pieces[k] || 0);
      if (total <= 0) continue;
      const used = Number(activeSub.usedPieces?.[k] || 0);
      if (used / total >= 0.8) return true;
    }
  }
  return false;
}

/**
 * Derive active subscription summary from the user's hydrated Firestore doc
 * (zero Cloud Function calls on page load), optionally enriched with live
 * server data from `getSubscriptionStatus` (called only for active subscribers).
 */
export function getActiveSubscriptionSummary(user, liveStatus = null) {
  const userExpiryDate = toDateObj(
    user?.subscriptionExpiryDate ||
      user?.subscriptionExpiry ||
      user?.subscriptionExpiresAt ||
      user?.subscriptionPlan?.expiresAt
  );
  const userDocActive =
    user?.subscriptionActive === true &&
    (!userExpiryDate || userExpiryDate.getTime() > Date.now());

  if (liveStatus && typeof liveStatus === 'object') {
    // Safety guard: if liveStatus returned inactive only because it had no endMs
    // while the user doc explicitly has an active future subscription, fall back cleanly.
    if (liveStatus.active !== true && !liveStatus.endMs && userDocActive) {
      console.warn('getSubscriptionStatus missing endMs; falling back to active user profile doc');
    } else {
      const plan = liveStatus.plan || {};
      const perks = plan.perks && typeof plan.perks === 'object' ? plan.perks : {};
      const userPlanPerks =
        user?.subscriptionPlan?.perks && typeof user.subscriptionPlan.perks === 'object'
          ? user.subscriptionPlan.perks
          : {};
      const active = liveStatus.active === true;
      const planId = String(plan.planId || user?.subscriptionPlanId || '');
      const isEmployeePlan = Boolean(
        liveStatus.unlimited === true ||
          liveStatus.employeeBenefit === true ||
          plan.unlimited === true ||
          plan.employeeBenefit === true ||
          user?.subscriptionEmployeeBenefit === true ||
          user?.subscriptionPlan?.unlimited === true ||
          planId === 'soc_employee_benefit' ||
          planId.startsWith('emp_')
      );
      const unlimited = active && isEmployeePlan;
      const benefitPaused = Boolean(
        isEmployeePlan && (liveStatus.paused === true || user?.subscriptionPaused === true)
      );
      const benefitRevoked = Boolean(
        isEmployeePlan && (liveStatus.revoked === true || user?.subscriptionRevoked === true)
      );
      const kind = ['kg', 'piece', 'both', 'perks'].includes(plan.kind) ? plan.kind : 'kg';
      const kg = kind === 'piece' || kind === 'perks' ? 0 : Number(plan.kg || 0);
      const kgLeft =
        kind === 'perks'
          ? 0
          : typeof liveStatus.kgLeft === 'number'
          ? Math.max(0, round2(liveStatus.kgLeft))
          : Math.max(0, round2(kg - Number(liveStatus.usedKg || 0)));
      const usedKg = kind === 'perks' ? 0 : Math.max(0, round2(kg - kgLeft));

      const pieces = {};
      const piecesLeft = {};
      const usedPieces = {};
      const rawPlanPieces = plan.pieces || {};
      const rawUsedPieces = liveStatus.usedPieces || {};
      if (kind !== 'kg' && kind !== 'perks') {
        for (const k of PIECE_KEYS) {
          const total = Math.floor(Number(rawPlanPieces[k] || 0));
          if (total > 0) {
            const used = Math.max(0, Math.floor(Number(rawUsedPieces[k] || 0)));
            pieces[k] = total;
            usedPieces[k] = Math.min(total, used);
            piecesLeft[k] = Math.max(0, total - used);
          }
        }
      }

      const expiryDate = liveStatus.endMs
        ? new Date(Number(liveStatus.endMs))
        : userExpiryDate;

      const daysLeft = expiryDate
        ? Math.max(0, Math.ceil((expiryDate.getTime() - Date.now()) / 86400000))
        : null;
      const totalPlanUnits =
        (kind === 'piece' || kind === 'perks' ? 0 : kg) +
        Object.values(pieces).reduce((s, n) => s + Number(n || 0), 0);
      const totalLeftUnits =
        (kind === 'piece' || kind === 'perks' ? 0 : kgLeft) +
        Object.values(piecesLeft).reduce((s, n) => s + Number(n || 0), 0);
      const usedUp =
        active && !unlimited && kind !== 'perks' && totalPlanUnits > 0 && totalLeftUnits <= 0;
      const resolvedLabel = String(
        unlimited
          ? plan.label || liveStatus.planLabel || user?.subscriptionPlanLabel || 'Employee Benefit'
          : plan.label ||
              liveStatus.planLabel ||
              user?.subscriptionPlanLabel ||
              user?.subscriptionPlan?.label ||
              friendlyLabelFromPlan(planId, kind, kg, pieces)
      );
      const tier = inferTier(
        plan.tier || user?.subscriptionPlan?.tier,
        planId,
        resolvedLabel,
        unlimited,
        kind
      );
      const passPerks = extractPassPerks(perks, plan, userPlanPerks, user?.subscriptionPlan);
      const defaultTierCashback =
        tier === 'premium' ? 20 : tier === 'plus' || tier === 'starter' ? 5 : 0;
      const walletCashbackPercent = unlimited
        ? 0
        : firstPosNum(
            perks.walletCashbackPercent,
            plan.walletCashbackPercent,
            userPlanPerks.walletCashbackPercent,
            user?.subscriptionPlan?.walletCashbackPercent,
            defaultTierCashback
          );
      const walletCashbackMinOrder = firstPosNum(
        perks.walletCashbackMinOrder,
        plan.walletCashbackMinOrder,
        userPlanPerks.walletCashbackMinOrder,
        user?.subscriptionPlan?.walletCashbackMinOrder,
        149
      );
      const walletCashbackCap = firstPosNum(
        perks.walletCashbackCap,
        plan.walletCashbackCap,
        userPlanPerks.walletCashbackCap,
        user?.subscriptionPlan?.walletCashbackCap,
        0
      );
      const extraPickupFee = unlimited
        ? 0
        : Number(
            perks.extraPickupFee ??
              plan.extraPickupFee ??
              userPlanPerks.extraPickupFee ??
              user?.subscriptionPlan?.extraPickupFee ??
              30
          );
      const discountPercent = unlimited
        ? 0
        : firstPosNum(
            perks.discountPercent,
            plan.discountPercent,
            userPlanPerks.discountPercent,
            user?.subscriptionPlan?.discountPercent,
            0
          );
      const discountScope = firstValidScope(
        perks.discountScope,
        plan.discountScope,
        userPlanPerks.discountScope,
        user?.subscriptionPlan?.discountScope
      );
      const discountCategories = cleanStringList(
        perks.discountCategories ??
          plan.discountCategories ??
          userPlanPerks.discountCategories ??
          user?.subscriptionPlan?.discountCategories
      );
      const discountServices = cleanStringList(
        perks.discountServices ??
          plan.discountServices ??
          userPlanPerks.discountServices ??
          user?.subscriptionPlan?.discountServices
      );
      const pickupsLeft =
        typeof liveStatus.pickupsLeft === 'number' ? liveStatus.pickupsLeft : null;
      const canUsePlanPickup = Boolean(
        active && (unlimited || pickupsLeft === null || pickupsLeft > 0 || extraPickupFee > 0)
      );
      const nextPickupFee =
        active && !unlimited && pickupsLeft === 0 ? extraPickupFee : 0;

      return {
        active,
        usedUp,
        unlimited,
        employeeBenefit: unlimited,
        isEmployeePlan,
        benefitPaused,
        benefitRevoked,
        benefitPauseReason: String(user?.subscriptionPausedReason || ''),
        benefitRevokeReason: String(user?.subscriptionRevokedReason || ''),
        tier,
        daysLeft: unlimited ? null : daysLeft,
        walletCashbackPercent,
        walletCashbackMinOrder,
        walletCashbackCap,
        extraPickupFee,
        ...passPerks,
        discountPercent,
        discountScope,
        discountCategories,
        discountServices,
        canUsePlanPickup,
        nextPickupFee,
        planId,
        label: resolvedLabel,
        kind,
        kgService: plan.kgService === 'wash_fold' ? 'wash_fold' : 'wash_iron',
        planKg: unlimited ? 0 : kg,
        usedKg: unlimited ? 0 : usedKg,
        remainingKg: unlimited ? 0 : kgLeft,
        pieces,
        usedPieces,
        piecesLeft,
        pickupsLeft,
        pickupsTotal: Number(plan.pickups?.total ?? plan.pickups?.count ?? 0) || null,
        pickupsPer: plan.pickups?.per || null,
        turnaroundHours: Number(plan.turnaroundHours || user?.subscriptionPlan?.turnaroundHours || 0) || null,
        amount: Number(liveStatus.amount || user?.subscriptionAmount || plan.price || 0),
        startDate: liveStatus.startMs
          ? new Date(Number(liveStatus.startMs))
          : toDateObj(user?.subscriptionStartDate),
        expiryDate,
        couponCode: user?.subscriptionCouponCode || '',
        carriedOver: formatCarriedOver(
          plan.carriedOver || user?.subscriptionPlan?.carriedOver,
          plan.kgService
        ),
      };
    }
  }

  if (!user) {
    return {
      active: false,
      usedUp: false,
      unlimited: false,
      employeeBenefit: false,
      tier: '',
      daysLeft: null,
      walletCashbackPercent: 0,
      walletCashbackMinOrder: 149,
      walletCashbackCap: 0,
      extraPickupFee: 30,
      freeDeliveryAbove: null,
      freeSteamIroningUpgrade: false,
      separateWash: false,
      prioritySlots: false,
      ecoFriendly: false,
      support24x7: false,
      guarantee120Min: false,
      orderPerks: [],
      eyebrowText: undefined,
      passPillText: undefined,
      validityStripText: undefined,
      featuredSectionTitle: undefined,
      vipSectionTitle: undefined,
      vipRightLabel: undefined,
      trustBadges: undefined,
      trustRightTag: undefined,
      heroBgStart: '',
      heroBgEnd: '',
      accentColor: '',
      promoTag: '',
      offerLabel: '',
      calloutText: '',
      savingsText: '',
      ctaLabel: '',
      featuredBenefits: [],
      vipPerks: [],
      discountPercent: 0,
      discountScope: 'all',
      discountCategories: [],
      discountServices: [],
      canUsePlanPickup: false,
      nextPickupFee: 0,
      planId: '',
      label: '',
      kind: 'kg',
      kgService: 'wash_iron',
      planKg: 0,
      usedKg: 0,
      remainingKg: 0,
      pieces: {},
      usedPieces: {},
      piecesLeft: {},
      pickupsLeft: null,
      pickupsTotal: null,
      pickupsPer: null,
      turnaroundHours: null,
    };
  }

  const expiryDate = userExpiryDate;
  const active = userDocActive;

  const rawPlan = user.subscriptionPlan && typeof user.subscriptionPlan === 'object'
    ? user.subscriptionPlan
    : null;
  const rawPerks = rawPlan?.perks && typeof rawPlan.perks === 'object' ? rawPlan.perks : rawPlan;

  const kind = rawPlan && ['kg', 'piece', 'both', 'perks'].includes(rawPlan.kind) ? rawPlan.kind : 'kg';
  const planKg = kind === 'piece' || kind === 'perks' ? 0 : Number(rawPlan?.kg ?? user.subscriptionPlanKg ?? 0);
  const usedKg = kind === 'perks' ? 0 : Number(user.subscriptionUsedKg || 0);
  const remainingKg = kind === 'perks' ? 0 : Math.max(0, round2(planKg - usedKg));

  const pieces = {};
  const usedPieces = {};
  const piecesLeft = {};
  if (kind !== 'kg' && kind !== 'perks' && rawPlan?.pieces && typeof rawPlan.pieces === 'object') {
    const rawUsed = user.subscriptionUsedPieces || {};
    for (const k of PIECE_KEYS) {
      const total = Math.floor(Number(rawPlan.pieces[k] || 0));
      if (total > 0) {
        const used = Math.max(0, Math.floor(Number(rawUsed[k] || 0)));
        pieces[k] = total;
        usedPieces[k] = Math.min(total, used);
        piecesLeft[k] = Math.max(0, total - used);
      }
    }
  }

  const daysLeft = expiryDate
    ? Math.max(0, Math.ceil((expiryDate.getTime() - Date.now()) / 86400000))
    : null;
  const totalPlanUnits =
    (kind === 'piece' || kind === 'perks' ? 0 : planKg) +
    Object.values(pieces).reduce((s, n) => s + Number(n || 0), 0);
  const totalLeftUnits =
    (kind === 'piece' || kind === 'perks' ? 0 : remainingKg) +
    Object.values(piecesLeft).reduce((s, n) => s + Number(n || 0), 0);
  const planId = String(rawPlan?.planId || user.subscriptionPlanId || '');
  const isEmployeePlan = Boolean(
    user.subscriptionEmployeeBenefit === true ||
      rawPlan?.unlimited === true ||
      rawPlan?.employeeBenefit === true ||
      planId === 'soc_employee_benefit' ||
      planId.startsWith('emp_')
  );
  const unlimited = active && isEmployeePlan;
  const benefitPaused = Boolean(isEmployeePlan && user.subscriptionPaused === true);
  const benefitRevoked = Boolean(isEmployeePlan && user.subscriptionRevoked === true);
  const usedUp =
    active && !unlimited && kind !== 'perks' && totalPlanUnits > 0 && totalLeftUnits <= 0;
  const resolvedLabel = String(
    unlimited
      ? rawPlan?.label || user.subscriptionPlanLabel || 'Employee Benefit'
      : rawPlan?.label ||
          user.subscriptionPlanLabel ||
          friendlyLabelFromPlan(planId, kind, planKg, pieces)
  );
  const tier = inferTier(rawPlan?.tier, planId, resolvedLabel, unlimited, kind);
  const passPerks = extractPassPerks(rawPerks, rawPlan);
  const defaultTierCashback =
    tier === 'premium' ? 20 : tier === 'plus' || tier === 'starter' ? 5 : 0;
  const walletCashbackPercent = unlimited
    ? 0
    : firstPosNum(
        rawPerks?.walletCashbackPercent,
        rawPlan?.walletCashbackPercent,
        defaultTierCashback
      );
  const walletCashbackMinOrder = firstPosNum(
    rawPerks?.walletCashbackMinOrder,
    rawPlan?.walletCashbackMinOrder,
    149
  );
  const walletCashbackCap = firstPosNum(
    rawPerks?.walletCashbackCap,
    rawPlan?.walletCashbackCap,
    0
  );
  const extraPickupFee = unlimited
    ? 0
    : Number(rawPerks?.extraPickupFee ?? rawPlan?.extraPickupFee ?? 30);
  const discountPercent = unlimited
    ? 0
    : firstPosNum(rawPerks?.discountPercent, rawPlan?.discountPercent, 0);
  const discountScope = firstValidScope(rawPerks?.discountScope, rawPlan?.discountScope);
  const discountCategories = cleanStringList(
    rawPerks?.discountCategories ?? rawPlan?.discountCategories
  );
  const discountServices = cleanStringList(
    rawPerks?.discountServices ?? rawPlan?.discountServices
  );
  const pickupsLeft =
    typeof user.subscriptionPickupsLeft === 'number' ? user.subscriptionPickupsLeft : null;
  const canUsePlanPickup = Boolean(
    active && (unlimited || pickupsLeft === null || pickupsLeft > 0 || extraPickupFee > 0)
  );
  const nextPickupFee =
    active && !unlimited && pickupsLeft === 0 ? extraPickupFee : 0;

  return {
    active,
    usedUp,
    unlimited,
    employeeBenefit: unlimited,
    isEmployeePlan,
    benefitPaused,
    benefitRevoked,
    benefitPauseReason: String(user.subscriptionPausedReason || ''),
    benefitRevokeReason: String(user.subscriptionRevokedReason || ''),
    tier,
    daysLeft: unlimited ? null : daysLeft,
    walletCashbackPercent,
    walletCashbackMinOrder,
    walletCashbackCap,
    extraPickupFee,
    ...passPerks,
    discountPercent,
    discountScope,
    discountCategories,
    discountServices,
    canUsePlanPickup,
    nextPickupFee,
    planId,
    label: resolvedLabel,
    kind,
    kgService: rawPlan?.kgService === 'wash_fold' ? 'wash_fold' : 'wash_iron',
    planKg: unlimited ? 0 : planKg,
    usedKg: unlimited ? 0 : usedKg,
    remainingKg: unlimited ? 0 : remainingKg,
    pieces,
    usedPieces,
    piecesLeft,
    pickupsLeft,
    pickupsTotal: Number(rawPlan?.pickups?.total ?? rawPlan?.pickups?.count ?? 0) || null,
    pickupsPer: rawPlan?.pickups?.per || null,
    turnaroundHours: Number(rawPlan?.turnaroundHours || 0) || null,
    amount: Number(user.subscriptionAmount || 0),
    startDate: toDateObj(user.subscriptionStartDate),
    expiryDate,
    couponCode: user.subscriptionCouponCode || '',
    carriedOver: formatCarriedOver(rawPlan?.carriedOver, rawPlan?.kgService),
  };
}

function normalizePlanDoc(docSnap, isStudent = false) {
  const d = docSnap.data() || {};
  if (d.active === false || d.isActive === false || d.deleted === true) return null;
  const kind = ['kg', 'piece', 'both', 'perks'].includes(d.kind) ? d.kind : 'kg';
  const kg = kind === 'piece' || kind === 'perks' ? 0 : Number(d.kg || 0);
  const price = Number(d.price || 0);
  if (price <= 0) return null;
  if (kind !== 'piece' && kind !== 'perks' && kg <= 0) return null;

  const pieces = {};
  if (kind !== 'kg' && kind !== 'perks' && d.pieces && typeof d.pieces === 'object') {
    PIECE_KEYS.forEach((k) => {
      const n = Math.floor(Number(d.pieces[k] || 0));
      if (n > 0) pieces[k] = n;
    });
  }
  if (kind !== 'kg' && kind !== 'perks' && Object.keys(pieces).length === 0) return null;

  const originalPrice =
    Number(d.originalPrice || 0) > price ? Number(d.originalPrice) : price;
  const validityDays = Number(d.validityDays || 30);
  const totalPieces = Object.values(pieces).reduce((s, n) => s + n, 0);
  const passPerks = extractPassPerks(d.perks, d);
  const label =
    d.label ||
    (kind === 'perks'
      ? 'Andes Pass'
      : kind === 'piece'
      ? `${totalPieces} piece plan`
      : `${kg} kg plan`);

  return {
    id: docSnap.id,
    isStudent,
    label,
    tier: inferTier(d.tier, docSnap.id, label, false, kind),
    subtitle:
      d.subtitle ||
      (kind === 'perks'
        ? 'VIP Perks & Free Delivery'
        : d.kgService === 'wash_fold'
        ? 'Wash & Fold'
        : 'Wash & Iron'),
    kind,
    kgService: d.kgService === 'wash_fold' ? 'wash_fold' : 'wash_iron',
    kg,
    pieces,
    totalPieces,
    price,
    societyPrice: Number(d.societyPrice) >= 49 ? Number(d.societyPrice) : null,
    originalPrice,
    savings: Math.max(0, originalPrice - price),
    validityDays,
    badge: d.badge || '',
    bonusText: d.bonusText || d.bonus || '',
    highlights: Array.isArray(d.highlights) ? d.highlights.filter(Boolean).slice(0, 6) : [],
    cardLines: Array.isArray(d.cardLines)
      ? d.cardLines.map((s) => String(s || '').trim()).filter(Boolean)
      : [],
    terms: Array.isArray(d.terms)
      ? d.terms.map((s) => String(s || '').trim()).filter(Boolean)
      : [],
    pickupSummary: String(d.pickupSummary || '').trim(),
    pickupCount: Number(d.pickups?.count || 0),
    pickupsTotal: Number(d.pickups?.total ?? d.pickups?.count ?? 0),
    pickupPer: d.pickups?.per === 'week' ? 'week' : 'month',
    maxKgPerPickup: Number(d.maxKgPerPickup || 0),
    turnaroundHours: Number(d.turnaroundHours || 48),
    displayOrder: Number(d.sortOrder ?? d.displayOrder ?? 999),
    walletCashbackPercent: firstPosNum(d.perks?.walletCashbackPercent, d.walletCashbackPercent),
    walletCashbackMinOrder: firstPosNum(d.perks?.walletCashbackMinOrder, d.walletCashbackMinOrder, 149),
    walletCashbackCap: firstPosNum(d.perks?.walletCashbackCap, d.walletCashbackCap),
    discountPercent: firstPosNum(d.perks?.discountPercent, d.discountPercent),
    extraPickupFee: Number(d.perks?.extraPickupFee ?? d.extraPickupFee ?? 30),
    ...passPerks,
  };
}

let cachedPlans = null;
let cachedPlansAt = 0;
const PLANS_TTL_MS = 5 * 60 * 1000;

export async function fetchSubscriptionPlans(force = false) {
  const now = Date.now();
  if (!force && cachedPlans && now - cachedPlansAt < PLANS_TTL_MS) {
    return cachedPlans;
  }

  const [regSnap, stuSnap] = await Promise.all([
    getDocs(collection(db, 'subscription_plans')).catch(() => ({ docs: [] })),
    getDocs(collection(db, 'student_plans')).catch(() => ({ docs: [] })),
  ]);

  const regular = regSnap.docs
    .map((d) => normalizePlanDoc(d, false))
    .filter(Boolean)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.price - b.price);

  const student = stuSnap.docs
    .map((d) => normalizePlanDoc(d, true))
    .filter(Boolean)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.price - b.price);

  cachedPlans = { regular, student };
  cachedPlansAt = now;
  return cachedPlans;
}

let liveStatusCache = { uid: null, data: null, fetchedAt: 0 };

export function invalidateLiveSubscriptionCache() {
  liveStatusCache = { uid: null, data: null, fetchedAt: 0 };
}

export async function fetchLiveSubscriptionStatus(uid = null, force = false) {
  const now = Date.now();
  if (
    !force &&
    uid &&
    liveStatusCache.uid === uid &&
    liveStatusCache.data &&
    now - liveStatusCache.fetchedAt < 30 * 1000
  ) {
    return liveStatusCache.data;
  }
  const fn = httpsCallable(functions, 'getSubscriptionStatus');
  const res = await fn();
  const data = res.data || null;
  if (uid) {
    liveStatusCache = { uid, data, fetchedAt: now };
  }
  return data;
}

export async function validateSubscriptionCoupon(planId, code, opts = {}) {
  const fn = httpsCallable(functions, 'validateSubscriptionCoupon');
  const res = await fn({
    planId,
    code: String(code || '').trim().toUpperCase(),
    ...(opts.previewOnly ? { previewOnly: true } : {}),
  });
  return res.data || {};
}

export async function redeemEmployeeBenefitCoupon(code) {
  const fn = httpsCallable(functions, 'redeemEmployeeBenefitCoupon');
  const res = await fn({ code: String(code || '').trim().toUpperCase() });
  const data = res.data || {};
  if (data.ok && data.activated) {
    invalidateLiveSubscriptionCache();
  }
  return data;
}

export async function activateSubscriptionViaServer(merchantTransactionId) {
  const fn = httpsCallable(functions, 'activateSubscription');
  const res = await fn({ merchantTransactionId });
  return res.data || {};
}

export async function activateSubscriptionViaZoho({
  paymentId,
  sessionId,
  signature,
  planId,
  couponCode = '',
}) {
  const fn = httpsCallable(functions, 'activateSubscriptionZoho');
  const res = await fn({
    paymentId,
    sessionId,
    signature,
    planId,
    ...(couponCode ? { couponCode: String(couponCode).trim().toUpperCase() } : {}),
  });
  return res.data || {};
}

/**
 * Quick client-side check before asking the server, which makes the final call:
 * college address ending in .edu.in or .ac.in with a college name before it.
 */
export function looksLikeCollegeEmail(input) {
  const e = String(input || '').trim().toLowerCase();
  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e)) return false;
  const domain = e.slice(e.lastIndexOf('@') + 1);
  return ['.edu.in', '.ac.in'].some((s) => domain.endsWith(s) && domain.length > s.length);
}

/**
 * Parse `{ email, expiresAt }` from `getSubscriptionOffer` / `confirmStudentEmail`.
 * Returns null if missing or already expired.
 */
export function parseStudentVerification(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const email = String(raw.email || '').trim();
  const expiresAt = raw.expiresAt ? new Date(raw.expiresAt) : null;
  if (!email || !expiresAt || Number.isNaN(expiresAt.getTime())) return null;
  if (expiresAt.getTime() <= Date.now()) return null;
  return { email, expiresAt };
}

let offerCache = { uid: null, data: null, fetchedAt: 0 };

/**
 * Fetches student verification status, student referral credits, and audience
 * from the `getSubscriptionOffer` Cloud Function (cached 30s per user).
 */
export async function fetchSubscriptionOffer(uid = null, force = false) {
  const now = Date.now();
  if (
    !force &&
    uid &&
    offerCache.uid === uid &&
    offerCache.data &&
    now - offerCache.fetchedAt < 30 * 1000
  ) {
    return offerCache.data;
  }
  const fn = httpsCallable(functions, 'getSubscriptionOffer');
  const res = await fn();
  const data = res?.data || {};
  const normalized = {
    ...data,
    studentVerification: parseStudentVerification(data.studentVerification),
    studentReferral: data.studentReferral || { enabled: false, credits: 0, price: 699 },
  };
  if (uid) {
    offerCache = { uid, data: normalized, fetchedAt: now };
  }
  return normalized;
}

export function invalidateSubscriptionOfferCache() {
  offerCache = { uid: null, data: null, fetchedAt: 0 };
}

export async function startStudentVerification(email) {
  const fn = httpsCallable(functions, 'startStudentVerification');
  const res = await fn({ email: String(email || '').trim().toLowerCase(), useHelper: true });
  return res?.data || {};
}

export async function confirmStudentEmail() {
  const fn = httpsCallable(functions, 'confirmStudentEmail');
  const res = await fn();
  const data = res?.data || {};
  if (data.verified === true) {
    const verification = parseStudentVerification(data);
    if (verification) {
      invalidateSubscriptionOfferCache();
      return { verified: true, verification };
    }
  }
  return {
    verified: false,
    message:
      typeof data.message === 'string' && data.message.trim()
        ? data.message.trim()
        : "We haven't seen the link tapped yet. Open the email from Andes (check Spam too), tap the link, then come back here.",
  };
}

/**
 * Cart-separation helpers matching `andes_now_user` Rounds 8 & 9
 * (`cart_controller.dart`, `plan_cover_service.dart`, and `plan_perks.ts`).
 */
export function planAllowanceFor(item, serviceMode = 'regular', activeSub = null) {
  if (!activeSub?.active || !item) return null;
  if (activeSub.unlimited || activeSub.employeeBenefit) return 'unlimited';
  if (activeSub.kind === 'perks') return null;
  const kgKey = activeSub.kind !== 'piece' ? planKgServiceKeyFor(item, serviceMode) : null;
  if (kgKey && kgKey === activeSub.kgService && Number(activeSub.planKg || 0) > 0) {
    return 'kg';
  }
  const pieceKey = activeSub.kind !== 'kg' ? planPieceKeyFor(item, serviceMode) : null;
  if (pieceKey && Number(activeSub.pieces?.[pieceKey] || 0) > 0) {
    return pieceKey;
  }
  return null;
}

export function canAddToPlan(item, serviceMode = 'regular', activeSub = null) {
  return Boolean(
    activeSub?.active &&
      activeSub.canUsePlanPickup &&
      planAllowanceFor(item, serviceMode, activeSub) !== null
  );
}

export function planPiecesLeftLive(allowance, activeSub, cart = [], cartBillingMode = '') {
  if (!activeSub?.active || !allowance) return 0;
  if (allowance === 'unlimited' || activeSub.unlimited || activeSub.employeeBenefit) {
    return Infinity;
  }
  if (allowance === 'kg') {
    return Math.max(0, Number(activeSub.remainingKg || 0));
  }
  let left = Math.max(0, Math.floor(Number(activeSub.piecesLeft?.[allowance] || 0)));
  if (cartBillingMode === 'plan' && Array.isArray(cart)) {
    for (const item of cart) {
      const itemMode = item?.serviceMode || 'regular';
      if (planPieceKeyFor(item, itemMode) === allowance) {
        left -= Math.floor(Number(item?.quantity || 0));
      }
    }
  }
  return Math.max(0, left);
}

export function planRoomFor(item, activeSub, cart = [], cartBillingMode = '') {
  const mode = item?.serviceMode || 'regular';
  const pk = planAllowanceFor(item, mode, activeSub);
  if (!pk) return 0;
  if (pk === 'unlimited' || activeSub?.unlimited || activeSub?.employeeBenefit) return Infinity;
  if (pk === 'kg') return 99;
  let others = 0;
  if (cartBillingMode === 'plan' && Array.isArray(cart)) {
    for (const line of cart) {
      if (line.id === item.id) continue;
      const lineMode = line?.serviceMode || 'regular';
      if (planPieceKeyFor(line, lineMode) === pk) {
        others += Math.floor(Number(line?.quantity || 0));
      }
    }
  }
  const room = Math.floor(Number(activeSub.piecesLeft?.[pk] || 0)) - others;
  return room < 0 ? 0 : room;
}

export function planDiscountAppliesToItem(item, activeSub, cartMode = 'regular') {
  if (!activeSub?.active || activeSub.unlimited || Number(activeSub.discountPercent || 0) <= 0) {
    return false;
  }
  if (!item || item.isFeaturedDeal || isExpressOrPremiumItem(item, cartMode)) {
    return false;
  }
  const cat = String(item.mainCategory || item.category || '').trim().toLowerCase();
  if (cat.startsWith('premium') || cat === 'steal deal' || cat === 'steal_deal' || cat === 'deal') {
    return false;
  }
  const scope = activeSub.discountScope || 'all';
  if (scope === 'categories') {
    return Array.isArray(activeSub.discountCategories) && activeSub.discountCategories.includes(cat);
  }
  if (scope === 'services') {
    const cleanedName = String(item.name || item.displayName || '')
      .replace(/_(regular|instant|premium|deal)$/i, '')
      .replace(/_/g, ' ')
      .trim()
      .toLowerCase();
    return Array.isArray(activeSub.discountServices) && activeSub.discountServices.includes(cleanedName);
  }
  return true;
}

export function computePaidOrderPlanDiscount(
  activeSub,
  cart = [],
  cartMode = 'regular',
  cartBillingMode = 'paid'
) {
  const empty = { discount: 0, percent: 0, label: '', orderFields: null };
  if (
    !activeSub?.active ||
    activeSub.unlimited ||
    activeSub.employeeBenefit ||
    cartBillingMode === 'plan' ||
    !(Number(activeSub.discountPercent || 0) > 0) ||
    !Array.isArray(cart) ||
    cart.length === 0
  ) {
    return empty;
  }
  let base = 0;
  for (const item of cart) {
    const qty = Number(item?.quantity || 0);
    const unitPrice = Number(item?.price || 0);
    const amount = round2(qty * unitPrice);
    if (amount <= 0) continue;
    if (planDiscountAppliesToItem(item, activeSub, cartMode)) {
      base += amount;
    }
  }
  const percent = Math.trunc(Number(activeSub.discountPercent || 0));
  const discount = round2((base * percent) / 100);
  if (discount <= 0) return empty;
  return {
    discount,
    percent,
    label: `Plan discount (${percent}% off)`,
    orderFields: {
      planPercentOff: {
        percent,
        scope: activeSub.discountScope || 'all',
        categories: activeSub.discountCategories || [],
        services: activeSub.discountServices || [],
        planId: activeSub.planId || '',
        estimate: discount,
      },
    },
  };
}

/**
 * Full client-side mirror of `andes_now_rider/functions/src/subscription_cover.ts`
 * supporting kg, piece (iron / dry_cleaning / shoe_cleaning), and combined plans.
 * Non-unlimited plans apply ONLY when `cartBillingMode === 'plan'`.
 */
export function computePlanCoverEstimate(activeSub, cart, cartMode = 'regular', cartBillingMode = '') {
  const empty = {
    usesPlan: false,
    fullyCovered: false,
    estimatedCoverAmount: 0,
    coveredKg: 0,
    coveredPieces: {},
    coveredLines: [],
    extraLines: [],
    lineBreakdown: {},
    reason: null,
    orderFields: null,
  };

  if (!activeSub?.active || !Array.isArray(cart) || cart.length === 0) {
    return empty;
  }

  // Unlimited Employee Benefit covers EVERY item (regular, instant, premium, wash, iron, dry clean, shoes) at ₹0.
  if (activeSub.unlimited || activeSub.employeeBenefit) {
    let totalCartValue = 0;
    const coveredLines = [];
    const lineBreakdown = {};
    for (const item of cart) {
      const qty = Number(item.quantity || 0);
      const unitPrice = Number(item.price || 0);
      const subtotal = round2(qty * unitPrice);
      if (qty <= 0 || subtotal <= 0) continue;
      totalCartValue = round2(totalCartValue + subtotal);
      coveredLines.push({
        name: item.name || item.displayName || '',
        unit: item.unit === 'kg' ? 'kg' : 'piece',
        qty,
        amount: subtotal,
      });
      lineBreakdown[item.id] = {
        coveredQty: qty,
        extraQty: 0,
        coveredAmount: subtotal,
        extraAmount: 0,
        bucket: 'unlimited',
      };
    }
    if (totalCartValue <= 0) return empty;
    return {
      usesPlan: true,
      unlimited: true,
      employeeBenefit: true,
      fullyCovered: true,
      estimatedCoverAmount: totalCartValue,
      coveredKg: 0,
      coveredPieces: {},
      coveredLines,
      extraLines: [],
      lineBreakdown,
      reason: null,
      orderFields: {
        usesSubscription: true,
        subscriptionEmployeeBenefit: true,
        subscriptionEstimate: {
          usesPlan: true,
          unlimited: true,
          discount: totalCartValue,
          coveredKg: 0,
          coveredPieces: {},
          covered: coveredLines,
          extra: [],
        },
      },
    };
  }

  // Non-unlimited plans only cover orders placed in 'plan' cart mode (paid carts never touch plan).
  if (activeSub.kind === 'perks' || cartBillingMode !== 'plan') {
    return empty;
  }

  if (cartMode === 'instant') {
    return empty;
  }

  if (
    typeof activeSub.pickupsLeft === 'number' &&
    activeSub.pickupsLeft <= 0 &&
    !(Number(activeSub.extraPickupFee || 0) > 0)
  ) {
    return { ...empty, reason: 'pickups_used' };
  }

  let kgLeft = activeSub.kind === 'piece' ? 0 : Math.max(0, Number(activeSub.remainingKg || 0));
  const piecesLeft = {};
  for (const k of PIECE_KEYS) {
    piecesLeft[k] =
      activeSub.kind === 'kg' ? 0 : Math.max(0, Math.floor(Number(activeSub.piecesLeft?.[k] || 0)));
  }

  let coveredAmount = 0;
  let coveredKg = 0;
  const coveredPieces = {};
  const coveredLines = [];
  const extraLines = [];
  const lineBreakdown = {};
  let totalCartValue = 0;

  for (const item of cart) {
    const qty = Number(item.quantity || 0);
    const unitPrice = Number(item.price || 0);
    const subtotal = round2(qty * unitPrice);
    if (qty <= 0 || subtotal <= 0) continue;
    totalCartValue = round2(totalCartValue + subtotal);

    const itemName = item.name || item.displayName || '';
    const kgKey = activeSub.kind !== 'piece' ? planKgServiceKeyFor(item, cartMode) : null;
    const pieceKey = activeSub.kind !== 'kg' ? planPieceKeyFor(item, cartMode) : null;

    if (kgKey && kgKey === activeSub.kgService && kgLeft > 0) {
      const covered = round2(Math.min(kgLeft, qty));
      const extra = round2(Math.max(0, qty - covered));
      const discount = round2(Math.min(subtotal, covered * unitPrice));
      const extraAmt = round2(Math.max(0, subtotal - discount));

      kgLeft = round2(kgLeft - covered);
      coveredKg = round2(coveredKg + covered);
      coveredAmount = round2(coveredAmount + discount);

      coveredLines.push({ name: itemName, unit: 'kg', qty: covered, amount: discount });
      if (extra > 0) {
        extraLines.push({ name: itemName, unit: 'kg', qty: extra, amount: extraAmt });
      }
      lineBreakdown[item.id] = {
        coveredQty: covered,
        extraQty: extra,
        coveredAmount: discount,
        extraAmount: extraAmt,
        bucket: kgKey,
      };
      continue;
    }

    if (pieceKey && piecesLeft[pieceKey] > 0) {
      const intQty = Math.floor(qty);
      const covered = Math.min(piecesLeft[pieceKey], intQty);
      const extra = Math.max(0, intQty - covered);
      const discount = round2(Math.min(subtotal, covered * unitPrice));
      const extraAmt = round2(Math.max(0, subtotal - discount));

      piecesLeft[pieceKey] -= covered;
      coveredPieces[pieceKey] = (coveredPieces[pieceKey] || 0) + covered;
      coveredAmount = round2(coveredAmount + discount);

      coveredLines.push({ name: itemName, unit: 'piece', qty: covered, amount: discount });
      if (extra > 0) {
        extraLines.push({ name: itemName, unit: 'piece', qty: extra, amount: extraAmt });
      }
      lineBreakdown[item.id] = {
        coveredQty: covered,
        extraQty: extra,
        coveredAmount: discount,
        extraAmount: extraAmt,
        bucket: pieceKey,
      };
      continue;
    }

    extraLines.push({
      name: itemName,
      unit: item.unit === 'kg' ? 'kg' : 'piece',
      qty,
      amount: subtotal,
    });
    lineBreakdown[item.id] = {
      coveredQty: 0,
      extraQty: qty,
      coveredAmount: 0,
      extraAmount: subtotal,
      bucket: null,
    };
  }

  if (coveredAmount <= 0) {
    return empty;
  }

  const fullyCovered = extraLines.length === 0 && coveredAmount >= totalCartValue;

  return {
    usesPlan: true,
    fullyCovered,
    estimatedCoverAmount: round2(coveredAmount),
    coveredKg,
    coveredPieces,
    coveredLines,
    extraLines,
    lineBreakdown,
    reason: null,
    orderFields: {
      usesSubscription: true,
      subscriptionEstimate: {
        usesPlan: true,
        discount: round2(coveredAmount),
        coveredKg,
        coveredPieces,
        covered: coveredLines,
        extra: extraLines,
      },
    },
  };
}

/**
 * Checks whether a catalog service is included in the user's active pass,
 * and how many covered units remain after accounting for plan items in cart.
 */
export function getServicePassCoverage(
  service,
  activeSub,
  cart = [],
  cartMode = 'regular',
  cartBillingMode = ''
) {
  if (!activeSub?.active || !service) {
    return { eligible: false, remainingAfterCart: 0, bucket: null };
  }
  if (activeSub.unlimited || activeSub.employeeBenefit) {
    return {
      eligible: true,
      unlimited: true,
      remainingAfterCart: Infinity,
      totalLeft: Infinity,
      bucket: 'unlimited',
      unit: 'all',
    };
  }
  if (!canAddToPlan(service, cartMode, activeSub)) {
    return { eligible: false, remainingAfterCart: 0, bucket: null };
  }

  const allowance = planAllowanceFor(service, cartMode, activeSub);
  if (allowance === 'kg') {
    const remainingAfterCart = planPiecesLeftLive('kg', activeSub, cart, cartBillingMode);
    return {
      eligible: true,
      remainingAfterCart,
      totalLeft: activeSub.remainingKg,
      bucket: activeSub.kgService,
      unit: 'kg',
    };
  }

  if (allowance) {
    const totalLeft = Math.max(0, Math.floor(Number(activeSub.piecesLeft?.[allowance] || 0)));
    const remainingAfterCart = planPiecesLeftLive(allowance, activeSub, cart, cartBillingMode);
    return {
      eligible: true,
      remainingAfterCart,
      totalLeft,
      bucket: allowance,
      unit: 'piece',
    };
  }

  return { eligible: false, remainingAfterCart: 0, bucket: null };
}

/**
 * Recommends the best-value Andes Pass for a non-subscriber's current cart
 * whenever their cart contains pass-eligible items (Dry Cleaning, Ironing, or Wash kg).
 */
export function findBestPassUpsell(cart = [], plans = [], activeSub = null, cartMode = 'regular') {
  if (activeSub?.active || cartMode === 'instant' || !Array.isArray(cart) || cart.length === 0) {
    return null;
  }
  if (!Array.isArray(plans) || plans.length === 0) return null;

  let best = null;

  for (const plan of plans) {
    if (!plan || plan.price <= 0 || plan.kind === 'perks') continue;
    const simulatedSub = {
      active: true,
      kind: plan.kind,
      kgService: plan.kgService,
      planKg: plan.kg,
      remainingKg: plan.kg,
      pieces: plan.pieces || {},
      piecesLeft: { ...(plan.pieces || {}) },
      pickupsLeft: null,
      extraPickupFee: 0,
    };
    const cover = computePlanCoverEstimate(simulatedSub, cart, cartMode, 'plan');
    if (!cover.usesPlan || cover.estimatedCoverAmount <= 0) continue;

    // Only recommend when the cart has meaningful match (covers >= ₹120 or >= 2 eligible pieces)
    const totalCoveredPieces = Object.values(cover.coveredPieces || {}).reduce((s, n) => s + n, 0);
    if (cover.estimatedCoverAmount < 120 && totalCoveredPieces < 2 && cover.coveredKg < 2) {
      continue;
    }

    const immediateSavings = round2(cover.estimatedCoverAmount - plan.price);
    const remainingIron = Math.max(0, (plan.pieces?.iron || 0) - (cover.coveredPieces?.iron || 0));
    const remainingDc = Math.max(
      0,
      (plan.pieces?.dry_cleaning || 0) - (cover.coveredPieces?.dry_cleaning || 0)
    );
    const remainingKg = Math.max(0, round2((plan.kg || 0) - cover.coveredKg));

    // Score prefers plans that immediately beat cart price, or highest coverage-to-price ratio
    const score =
      immediateSavings > 0
        ? 1000 + immediateSavings
        : (cover.estimatedCoverAmount / plan.price) * 500 - plan.price * 0.05;

    if (!best || score > best.score) {
      best = {
        plan,
        coveredNow: cover.estimatedCoverAmount,
        immediateSavings,
        remainingIron,
        remainingDc,
        remainingKg,
        score,
      };
    }
  }

  return best;
}
