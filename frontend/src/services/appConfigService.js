import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Live store configuration from `store_settings/config` + `dark_store_config/layout` —
 * mirrors `andes_now_user/lib/services/app_config_service.dart` and `service_area.dart`
 * so web, mobile, and Admin Portal share the exact same thresholds, time slots,
 * cashback, service details, high-demand areas, active Pune areas, and plan rules.
 */
export const SNOW_CALIBRATION_PRESETS = {
  gentle: { count: 24, mobileCount: 14, speed: 0.72, size: 0.85, wind: 0.7, opacity: 0.75 },
  normal: { count: 48, mobileCount: 26, speed: 0.95, size: 0.95, wind: 0.9, opacity: 0.88 },
  blizzard: { count: 95, mobileCount: 48, speed: 1.35, size: 1.1, wind: 1.4, opacity: 0.95 },
};

export const NY_CALIBRATION_PRESETS = {
  gentle: { confettiCount: 18, mobileConfettiCount: 10, bubblesCount: 8, speed: 0.75, size: 0.85, sway: 0.75, opacity: 0.75 },
  normal: { confettiCount: 34, mobileConfettiCount: 18, bubblesCount: 14, speed: 0.95, size: 0.95, sway: 0.95, opacity: 0.88 },
  celebration: { confettiCount: 68, mobileConfettiCount: 34, bubblesCount: 26, speed: 1.25, size: 1.1, sway: 1.25, opacity: 0.96 },
};

