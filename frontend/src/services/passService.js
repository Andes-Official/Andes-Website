import { doc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';
import { getWebsiteEnvironment } from './appConfigService';

export const DEFAULT_ANDES_PASS_ID = 'andes_pass';

export const DEFAULT_ANDES_PASS = {
  id: DEFAULT_ANDES_PASS_ID,
  label: 'Andes Pass',
  subtitle: 'VIP laundry perks on every order',
  promoTag: "NEW YEAR'S EVE SPECIAL · ₹49 ONLY",
  price: 49,
  originalPrice: 99,
  validityDays: 30,
  active: true,
  recurringEligible: true,
  freeDeliveryAbove: 149,
  regularFreeDeliveryAbove: 300,
  regularDeliveryFee: 30,
  steamIroningRate: 10,
  regularSteamIroningRate: 15,
  separateWash: true,
  freeSteamIroningUpgrade: true,
  prioritySupport: true,
  prioritySlots: true,
  ecoFriendly: true,
  guarantee120Min: true,
  orderPerks: [
    { key: 'separateWash', label: '100% separate wash', enabled: true },
    { key: 'freeSteamIroningUpgrade', label: 'Free steam ironing upgrade (₹10/cloth)', enabled: true },
    { key: 'prioritySlots', label: 'Priority pickup & delivery slots', enabled: true },
    { key: 'prioritySupport', label: 'Priority customer support', enabled: true },
    { key: 'ecoFriendly', label: 'Eco-friendly care', enabled: true },
    { key: 'guarantee120Min', label: '120-min guaranteed issue resolution', enabled: true },
  ],
  comparisonRows: [
    {
      feature: 'Membership Price & Validity',
      regular: 'Free (pay per order)',
      pass: "₹49 New Year's Eve Special (regular ₹99), 30 days validity",
    },
    {
      feature: 'Pickup & Delivery Charges',
      regular: '₹30 on orders ₹149 to ₹299; free on ₹300+',
      pass: 'Free pickup & delivery on all orders ₹149+',
    },
    {
      feature: 'Wash Type',
      regular: '100% separate RO-water wash (standard queue)',
      pass: 'Priority 100% separate RO-water wash',
    },
    {
      feature: 'Steam Ironing',
      regular: '₹15 per cloth',
      pass: 'Steam ironing at ₹10 per cloth (normally ₹15)',
    },
    {
      feature: 'Customer Support',
      regular: 'Standard customer support',
      pass: 'Priority customer support',
    },
    {
      feature: 'Pickup & Delivery Slots',
      regular: 'Fixed slot: 6 PM to 10 PM',
      pass: 'Priority slots (preferred timing)',
    },
    {
      feature: 'Issue Resolution Time',
      regular: '48 to 72 hours',
      pass: '120 minutes guaranteed issue resolution',
    },
  ],
};

let passCache = null;
let passCacheAt = 0;
const PASS_TTL_MS = 5 * 60 * 1000;

const membershipCache = new Map();
const MEMBERSHIP_TTL_MS = 30 * 1000;

function toDateObj(v) {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  if (typeof v === 'number' && Number.isFinite(v)) return new Date(v);
  if (typeof v === 'string') {
    const ms = Date.parse(v);
    return Number.isFinite(ms) ? new Date(ms) : null;
  }
  if (typeof v === 'object' && typeof v.seconds === 'number') return new Date(v.seconds * 1000);
  if (typeof v === 'object' && typeof v._seconds === 'number') return new Date(v._seconds * 1000);
  return null;
}

function normalizePassComparisonRows(rows) {
  if (!Array.isArray(rows)) return DEFAULT_ANDES_PASS.comparisonRows;
  const sanitize = (val) =>
    typeof val === 'string'
      ? val
          .replace(/mixed\s+wash\s+if\s+load\s+is\s+high/gi, '100% separate RO-water wash (standard queue)')
          .replace(/free\s+steam\s+ironing\s+upgrade,\s*₹?\s*10\s*per\s*cloth/gi, 'Steam ironing at ₹10 per cloth (normally ₹15)')
          .replace(/fixed\s+6\s+to\s+10\s+slot\s+only/gi, 'Fixed slot: 6 PM to 10 PM')
          .replace(/free\s+only\s+above\s+₹?\s*300/gi, 'free on ₹300+')
          .replace(/all\s+orders\s+above\s+₹?\s*149/gi, 'all orders ₹149+')
      : val;
  return rows.map((row) => ({
    ...row,
    regular: sanitize(row?.regular),
    pass: sanitize(row?.pass),
  }));
}

function applyPreviewOfferCopy(plan) {
  if (!plan || getWebsiteEnvironment() !== 'preview') return plan;
  const price = Number(plan.price) || 49;
  const rawTag = String(plan.promoTag || '');
  const promoTag = /christmas/i.test(rawTag)
    ? `NEW YEAR'S EVE SPECIAL · ₹${price} ONLY`
    : rawTag;
  const replaceCopy = (val) =>
    typeof val === 'string'
      ? val
          .replace(/during\s+christmas\s*week/gi, "New Year's Eve Special")
          .replace(/christmas\s*week(?:\s*offer)?/gi, "New Year's Eve Special")
      : val;
  const comparisonRows = Array.isArray(plan.comparisonRows)
    ? plan.comparisonRows.map((row) => ({
        ...row,
        pass: replaceCopy(row?.pass),
        regular: replaceCopy(row?.regular),
      }))
    : plan.comparisonRows;
  return { ...plan, promoTag, comparisonRows };
}

export async function fetchAndesPassPlan(force = false) {
  if (!force && passCache && Date.now() - passCacheAt < PASS_TTL_MS) {
    return passCache;
  }
  try {
    const snap = await getDoc(doc(db, 'andes_pass_plans', DEFAULT_ANDES_PASS_ID));
    if (snap.exists()) {
      const d = snap.data() || {};
      passCache = applyPreviewOfferCopy({
        ...DEFAULT_ANDES_PASS,
        ...d,
        id: snap.id,
        price: Number(d.price ?? DEFAULT_ANDES_PASS.price) || 49,
        originalPrice: Number(d.originalPrice ?? DEFAULT_ANDES_PASS.originalPrice) || 99,
        validityDays: Number(d.validityDays ?? DEFAULT_ANDES_PASS.validityDays) || 30,
        freeDeliveryAbove: Number(d.freeDeliveryAbove ?? DEFAULT_ANDES_PASS.freeDeliveryAbove),
        steamIroningRate: Number(d.steamIroningRate ?? DEFAULT_ANDES_PASS.steamIroningRate),
        regularSteamIroningRate: Number(d.regularSteamIroningRate ?? DEFAULT_ANDES_PASS.regularSteamIroningRate),
        orderPerks: Array.isArray(d.orderPerks) && d.orderPerks.length > 0 ? d.orderPerks : DEFAULT_ANDES_PASS.orderPerks,
        comparisonRows: normalizePassComparisonRows(
          Array.isArray(d.comparisonRows) && d.comparisonRows.length > 0
            ? d.comparisonRows
            : DEFAULT_ANDES_PASS.comparisonRows
        ),
      });
      passCacheAt = Date.now();
      return passCache;
    }
  } catch {
    // Fall back safely to Dec 2026 PDF defaults
  }
  passCache = applyPreviewOfferCopy({
    ...DEFAULT_ANDES_PASS,
    comparisonRows: normalizePassComparisonRows(DEFAULT_ANDES_PASS.comparisonRows),
  });
  passCacheAt = Date.now();
  return passCache;
}

export function invalidateLiveMembershipCache(uid) {
  if (uid) membershipCache.delete(uid);
  else membershipCache.clear();
}

export async function fetchLiveMembershipStatus(uid, force = false) {
  if (!uid) return null;
  const hit = membershipCache.get(uid);
  if (!force && hit && Date.now() - hit.at < MEMBERSHIP_TTL_MS) {
    return hit.data;
  }
  try {
    const fn = httpsCallable(functions, 'getMembershipStatus');
    const res = await fn({});
    const data = res.data || null;
    if (data) {
      membershipCache.set(uid, { data, at: Date.now() });
    }
    return data;
  } catch {
    try {
      const fn = httpsCallable(functions, 'getPassStatus');
      const res = await fn({});
      return { pass: res.data || null };
    } catch {
      return null;
    }
  }
}

export function getActivePassSummary(userDoc, liveMembership = null) {
  const livePass = liveMembership?.pass || (liveMembership && typeof liveMembership.inheritedFromEmployeeBenefit === 'boolean' ? liveMembership : null);
  if (livePass && typeof livePass.active === 'boolean') {
    const expiryDate = livePass.expiryMs ? new Date(livePass.expiryMs) : null;
    return {
      ...livePass,
      expiryDate,
      daysLeft:
        livePass.daysLeft !== null && livePass.daysLeft !== undefined
          ? livePass.daysLeft
          : expiryDate
          ? Math.max(0, Math.ceil((expiryDate.getTime() - Date.now()) / 86400000))
          : null,
    };
  }

  const u = userDoc && typeof userDoc === 'object' ? userDoc : {};
  const isEmployee = Boolean(
    u.subscriptionActive === true &&
      (u.subscriptionEmployeeBenefit === true ||
        u.subscriptionPlan?.unlimited === true ||
        u.subscriptionPlan?.employeeBenefit === true)
  );
  if (isEmployee) {
    return {
      active: true,
      expired: false,
      revoked: false,
      inheritedFromEmployeeBenefit: true,
      legacyFromSubscription: false,
      planId: DEFAULT_ANDES_PASS_ID,
      label: 'Andes Pass (Included)',
      expiryDate: null,
      daysLeft: null,
      recurringEligible: false,
      freeDeliveryAbove: 0,
      steamIroningRate: 0,
      regularSteamIroningRate: 15,
      separateWash: true,
      freeSteamIroningUpgrade: true,
      prioritySupport: true,
      prioritySlots: true,
      ecoFriendly: true,
      guarantee120Min: true,
      orderPerks: DEFAULT_ANDES_PASS.orderPerks,
    };
  }

  const expiryDate = toDateObj(u.passExpiryDate);
  const nowMs = Date.now();
  const active = Boolean(u.passActive === true && u.passRevoked !== true && (!expiryDate || expiryDate.getTime() > nowMs));
  const expired = Boolean(u.passActive === true && u.passRevoked !== true && expiryDate && expiryDate.getTime() <= nowMs);

  if (active || expired) {
    const p = u.passPlan && typeof u.passPlan === 'object' ? u.passPlan : DEFAULT_ANDES_PASS;
    return {
      active,
      expired,
      revoked: u.passRevoked === true,
      inheritedFromEmployeeBenefit: false,
      legacyFromSubscription: false,
      planId: u.passPlanId || DEFAULT_ANDES_PASS_ID,
      label: u.passPlanLabel || p.label || 'Andes Pass',
      expiryDate,
      daysLeft: active && expiryDate ? Math.max(0, Math.ceil((expiryDate.getTime() - nowMs) / 86400000)) : 0,
      recurringEligible: p.recurringEligible !== false,
      freeDeliveryAbove: active ? Number(p.freeDeliveryAbove ?? 149) : null,
      steamIroningRate: active ? Number(p.steamIroningRate ?? 10) : null,
      regularSteamIroningRate: Number(p.regularSteamIroningRate ?? 15),
      separateWash: active ? p.separateWash !== false : false,
      freeSteamIroningUpgrade: active ? p.freeSteamIroningUpgrade !== false : false,
      prioritySupport: active ? p.prioritySupport !== false : false,
      prioritySlots: active ? p.prioritySlots !== false : false,
      ecoFriendly: active ? p.ecoFriendly !== false : false,
      guarantee120Min: active ? p.guarantee120Min !== false : false,
      orderPerks: Array.isArray(p.orderPerks) ? p.orderPerks : DEFAULT_ANDES_PASS.orderPerks,
    };
  }

  // Legacy kind === 'perks' fallback while existing Pass holders finish their term
  const legacyExp = toDateObj(u.subscriptionExpiryDate);
  if (
    u.subscriptionActive === true &&
    u.subscriptionPlan?.kind === 'perks' &&
    (!legacyExp || legacyExp.getTime() > nowMs)
  ) {
    return {
      active: true,
      expired: false,
      revoked: false,
      inheritedFromEmployeeBenefit: false,
      legacyFromSubscription: true,
      planId: u.subscriptionPlanId || DEFAULT_ANDES_PASS_ID,
      label: u.subscriptionPlan?.label || 'Andes Pass',
      expiryDate: legacyExp,
      daysLeft: legacyExp ? Math.max(0, Math.ceil((legacyExp.getTime() - nowMs) / 86400000)) : null,
      recurringEligible: true,
      freeDeliveryAbove: Number(u.subscriptionPlan?.freeDeliveryAbove ?? 149),
      steamIroningRate: 10,
      regularSteamIroningRate: 15,
      separateWash: u.subscriptionPlan?.separateWash !== false,
      freeSteamIroningUpgrade: u.subscriptionPlan?.freeSteamIroningUpgrade !== false,
      prioritySupport: u.subscriptionPlan?.support24x7 !== false,
      prioritySlots: u.subscriptionPlan?.prioritySlots !== false,
      ecoFriendly: u.subscriptionPlan?.ecoFriendly !== false,
      guarantee120Min: u.subscriptionPlan?.guarantee120Min !== false,
      orderPerks: DEFAULT_ANDES_PASS.orderPerks,
    };
  }

  return {
    active: false,
    expired: false,
    revoked: false,
    inheritedFromEmployeeBenefit: false,
    legacyFromSubscription: false,
    planId: '',
    label: '',
    expiryDate: null,
    daysLeft: null,
    recurringEligible: true,
    freeDeliveryAbove: null,
    steamIroningRate: null,
    regularSteamIroningRate: 15,
    separateWash: false,
    freeSteamIroningUpgrade: false,
    prioritySupport: false,
    prioritySlots: false,
    ecoFriendly: false,
    guarantee120Min: false,
    orderPerks: [],
  };
}

export async function activateAndesPassZohoServer({ paymentId, sessionId, signature, passId = DEFAULT_ANDES_PASS_ID }) {
  const fn = httpsCallable(functions, 'activateAndesPassZoho');
  const res = await fn({ paymentId, sessionId, signature, passId });
  invalidateLiveMembershipCache();
  return res.data || {};
}

export function hasActivePassSteamUpgrade(
  passSummary,
  activeSubscription = null,
  serviceMode = 'regular',
  cartBillingMode = ''
) {
  return Boolean(
    passSummary?.active &&
      !passSummary.inheritedFromEmployeeBenefit &&
      passSummary.freeSteamIroningUpgrade !== false &&
      passSummary.steamIroningRate !== null &&
      passSummary.steamIroningRate !== undefined &&
      !activeSubscription?.unlimited &&
      serviceMode !== 'instant' &&
      cartBillingMode !== 'plan'
  );
}

export function isPlainRegularIronService(service, serviceMode = 'regular') {
  if (
    !service ||
    serviceMode === 'instant' ||
    service.instantOnly ||
    service.isSpecialKgService ||
    String(service.unit || '').toLowerCase() === 'kg'
  ) {
    return false;
  }
  const cleanName = String(service.name || service.displayName || '')
    .replace(/_(regular|instant|premium|deal)$/i, '')
    .trim();
  return /^(iron|ironing|press|pressing|only\s*iron)$/i.test(cleanName) ||
    /^iron\s*\(\s*standard\s*\)$/i.test(cleanName);
}

export function isRegularSteamIronService(service, serviceMode = 'regular') {
  if (
    !service ||
    serviceMode === 'instant' ||
    service.instantOnly ||
    service.isSpecialKgService ||
    String(service.unit || '').toLowerCase() === 'kg'
  ) {
    return false;
  }
  const hay = `${service.name || ''} ${service.displayName || ''}`
    .toLowerCase()
    .replace(/[_-]+/g, ' ');
  if (/\bwash\b/.test(hay)) return false;
  return /\bsteam\s*iron/.test(hay);
}

export function getPassAdjustedServicePrice(
  service,
  passSummary,
  activeSubscription = null,
  serviceMode = 'regular',
  cartBillingMode = ''
) {
  const basePrice = Number(service?.price || 0);
  const baseOriginal = Number(service?.original || basePrice);
  if (
    hasActivePassSteamUpgrade(passSummary, activeSubscription, serviceMode, cartBillingMode) &&
    isRegularSteamIronService(service, serviceMode)
  ) {
    const passRate = Math.max(0, Number(passSummary.steamIroningRate ?? 10));
    if (basePrice > passRate + 0.001) {
      return {
        price: passRate,
        strikePrice: basePrice,
        isPassRate: true,
        savingPerUnit: Math.round((basePrice - passRate) * 100) / 100,
      };
    }
  }
  return {
    price: basePrice,
    strikePrice: baseOriginal,
    isPassRate: false,
    savingPerUnit: 0,
  };
}

export function resolvePassAutoUpgradedService(
  service,
  candidates = [],
  passSummary,
  activeSubscription = null,
  serviceMode = 'regular',
  asPlan = false
) {
  if (
    !asPlan &&
    !activeSubscription?.unlimited &&
    hasActivePassSteamUpgrade(passSummary, activeSubscription, serviceMode, 'paid') &&
    isPlainRegularIronService(service, serviceMode)
  ) {
    const list = Array.isArray(candidates) ? candidates : [];
    const steamSvc = list.find((c) => isRegularSteamIronService(c, 'regular'));
    if (steamSvc) {
      return {
        service: steamSvc,
        upgradedFrom: service,
        passRate: Math.max(0, Number(passSummary.steamIroningRate ?? 10)),
      };
    }
  }
  return { service, upgradedFrom: null, passRate: null };
}

export function computeEffectiveDeliveryMembership(activePass, activeSubscription) {
  if (activePass?.active && !activeSubscription?.active) {
    return {
      active: true,
      unlimited: false,
      freeDeliveryAbove: activePass.freeDeliveryAbove ?? 149,
      kind: 'perks',
    };
  }
  if (activePass?.active && activeSubscription?.active && !activeSubscription.unlimited) {
    const subThresh = activeSubscription.freeDeliveryAbove;
    const passThresh = activePass.freeDeliveryAbove ?? 149;
    const minThresh =
      subThresh !== null && subThresh !== undefined && Number.isFinite(Number(subThresh))
        ? Math.min(Number(subThresh), Number(passThresh))
        : Number(passThresh);
    return { ...activeSubscription, freeDeliveryAbove: minThresh };
  }
  return activeSubscription;
}

export function computeClientSteamIroningPassDiscount(cartItems, passSummary) {
  if (
    !passSummary?.active ||
    passSummary.inheritedFromEmployeeBenefit ||
    !passSummary.freeSteamIroningUpgrade ||
    passSummary.steamIroningRate === null ||
    !Array.isArray(cartItems)
  ) {
    return { discount: 0, qty: 0, rate: 10, lineDiscounts: {} };
  }
  const passRate = Math.max(0, Number(passSummary.steamIroningRate) || 0);
  let discount = 0;
  let qtyTotal = 0;
  const lineDiscounts = {};
  for (const item of cartItems) {
    if (
      !item ||
      item.isKg ||
      item.isSpecialKgService ||
      String(item.unit || '').toLowerCase() === 'kg'
    ) {
      continue;
    }
    const rawName = String(item.serviceName || item.name || item.key || '');
    if (/_(instant|premium)$/i.test(rawName)) continue;
    if (String(item.mode || item.speed || item.serviceMode || '').toLowerCase() === 'instant') continue;
    const hay = `${rawName} ${String(item.category || '')}`.toLowerCase().replace(/[_-]+/g, ' ');
    if (/\bwash\b/.test(hay)) continue;
    if (!/\bsteam\s*iron/.test(hay)) continue;
    const qty = Math.floor(Number(item.quantity ?? item.qty) || 0);
    const unitPrice = Number(item.price ?? item.unitPrice ?? 0);
    if (qty <= 0 || !(unitPrice > passRate + 0.001)) continue;
    const lineDisc = Math.round((unitPrice - passRate) * qty * 100) / 100;
    discount += lineDisc;
    qtyTotal += qty;
    if (item.id) {
      lineDiscounts[item.id] = {
        discount: lineDisc,
        unitPassRate: passRate,
        unitOriginalRate: unitPrice,
        qty,
      };
    }
  }
  return {
    discount: Math.round(discount * 100) / 100,
    qty: qtyTotal,
    rate: passRate,
    lineDiscounts,
  };
}