function clampNum(val, min, max, fallback) {
  if (val === '' || val === null || val === undefined) return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function parseSnowCalibration(raw, fallback = null, intensity = 'normal') {
  const preset = SNOW_CALIBRATION_PRESETS[intensity] || SNOW_CALIBRATION_PRESETS.normal;
  const src = raw && typeof raw === 'object' ? raw : {};
  const fb = fallback && typeof fallback === 'object' ? fallback : {};
  const pick = (camel, snake) =>
    src[camel] !== undefined ? src[camel] : src[snake] !== undefined ? src[snake] : fb[camel] !== undefined ? fb[camel] : fb[snake];
  return {
    count: Math.round(clampNum(pick('count', 'count'), 0, 160, preset.count)),
    mobileCount: Math.round(clampNum(pick('mobileCount', 'mobile_count'), 0, 90, preset.mobileCount)),
    speed: Number(clampNum(pick('speed', 'speed'), 0.25, 2.5, preset.speed).toFixed(2)),
    size: Number(clampNum(pick('size', 'size'), 0.4, 2.0, preset.size).toFixed(2)),
    wind: Number(clampNum(pick('wind', 'wind'), 0, 2.0, preset.wind).toFixed(2)),
    opacity: Number(clampNum(pick('opacity', 'opacity'), 0.15, 1.0, preset.opacity).toFixed(2)),
  };
}

export function parseNyCalibration(raw, fallback = null, intensity = 'normal') {
  const preset = NY_CALIBRATION_PRESETS[intensity] || NY_CALIBRATION_PRESETS.normal;
  const src = raw && typeof raw === 'object' ? raw : {};
  const fb = fallback && typeof fallback === 'object' ? fallback : {};
  const pick = (camel, snake) =>
    src[camel] !== undefined ? src[camel] : src[snake] !== undefined ? src[snake] : fb[camel] !== undefined ? fb[camel] : fb[snake];
  return {
    confettiCount: Math.round(clampNum(pick('confettiCount', 'confetti_count'), 0, 140, preset.confettiCount)),
    mobileConfettiCount: Math.round(clampNum(pick('mobileConfettiCount', 'mobile_confetti_count'), 0, 80, preset.mobileConfettiCount)),
    bubblesCount: Math.round(clampNum(pick('bubblesCount', 'bubbles_count'), 0, 60, preset.bubblesCount)),
    speed: Number(clampNum(pick('speed', 'speed'), 0.25, 2.5, preset.speed).toFixed(2)),
    size: Number(clampNum(pick('size', 'size'), 0.4, 2.0, preset.size).toFixed(2)),
    sway: Number(clampNum(pick('sway', 'sway'), 0, 2.0, preset.sway).toFixed(2)),
    opacity: Number(clampNum(pick('opacity', 'opacity'), 0.15, 1.0, preset.opacity).toFixed(2)),
  };
}

export const DEFAULT_WINTER_FEATURES = {
  snowfall: true,
  snowIntensity: 'normal',
  snowCalibration: SNOW_CALIBRATION_PRESETS.normal,
  fairyLights: true,
  santaHatLogo: true,
  footerScene: true,
  snowmanMascot: true,
  winterWearFilter: true,
  festiveAccents: true,
  visitorToggle: true,
};

export const DEFAULT_NY_DAILY_SCHEDULE = {
  enabled: false,
  days: [
    { date: '2026-12-28', snowPct: 65, confettiPct: 55, label: 'Winter meets New Year' },
    { date: '2026-12-29', snowPct: 50, confettiPct: 70, label: 'Sparkles rising' },
    { date: '2026-12-30', snowPct: 35, confettiPct: 85, label: 'Countdown building' },
    { date: '2026-12-31', snowPct: 20, confettiPct: 100, label: "New Year's Eve peak" },
    { date: '2027-01-01', snowPct: 15, confettiPct: 100, label: "New Year's Day 2027" },
    { date: '2027-01-02', snowPct: 10, confettiPct: 65, label: 'Fresh start glow' },
  ],
};

export function getIstDateKey(nowMs = Date.now()) {
  const ist = new Date(nowMs + 5.5 * 3600000);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseNyDailySchedule(raw, fallback = null) {
  const base = fallback && typeof fallback === 'object' ? fallback : DEFAULT_NY_DAILY_SCHEDULE;
  const src = raw && typeof raw === 'object' ? raw : base;
  const enabled = typeof src.enabled === 'boolean' ? src.enabled : Boolean(base.enabled);
  const rawDays = Array.isArray(src.days) ? src.days : Array.isArray(base.days) ? base.days : DEFAULT_NY_DAILY_SCHEDULE.days;
  const byDate = new Map();
  for (const entry of rawDays) {
    if (!entry || typeof entry !== 'object') continue;
    const date = String(entry.date || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const snowRaw = entry.snowPct !== undefined ? entry.snowPct : entry.snow_pct;
    const confettiRaw = entry.confettiPct !== undefined ? entry.confettiPct : entry.confetti_pct;
    byDate.set(date, {
      date,
      snowPct: Math.round(clampNum(snowRaw, 0, 100, 45)),
      confettiPct: Math.round(clampNum(confettiRaw, 0, 100, 100)),
      label: String(entry.label || '').trim().slice(0, 60),
    });
  }
  const days = Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 31);
  return {
    enabled,
    days: days.length > 0 ? days : DEFAULT_NY_DAILY_SCHEDULE.days,
  };
}

export function resolveNewYearDailyMix(newYearFeatures, nowMs = Date.now()) {
  const ny = newYearFeatures && typeof newYearFeatures === 'object' ? newYearFeatures : {};
  const snowDisabled = ny.snowEnabled === false;
  const manualSnowPct = snowDisabled ? 0 : Math.round(clampNum(ny.snowPct, 0, 100, 45));
  const sched = ny.dailySchedule;

  if (!sched || sched.enabled !== true || !Array.isArray(sched.days) || sched.days.length === 0) {
    return {
      snowPct: manualSnowPct,
      confettiPct: 100,
      source: 'manual',
      activeDate: getIstDateKey(nowMs),
      label: '',
    };
  }

  const today = getIstDateKey(nowMs);
  const days = [...sched.days]
    .filter((d) => d && /^\d{4}-\d{2}-\d{2}$/.test(d.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (days.length === 0) {
    return { snowPct: manualSnowPct, confettiPct: 100, source: 'manual', activeDate: today, label: '' };
  }

  const exact = days.find((d) => d.date === today);
  if (exact) {
    return {
      snowPct: snowDisabled ? 0 : Math.round(clampNum(exact.snowPct, 0, 100, 45)),
      confettiPct: Math.round(clampNum(exact.confettiPct, 0, 100, 100)),
      source: 'scheduled',
      activeDate: today,
      label: exact.label || '',
    };
  }

  if (today < days[0].date) {
    return {
      snowPct: snowDisabled ? 0 : Math.round(clampNum(days[0].snowPct, 0, 100, 45)),
      confettiPct: Math.round(clampNum(days[0].confettiPct, 0, 100, 100)),
      source: 'before_start',
      activeDate: today,
      label: days[0].label || '',
    };
  }

  const last = days[days.length - 1];
  if (today > last.date) {
    return {
      snowPct: snowDisabled ? 0 : Math.round(clampNum(last.snowPct, 0, 100, 45)),
      confettiPct: Math.round(clampNum(last.confettiPct, 0, 100, 100)),
      source: 'after_end',
      activeDate: today,
      label: last.label || '',
    };
  }

  // Linearly interpolate between surrounding scheduled dates
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  for (let i = 0; i < days.length - 1; i++) {
    const a = days[i];
    const b = days[i + 1];
    if (today > a.date && today < b.date) {
      const aMs = Date.parse(`${a.date}T00:00:00Z`);
      const bMs = Date.parse(`${b.date}T00:00:00Z`);
      const span = Math.max(1, bMs - aMs);
      const t = (todayMs - aMs) / span;
      const snowVal = a.snowPct + (b.snowPct - a.snowPct) * t;
      const confVal = a.confettiPct + (b.confettiPct - a.confettiPct) * t;
      return {
        snowPct: snowDisabled ? 0 : Math.round(clampNum(snowVal, 0, 100, 45)),
        confettiPct: Math.round(clampNum(confVal, 0, 100, 100)),
        source: 'interpolated',
        activeDate: today,
        label: a.label || '',
      };
    }
  }

  return { snowPct: manualSnowPct, confettiPct: 100, source: 'manual', activeDate: today, label: '' };
}

export const DEFAULT_NEW_YEAR_FEATURES = {
  confettiSparkles: true,
  snowEnabled: true,
  snowPct: 45,
  dailySchedule: DEFAULT_NY_DAILY_SCHEDULE,
  intensity: 'normal',
  style: 'champagne_gold',
  calibration: NY_CALIBRATION_PRESETS.normal,
  galaLights: true,
  logoCrown: true,
  footerScene: true,
  mascot: true,
  partyWearFilter: true,
  festiveAccents: true,
  visitorToggle: true,
};

export function getWebsiteEnvironment() {
  if (typeof window === 'undefined') return 'production';
  const host = String(window.location.hostname || '').toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('preview.') ||
    host.endsWith('.vercel.app')
  ) {
    return 'preview';
  }
  return 'production';
}

export const DEFAULT_APP_CONFIG = {
  minimumOrderValue: 149,
  freeDeliveryThreshold: 300,
  deliveryPolicy: {
    version: 1,
    mode: 'threshold',
    minOrderValue: 149,
    deliveryFee: 30,
    freeDeliveryAbove: 300,
    strikeDeliveryFee: 30,
    slabs: [
      { minOrder: 0, fee: 30 },
      { minOrder: 300, fee: 0 },
    ],
    subscriberMinOrderValue: 0,
    passFreeDeliveryAbove: 149,
    passDeliveryFee: 30,
    passPlanOrderFreeDelivery: true,
    instantFollowsPolicy: true,
    instantDeliveryFee: 30,
    instantFreeDeliveryAbove: 300,
  },
  standardTurnaroundHours: 48,
  instantEnabled: true,
  instantPausedMessage:
    'Andes Instant is currently paused due to high demand. Please choose our Regular 48-hour service for now.',
  subscriptionsEnabled: true,
  subscriptionPausedMessage:
    'Subscriptions are temporarily unavailable. Please check back later.',
  storeLat: 18.4916667,
  storeLng: 73.8190278,
  serviceRadiusKm: 10.0,
  outOfServiceMessage:
    'Sorry, we do not deliver to this area yet. Please choose an address closer to us, or check back soon.',
  highDemandAreas: null,
  activeDeliveryAreas: null, // live array from dark_store_config/layout.deliveryAreas
  cashback: {
    enabled: true,
    percent: 2,
    minOrder: 149,
    cap: 100,
  },
  bagsSectionEnabled: false,
  servicesCategoriesVisible: {},
  referrerReward: 100,
  refereeReward: 100,
  studentReferral: {
    enabled: false,
    price: 699,
    minOrderValue: 0,
  },
  familySchedule: {
    enabled: false,
    pickupWeekday: 3,
    deliveryWeekday: 5,
  },
  timeSlots: null,
  serviceDetails: {},
  aiChatEnabled: false,
  riderTipOptions: [10, 20, 30],
  riderTipMax: 200,
  websiteEnhancements: {
    environment: 'production',
    winterChristmasEnabled: true,
    newYearEnabled: false,
    activeSeasonalTheme: 'winter_christmas',
    features: DEFAULT_WINTER_FEATURES,
    newYearFeatures: DEFAULT_NEW_YEAR_FEATURES,
    production: {
      winterChristmasEnabled: true,
      newYearEnabled: false,
      activeSeasonalTheme: 'winter_christmas',
      features: DEFAULT_WINTER_FEATURES,
      newYearFeatures: DEFAULT_NEW_YEAR_FEATURES,
    },
    preview: {
      winterChristmasEnabled: true,
      newYearEnabled: false,
      activeSeasonalTheme: 'winter_christmas',
      features: DEFAULT_WINTER_FEATURES,
      newYearFeatures: DEFAULT_NEW_YEAR_FEATURES,
    },
  },
};

let cachedConfig = null;
let cachedAt = 0;
let inFlightConfigPromise = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

const VALID_SNOW_INTENSITIES = new Set(['gentle', 'normal', 'blizzard']);
const VALID_NY_INTENSITIES = new Set(['gentle', 'normal', 'celebration']);
const VALID_NY_STYLES = new Set(['champagne_gold', 'sapphire_silver', 'firework_carnival']);

function parseBoolFlag(primary, fallback, defVal = true) {
  if (typeof primary === 'boolean') return primary;
  if (typeof fallback === 'boolean') return fallback;
  return defVal;
}

function parseEnvEnhancements(node, fallbackNode = null) {
  const src = node && typeof node === 'object' ? node : {};
  const fb = fallbackNode && typeof fallbackNode === 'object' ? fallbackNode : {};
  const activeRaw = String(src.active_seasonal_theme ?? fb.active_seasonal_theme ?? '')
    .toLowerCase()
    .trim();

  let activeSeasonalTheme = 'winter_christmas';
  if (activeRaw === 'new_year') {
    activeSeasonalTheme = 'new_year';
  } else if (activeRaw === 'none') {
    activeSeasonalTheme = 'none';
  } else if (activeRaw === 'winter_christmas') {
    activeSeasonalTheme = 'winter_christmas';
  } else if (typeof src.new_year_enabled === 'boolean' && src.new_year_enabled) {
    activeSeasonalTheme = 'new_year';
  } else if (typeof src.winter_christmas_enabled === 'boolean') {
    activeSeasonalTheme = src.winter_christmas_enabled ? 'winter_christmas' : 'none';
  } else if (typeof fb.winter_christmas_enabled === 'boolean') {
    activeSeasonalTheme = fb.winter_christmas_enabled ? 'winter_christmas' : 'none';
  }

  const winterChristmasEnabled = activeSeasonalTheme === 'winter_christmas';
  const newYearEnabled = activeSeasonalTheme === 'new_year';

  const rawIntensity = String(src.snow_intensity ?? fb.snow_intensity ?? 'normal')
    .toLowerCase()
    .trim();
  const snowIntensity = VALID_SNOW_INTENSITIES.has(rawIntensity) ? rawIntensity : 'normal';

  const rawNyIntensity = String(src.ny_intensity ?? fb.ny_intensity ?? 'normal')
    .toLowerCase()
    .trim();
  const nyIntensity = VALID_NY_INTENSITIES.has(rawNyIntensity) ? rawNyIntensity : 'normal';

  const rawNyStyle = String(src.ny_style ?? fb.ny_style ?? 'champagne_gold')
    .toLowerCase()
    .trim();
  const nyStyle = VALID_NY_STYLES.has(rawNyStyle) ? rawNyStyle : 'champagne_gold';

  return {
    winterChristmasEnabled,
    newYearEnabled,
    activeSeasonalTheme,
    features: {
      snowfall: parseBoolFlag(src.snowfall, fb.snowfall, true),
      snowIntensity,
      snowCalibration: parseSnowCalibration(src.snow_calibration, fb.snow_calibration, snowIntensity),
      fairyLights: parseBoolFlag(src.fairy_lights, fb.fairy_lights, true),
      santaHatLogo: parseBoolFlag(src.santa_hat_logo, fb.santa_hat_logo, true),
      footerScene: parseBoolFlag(src.footer_scene, fb.footer_scene, true),
      snowmanMascot: parseBoolFlag(src.snowman_mascot, fb.snowman_mascot, true),
      winterWearFilter: parseBoolFlag(src.winter_wear_filter, fb.winter_wear_filter, true),
      festiveAccents: parseBoolFlag(src.festive_accents, fb.festive_accents, true),
      visitorToggle: parseBoolFlag(src.visitor_toggle, fb.visitor_toggle, true),
    },
    newYearFeatures: {
      confettiSparkles: parseBoolFlag(src.ny_confetti_sparkles, fb.ny_confetti_sparkles, true),
      snowEnabled: parseBoolFlag(src.ny_snow_enabled, fb.ny_snow_enabled, true),
      snowPct: Math.round(clampNum(src.ny_snow_pct !== undefined ? src.ny_snow_pct : fb.ny_snow_pct, 0, 100, 45)),
      dailySchedule: parseNyDailySchedule(src.ny_daily_schedule, fb.ny_daily_schedule),
      intensity: nyIntensity,
      style: nyStyle,
      calibration: parseNyCalibration(src.ny_calibration, fb.ny_calibration, nyIntensity),
      galaLights: parseBoolFlag(src.ny_gala_lights, fb.ny_gala_lights, true),
      logoCrown: parseBoolFlag(src.ny_logo_crown, fb.ny_logo_crown, true),
      footerScene: parseBoolFlag(src.ny_footer_scene, fb.ny_footer_scene, true),
      mascot: parseBoolFlag(src.ny_mascot, fb.ny_mascot, true),
      partyWearFilter: parseBoolFlag(src.ny_party_wear_filter, fb.ny_party_wear_filter, true),
      festiveAccents: parseBoolFlag(src.ny_festive_accents, fb.ny_festive_accents, true),
      visitorToggle: parseBoolFlag(src.ny_visitor_toggle, fb.ny_visitor_toggle, true),
    },
  };
}

function parseFestiveSchedule(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const startAtMs = Number(raw.startAtMs) || 0;
  const endAtMs = Number(raw.endAtMs) || 0;
  return {
    enabled: raw.enabled === true,
    startAtMs,
    endAtMs,
    autoTurnOff: raw.autoTurnOff !== false,
    syncWebsite: raw.syncWebsite !== false,
    syncMobile: raw.syncMobile !== false,
    mobilePreset: String(raw.mobilePreset || 'christmas'),
  };
}

export function parseWebsiteEnhancements(raw, rawSchedule = null) {
  const env = getWebsiteEnvironment();
  const festiveSchedule = parseFestiveSchedule(rawSchedule);
  if (!raw || typeof raw !== 'object') {
    const base = {
      ...DEFAULT_APP_CONFIG.websiteEnhancements,
      environment: env,
      festiveSchedule,
    };
    if (env === 'production' && festiveSchedule?.enabled && festiveSchedule.syncWebsite !== false) {
      const nowMs = Date.now();
      const started = !festiveSchedule.startAtMs || nowMs >= festiveSchedule.startAtMs;
      const ended = festiveSchedule.endAtMs > 0 && nowMs >= festiveSchedule.endAtMs;
      if (ended && festiveSchedule.autoTurnOff) base.winterChristmasEnabled = false;
      else if (started && !ended) base.winterChristmasEnabled = true;
    }
    return base;
  }
  const production = parseEnvEnhancements(raw.production, raw);
  const preview = parseEnvEnhancements(raw.preview, raw.production || raw);
  if (env === 'production' && festiveSchedule?.enabled && festiveSchedule.syncWebsite !== false) {
    const nowMs = Date.now();
    const started = !festiveSchedule.startAtMs || nowMs >= festiveSchedule.startAtMs;
    const ended = festiveSchedule.endAtMs > 0 && nowMs >= festiveSchedule.endAtMs;
    if (ended && festiveSchedule.autoTurnOff) {
      production.winterChristmasEnabled = false;
      production.newYearEnabled = false;
      production.activeSeasonalTheme = 'none';
    } else if (started && !ended) {
      if (festiveSchedule.mobilePreset === 'new_year') {
        production.winterChristmasEnabled = false;
        production.newYearEnabled = true;
        production.activeSeasonalTheme = 'new_year';
      } else {
        production.winterChristmasEnabled = true;
        production.newYearEnabled = false;
        production.activeSeasonalTheme = 'winter_christmas';
      }
    }
  }
  const active = env === 'preview' ? preview : production;
  return {
    environment: env,
    ...active,
    production,
    preview,
    festiveSchedule,
  };
}

function numOr(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function parseCategoriesVisible(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (typeof v === 'boolean') {
      out[String(k).toLowerCase().trim()] = v;
    }
  });
  return out;
}

function parseDeliveryPolicyClient(raw, fallbackMov = 149, fallbackFee = 30) {
  const base = DEFAULT_APP_CONFIG.deliveryPolicy;
  if (!raw || typeof raw !== 'object') {
    return {
      ...base,
      minOrderValue: Math.max(0, numOr(fallbackMov, 149)),
      deliveryFee: Math.max(0, numOr(fallbackFee, 30)),
      freeDeliveryAbove: base.freeDeliveryAbove,
      slabs: [
        { minOrder: 0, fee: Math.max(0, numOr(fallbackFee, 30)) },
        { minOrder: base.freeDeliveryAbove, fee: 0 },
      ],
      passDeliveryFee: Math.max(0, numOr(fallbackFee, 30)),
      instantDeliveryFee: Math.max(0, numOr(fallbackFee, 30)),
    };
  }
  const deliveryFee = Math.min(500, Math.max(0, numOr(raw.deliveryFee, fallbackFee)));
  const freeDeliveryAbove = Math.min(50000, Math.max(0, numOr(raw.freeDeliveryAbove, base.freeDeliveryAbove)));
  const slabs = Array.isArray(raw.slabs) && raw.slabs.length > 0
    ? raw.slabs
        .map((s) => ({
          minOrder: Math.min(50000, Math.max(0, numOr(s?.minOrder, 0))),
          fee: Math.min(500, Math.max(0, numOr(s?.fee, 0))),
        }))
        .sort((a, b) => a.minOrder - b.minOrder || a.fee - b.fee)
        .slice(0, 10)
    : [{ minOrder: 0, fee: deliveryFee }, { minOrder: freeDeliveryAbove, fee: 0 }];
  return {
    version: 1,
    mode: ['threshold', 'slabs', 'always_free'].includes(raw.mode) ? raw.mode : 'threshold',
    minOrderValue: Math.min(10000, Math.max(0, numOr(raw.minOrderValue, fallbackMov))),
    deliveryFee,
    freeDeliveryAbove,
    strikeDeliveryFee: raw.strikeDeliveryFee != null && Number.isFinite(Number(raw.strikeDeliveryFee))
      ? Math.min(500, Math.max(0, Number(raw.strikeDeliveryFee)))
      : deliveryFee,
    slabs,
    subscriberMinOrderValue: Math.min(10000, Math.max(0, numOr(raw.subscriberMinOrderValue, 0))),
    passFreeDeliveryAbove: Math.min(50000, Math.max(0, numOr(raw.passFreeDeliveryAbove, base.passFreeDeliveryAbove))),
    passDeliveryFee: Math.min(500, Math.max(0, numOr(raw.passDeliveryFee, deliveryFee))),
    passPlanOrderFreeDelivery: raw.passPlanOrderFreeDelivery !== false,
    instantFollowsPolicy: raw.instantFollowsPolicy !== false,
    instantDeliveryFee: Math.min(500, Math.max(0, numOr(raw.instantDeliveryFee, deliveryFee))),
    instantFreeDeliveryAbove: Math.min(50000, Math.max(0, numOr(raw.instantFreeDeliveryAbove, freeDeliveryAbove))),
  };
}

export function resolveEffectiveDeliveryTerms({
  appConfig = DEFAULT_APP_CONFIG,
  feeConfig = null,
  activeSubscription = null,
  userDoc = null,
  itemTotal = 0,
  cartMode = 'regular',
  planCover = null,
  appliedCoupon = null,
} = {}) {
  const baseFee = Number.isFinite(Number(feeConfig?.deliveryFee)) ? Number(feeConfig.deliveryFee) : 30;
  const policy = appConfig?.deliveryPolicy
    ? parseDeliveryPolicyClient(appConfig.deliveryPolicy, appConfig.minimumOrderValue, baseFee)
    : parseDeliveryPolicyClient(null, appConfig?.minimumOrderValue ?? 149, baseFee);
  const total = Number.isFinite(Number(itemTotal)) ? Number(itemTotal) : 0;
  const isInstant = cartMode === 'instant';
  const strikeDeliveryFee = policy.strikeDeliveryFee ?? feeConfig?.showStrikethroughWhenDeliveryFee ?? policy.deliveryFee;

  if (activeSubscription?.active && activeSubscription?.unlimited) {
    return {
      minOrderValue: 0,
      deliveryFee: 0,
      freeDeliveryThreshold: 0,
      strikeDeliveryFee,
      deliveryFreeLabel: 'Free pickup & delivery (Employee Benefit)',
      planPickupsExhausted: false,
      hasUserOverride: false,
      mode: 'unlimited',
    };
  }

  const rawOv = userDoc?.deliveryFeeOverride;
  if (rawOv && rawOv.enabled === true && ['free', 'custom_flat', 'custom_threshold'].includes(rawOv.mode)) {
    const mov = rawOv.minOrderValue != null && rawOv.minOrderValue !== ''
      ? Math.max(0, Number(rawOv.minOrderValue))
      : (activeSubscription?.active ? policy.subscriberMinOrderValue : policy.minOrderValue);
    if (rawOv.mode === 'free') {
      return {
        minOrderValue: mov,
        deliveryFee: 0,
        freeDeliveryThreshold: 0,
        strikeDeliveryFee,
        deliveryFreeLabel: 'Free Delivery (Account perk)',
        planPickupsExhausted: false,
        hasUserOverride: true,
        mode: 'override_free',
      };
    }
    const ovFee = rawOv.fee != null && rawOv.fee !== '' ? Math.max(0, Number(rawOv.fee)) : policy.deliveryFee;
    const ovThresh = rawOv.freeAbove != null && rawOv.freeAbove !== '' ? Math.max(0, Number(rawOv.freeAbove)) : null;
    if (rawOv.mode === 'custom_flat') {
      const isFree = ovThresh !== null && total >= ovThresh;
      return {
        minOrderValue: mov,
        deliveryFee: isFree ? 0 : ovFee,
        freeDeliveryThreshold: ovThresh ?? 1e9,
        strikeDeliveryFee,
        deliveryFreeLabel: isFree ? `Free Delivery (Account ≥₹${ovThresh})` : '',
        planPickupsExhausted: false,
        hasUserOverride: true,
        mode: 'override_flat',
      };
    }
    const effThresh = ovThresh ?? policy.freeDeliveryAbove;
    const isFree = total >= effThresh;
    return {
      minOrderValue: mov,
      deliveryFee: isFree ? 0 : ovFee,
      freeDeliveryThreshold: effThresh,
      strikeDeliveryFee,
      deliveryFreeLabel: isFree ? `Free Delivery (Account ≥₹${effThresh})` : '',
      planPickupsExhausted: false,
      hasUserOverride: true,
      mode: 'override_threshold',
    };
  }

  const planPickupsExhausted =
    Boolean(planCover?.usesPlan) &&
    !isInstant &&
    activeSubscription?.pickupsLeft === 0 &&
    Number(activeSubscription?.extraPickupFee || 0) > 0;

  if (planPickupsExhausted) {
    return {
      minOrderValue: policy.subscriberMinOrderValue,
      deliveryFee: Number(activeSubscription.extraPickupFee),
      freeDeliveryThreshold: policy.passFreeDeliveryAbove,
      strikeDeliveryFee,
      deliveryFreeLabel: '',
      planPickupsExhausted: true,
      hasUserOverride: false,
      mode: 'extra_pickup',
    };
  }

  if (activeSubscription?.active) {
    const planFree = activeSubscription.freeDeliveryAbove;
    const passThresh = planFree !== null && planFree !== undefined && planFree !== ''
      ? Math.min(policy.freeDeliveryAbove, Math.max(0, Number(planFree)))
      : Math.min(policy.freeDeliveryAbove, policy.passFreeDeliveryAbove);
    if (policy.mode === 'always_free' || (planCover?.usesPlan && policy.passPlanOrderFreeDelivery && !isInstant)) {
      return {
        minOrderValue: policy.subscriberMinOrderValue,
        deliveryFee: 0,
        freeDeliveryThreshold: 0,
        strikeDeliveryFee,
        deliveryFreeLabel: policy.mode === 'always_free' ? 'Free Delivery' : 'Free pickup & delivery (your plan)',
        planPickupsExhausted: false,
        hasUserOverride: false,
        mode: 'pass_free',
      };
    }
    const free = total >= passThresh || Boolean(appliedCoupon?.freeDelivery);
    return {
      minOrderValue: policy.subscriberMinOrderValue,
      deliveryFee: free ? 0 : policy.passDeliveryFee,
      freeDeliveryThreshold: passThresh,
      strikeDeliveryFee,
      deliveryFreeLabel: appliedCoupon?.freeDelivery && total < passThresh
        ? `Free Delivery (Coupon ${appliedCoupon.code || ''})`
        : passThresh <= 0
          ? 'Free Delivery (Pass)'
          : `Free Delivery (Pass ≥₹${passThresh})`,
      planPickupsExhausted: false,
      hasUserOverride: false,
      mode: 'pass',
    };
  }

  if (policy.mode === 'always_free') {
    return {
      minOrderValue: policy.minOrderValue,
      deliveryFee: 0,
      freeDeliveryThreshold: 0,
      strikeDeliveryFee,
      deliveryFreeLabel: 'Free Delivery',
      planPickupsExhausted: false,
      hasUserOverride: false,
      mode: 'always_free',
    };
  }

  if (isInstant && !policy.instantFollowsPolicy) {
    const free = total >= policy.instantFreeDeliveryAbove;
    return {
      minOrderValue: policy.minOrderValue,
      deliveryFee: free ? 0 : policy.instantDeliveryFee,
      freeDeliveryThreshold: policy.instantFreeDeliveryAbove,
      strikeDeliveryFee,
      deliveryFreeLabel: free ? `Free Delivery (Order ≥₹${policy.instantFreeDeliveryAbove})` : '',
      planPickupsExhausted: false,
      hasUserOverride: false,
      mode: 'instant',
    };
  }

  if (policy.mode === 'slabs' && policy.slabs.length > 0) {
    let matched = policy.slabs[0];
    for (const slab of policy.slabs) {
      if (total >= slab.minOrder) matched = slab;
    }
    const zeroSlab = policy.slabs.find((s) => s.fee <= 0);
    const zeroMin = zeroSlab ? zeroSlab.minOrder : 1e9;
    const isCouponFree = Boolean(appliedCoupon?.freeDelivery) && !isInstant;
    const free = matched.fee <= 0 || isCouponFree;
    return {
      minOrderValue: policy.minOrderValue,
      deliveryFee: free ? 0 : matched.fee,
      freeDeliveryThreshold: zeroMin,
      strikeDeliveryFee,
      deliveryFreeLabel: isCouponFree && matched.fee > 0
        ? `Free Delivery (Coupon ${appliedCoupon.code || ''})`
        : matched.fee <= 0
          ? (zeroMin > 0 ? `Free Delivery (Order ≥₹${zeroMin})` : 'Free Delivery')
          : '',
      planPickupsExhausted: false,
      hasUserOverride: false,
      mode: 'slabs',
    };
  }

  const isCouponFree = Boolean(appliedCoupon?.freeDelivery) && !isInstant;
  const free = total >= policy.freeDeliveryAbove || isCouponFree;
  return {
    minOrderValue: policy.minOrderValue,
    deliveryFee: free ? 0 : policy.deliveryFee,
    freeDeliveryThreshold: policy.freeDeliveryAbove,
    strikeDeliveryFee,
    deliveryFreeLabel: isCouponFree && total < policy.freeDeliveryAbove
      ? `Free Delivery (Coupon ${appliedCoupon.code || ''})`
      : `Free Delivery (Order ≥₹${policy.freeDeliveryAbove})`,
    planPickupsExhausted: false,
    hasUserOverride: false,
    mode: 'threshold',
  };
}

function parseCashback(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_APP_CONFIG.cashback;
  return {
    enabled: raw.enabled !== false,
    percent: Math.min(100, Math.max(0, numOr(raw.percent, 2))),
    minOrder: Math.max(0, numOr(raw.minOrder, 149)),
    cap: Math.max(0, numOr(raw.cap, 100)),
  };
}

function parseServiceDetailsMap(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  Object.entries(raw).forEach(([k, val]) => {
    if (!val || typeof val !== 'object') return;
    const key = String(k).toLowerCase().replace(/\s+/g, ' ').trim();
    const expect = Array.isArray(val.expect)
      ? val.expect.map((s) => String(s).trim()).filter(Boolean)
      : [];
    const notIncluded = Array.isArray(val.notIncluded)
      ? val.notIncluded.map((s) => String(s).trim()).filter(Boolean)
      : [];
    if (key && (expect.length > 0 || notIncluded.length > 0)) {
      out[key] = { expect, notIncluded };
    }
  });
  return out;
}

export function normalizeAreaText(v) {
  return String(v ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function pincodesIn(text) {
  const str = String(text ?? '');
  const matches = str.match(/(?<!\d)\d{6}(?!\d)/g);
  return matches ? Array.from(new Set(matches)) : [];
}

/**
 * Mirrors `containsAreaWords` in `andes_now_user/lib/services/service_area.dart`:
 * matches whole words ignoring spaces between them ("Market Yard" matches "Marketyard",
 * while "Narhe" never matches "Narhegaon").
 */
export function containsAreaWords(words, locality) {
  const target = normalizeAreaText(locality).replace(/\s+/g, '');
  if (!target) return false;
  for (let i = 0; i < words.length; i += 1) {
    let joined = '';
    for (let j = i; j < words.length && joined.length < target.length; j += 1) {
      joined += words[j];
      if (joined === target) return true;
    }
  }
  return false;
}

export const HIGH_DEMAND_DEFAULT_TITLE = 'High Demand';
export const HIGH_DEMAND_DEFAULT_MESSAGE =
  "We're seeing very high demand in your area and can't take new orders there right now. Please try another address, or check back soon.";

function parseHighDemand(raw) {
  if (!raw || typeof raw !== 'object' || raw.enabled === false) return null;
  const mode = String(raw.mode || 'log').toLowerCase();
  const pincodes = Array.isArray(raw.pincodes)
    ? Array.from(
        new Set(
          raw.pincodes
            .map((p) => String(p ?? '').trim())
            .filter((p) => /^\d{6}$/.test(p))
        )
      )
    : [];
  const localities = Array.isArray(raw.localities)
    ? Array.from(
        new Set(
          raw.localities
            .map((l) => normalizeAreaText(l))
            .filter((l) => l.length >= 3)
        )
      )
    : [];
  if (pincodes.length === 0 && localities.length === 0) return null;
  const rawTitle = String(raw.title || '').trim().slice(0, 60);
  const rawMessage = String(raw.message || '').trim().slice(0, 400);
  return {
    enabled: true,
    mode, // 'log' | 'cancel' (server backstop); client always blocks when enabled
    pincodes,
    localities,
    rawLocalities: Array.isArray(raw.localities)
      ? raw.localities.map((l) => String(l ?? '').trim()).filter(Boolean)
      : [],
    title: rawTitle || HIGH_DEMAND_DEFAULT_TITLE,
    message: rawMessage || HIGH_DEMAND_DEFAULT_MESSAGE,
  };
}

export async function fetchAppConfig(force = false) {
  const now = Date.now();
  if (!force && cachedConfig && now - cachedAt < CACHE_TTL_MS) {
    return cachedConfig;
  }
  if (!force && inFlightConfigPromise) {
    return inFlightConfigPromise;
  }
  const request = (async () => {
    try {
      const [snap, layoutSnap] = await Promise.all([
        getDoc(doc(db, 'store_settings', 'config')),
        getDoc(doc(db, 'dark_store_config', 'layout')).catch(() => null),
      ]);
      const layoutAreas =
        layoutSnap?.exists?.() && Array.isArray(layoutSnap.data()?.deliveryAreas)
          ? layoutSnap
              .data()
              .deliveryAreas.map((a) => String(a || '').trim())
              .filter(Boolean)
          : null;

      if (snap.exists()) {
        const d = snap.data() || {};
        const fam = d.family_plan_schedule || {};
        const stu = d.student_referral || {};
        const aiChat = d.ai_chat || {};
        const configAreas = Array.isArray(d.active_delivery_areas) && d.active_delivery_areas.length > 0
          ? d.active_delivery_areas.map((a) => String(a || '').trim()).filter(Boolean)
          : layoutAreas;
        const deliveryPolicy = parseDeliveryPolicyClient(
          d.delivery_fee_policy,
          numOr(d.minimum_order_value, DEFAULT_APP_CONFIG.minimumOrderValue),
          30
        );
        cachedConfig = {
          ...DEFAULT_APP_CONFIG,
          minimumOrderValue: deliveryPolicy.minOrderValue,
          freeDeliveryThreshold:
            deliveryPolicy.mode === 'always_free' ? 0 : deliveryPolicy.freeDeliveryAbove,
          deliveryPolicy,
          standardTurnaroundHours: Math.min(
            240,
            Math.max(
              6,
              numOr(
                d.standard_turnaround_hours ??
                  d.standardTurnaroundHours ??
                  d.turnaround_hours,
                DEFAULT_APP_CONFIG.standardTurnaroundHours
              )
            )
          ),
          instantEnabled:
            typeof d.instant_enabled === 'boolean'
              ? d.instant_enabled
              : DEFAULT_APP_CONFIG.instantEnabled,
          instantPausedMessage:
            String(d.instant_paused_message || '').trim() ||
            DEFAULT_APP_CONFIG.instantPausedMessage,
          subscriptionsEnabled:
            typeof d.subscriptions_enabled === 'boolean'
              ? d.subscriptions_enabled
              : DEFAULT_APP_CONFIG.subscriptionsEnabled,
          subscriptionPausedMessage:
            String(d.subscription_paused_message || '').trim() ||
            DEFAULT_APP_CONFIG.subscriptionPausedMessage,
          storeLat: numOr(d.store_lat, DEFAULT_APP_CONFIG.storeLat),
          storeLng: numOr(d.store_lng, DEFAULT_APP_CONFIG.storeLng),
          serviceRadiusKm: numOr(d.service_radius_km, DEFAULT_APP_CONFIG.serviceRadiusKm),
          outOfServiceMessage:
            String(d.out_of_service_message || '').trim() ||
            DEFAULT_APP_CONFIG.outOfServiceMessage,
          highDemandAreas: parseHighDemand(d.high_demand_areas),
          activeDeliveryAreas: configAreas,
          cashback: parseCashback(d.cashback),
          bagsSectionEnabled:
            typeof d.bags_section_enabled === 'boolean'
              ? d.bags_section_enabled
              : DEFAULT_APP_CONFIG.bagsSectionEnabled,
          servicesCategoriesVisible: parseCategoriesVisible(d.services_categories_visible),
          referrerReward: numOr(d.referrer_reward, DEFAULT_APP_CONFIG.referrerReward),
          refereeReward: numOr(d.referee_reward, DEFAULT_APP_CONFIG.refereeReward),
          studentReferral: {
            enabled: stu.enabled === true,
            price: numOr(stu.price, 699),
            minOrderValue: numOr(stu.minOrderValue, 0),
          },
          familySchedule: {
            enabled: fam.enabled === true,
            pickupWeekday: numOr(fam.pickupWeekday, 3),
            deliveryWeekday: numOr(fam.deliveryWeekday, 5),
          },
          timeSlots: Array.isArray(d.time_slots) && d.time_slots.length > 0 ? d.time_slots : null,
          serviceDetails: parseServiceDetailsMap(d.service_details),
          aiChatEnabled: aiChat.enabled === true,
          riderTipOptions:
            Array.isArray(d.rider_tip_options) && d.rider_tip_options.length > 0
              ? d.rider_tip_options.map((v) => Number(v)).filter((v) => Number.isFinite(v) && v > 0)
              : DEFAULT_APP_CONFIG.riderTipOptions,
          riderTipMax:
            Number.isFinite(Number(d.rider_tip_max)) && Number(d.rider_tip_max) > 0
              ? Number(d.rider_tip_max)
              : DEFAULT_APP_CONFIG.riderTipMax,
          websiteEnhancements: parseWebsiteEnhancements(d.website_enhancements, d.festive_schedule),
        };
        cachedAt = Date.now();
        return cachedConfig;
      }
    } catch (err) {
      console.warn('Could not load store_settings/config, using defaults:', err?.code || err);
    }
    return DEFAULT_APP_CONFIG;
  })();

  inFlightConfigPromise = request;
  try {
    return await request;
  } finally {
    if (inFlightConfigPromise === request) {
      inFlightConfigPromise = null;
    }
  }
}

/**
 * Resolves effective wallet cashback config: active pass tier (5% Starter/Plus,
 * 20% Premium on ₹149+) overrides global cashback (mirrors Round 8 R7 / plan_perks.ts).
 * Employee Benefit (unlimited) hides cashback.
 */
export function getEffectiveCashbackConfig(
  cashbackConfig = DEFAULT_APP_CONFIG.cashback,
  activeSubscription = null
) {
  if (activeSubscription?.unlimited || activeSubscription?.employeeBenefit) {
    return {
      enabled: false,
      percent: 0,
      minOrder: 0,
      cap: 0,
      fromPlan: false,
      planLabel: '',
    };
  }
  const base = cashbackConfig || DEFAULT_APP_CONFIG.cashback;
  if (activeSubscription?.active && Number(activeSubscription.walletCashbackPercent || 0) > 0) {
    return {
      enabled: base.enabled !== false,
      percent: Math.min(100, Math.max(0, Number(activeSubscription.walletCashbackPercent))),
      minOrder:
        Number(activeSubscription.walletCashbackMinOrder || 0) > 0
          ? Number(activeSubscription.walletCashbackMinOrder)
          : Math.max(0, Number(base.minOrder ?? 149)),
      cap:
        Number(activeSubscription.walletCashbackCap || 0) > 0
          ? Number(activeSubscription.walletCashbackCap)
          : Math.max(0, Number(base.cap ?? 100)),
      fromPlan: true,
      planLabel: activeSubscription.label || 'Active Pass',
    };
  }
  return {
    enabled: base.enabled !== false,
    percent: Math.min(100, Math.max(0, Number(base.percent ?? 2))),
    minOrder: Math.max(0, Number(base.minOrder ?? 149)),
    cap: Math.max(0, Number(base.cap ?? 100)),
    fromPlan: false,
    planLabel: '',
  };
}

export function computeCashback(
  payable,
  cashbackConfig = DEFAULT_APP_CONFIG.cashback,
  activeSubscription = null
) {
  const eff = getEffectiveCashbackConfig(cashbackConfig, activeSubscription);
  if (!eff.enabled) return 0;
  const amount = Number(payable || 0);
  if (!Number.isFinite(amount) || amount <= 0 || amount < eff.minOrder) {
    return 0;
  }
  const raw = Math.floor((amount * eff.percent) / 100);
  return eff.cap > 0 ? Math.min(raw, eff.cap) : raw;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function matchHighDemandAddress(addressObj, hdConfig) {
  if (!hdConfig || !addressObj) return null;
  const loc = addressObj.location && typeof addressObj.location === 'object' ? addressObj.location : {};
  const texts = [
    addressObj.address,
    addressObj.area,
    addressObj.subLocality,
    addressObj.landmark,
    loc.address,
    loc.area,
    loc.subLocality,
  ];

  const pins = new Set();
  for (const p of [addressObj.pincode, loc.pincode]) {
    const t = String(p ?? '').trim();
    if (/^\d{6}$/.test(t)) pins.add(t);
  }
  for (const t of texts) {
    for (const p of pincodesIn(t)) pins.add(p);
  }

  let matchedPincode = null;
  for (const p of hdConfig.pincodes || []) {
    if (pins.has(p)) {
      matchedPincode = p;
      break;
    }
  }

  const words = texts
    .map((t) => normalizeAreaText(t))
    .flatMap((t) => t.split(' '))
    .filter(Boolean);

  let matchedLocality = null;
  for (const l of hdConfig.localities || []) {
    if (containsAreaWords(words, l)) {
      matchedLocality = l;
      break;
    }
  }

  if (!matchedPincode && !matchedLocality) return null;
  return { pincode: matchedPincode, locality: matchedLocality };
}

export function checkAddressServiceability(addressObj, config = DEFAULT_APP_CONFIG) {
  if (!addressObj) return { ok: true, highDemandHit: false };

  // 1. High-demand area check (mirrors service_area.dart: client blocks whenever matched)
  const hd = config?.highDemandAreas;
  const hdHit = matchHighDemandAddress(addressObj, hd);
  if (hdHit) {
    return {
      ok: false,
      highDemandHit: true,
      highDemandMatch: hdHit,
      reason: 'high_demand',
      title: hd.title || HIGH_DEMAND_DEFAULT_TITLE,
      message: hd.message || HIGH_DEMAND_DEFAULT_MESSAGE,
    };
  }

  // 2. Distance radius check when coordinates are available
  const lat = Number(addressObj.location?.latitude);
  const lng = Number(addressObj.location?.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
    const dist = haversineKm(config.storeLat, config.storeLng, lat, lng);
    if (dist > Number(config.serviceRadiusKm || 10)) {
      return {
        ok: false,
        highDemandHit: false,
        reason: 'out_of_radius',
        distanceKm: Number(dist.toFixed(1)),
        title: 'Not serviceable in your area',
        message: config.outOfServiceMessage,
      };
    }
  }

  return { ok: true, highDemandHit: false };
}
