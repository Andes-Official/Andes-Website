import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import {
  DEFAULT_NEW_YEAR_FEATURES,
  DEFAULT_NY_DAILY_SCHEDULE,
  DEFAULT_WINTER_FEATURES,
  NY_CALIBRATION_PRESETS,
  SNOW_CALIBRATION_PRESETS,
  fetchAppConfig,
  getIstDateKey,
  getWebsiteEnvironment,
  parseNyCalibration,
  parseNyDailySchedule,
  parseSnowCalibration,
  parseWebsiteEnhancements,
  resolveNewYearDailyMix,
} from '../services/appConfigService';

/**
 * Master fallback switch to enable or retire seasonal themes on the website.
 * Live Admin Portal toggles override this via `store_settings/config.website_enhancements`.
 */
export const HOLIDAY_SEASON_ACTIVE = true;

const STORAGE_KEY = 'andes_holiday_theme_v1';
const REMOTE_CACHE_KEY = `andes_remote_theme_v5_${getWebsiteEnvironment()}`;
const LEGACY_REMOTE_CACHE_KEY = 'andes_remote_winter_v1';
const REMOTE_REFRESH_THROTTLE_MS = 30000;
const FLURRY_DURATION_MS = 6000;
const PILE_START_SCALE = 0.8;
const PILE_MAX_SCALE = 1.0;
const PILE_FLURRY_SCALE = 1.08;
const PILE_GROW_DURATION_MS = 20000;
const PILE_STEP_MS = 500;

const defaultHolidayContext = {
  seasonActive: HOLIDAY_SEASON_ACTIVE,
  holidayEnabled: false,
  activeTheme: 'none',
  isWinter: false,
  isNewYear: false,
  flurryActive: false,
  features: DEFAULT_WINTER_FEATURES,
  newYearFeatures: DEFAULT_NEW_YEAR_FEATURES,
  nyDailyMix: { snowPct: 45, confettiPct: 100, source: 'manual', activeDate: '', label: '' },
  toggleHoliday: () => {},
  setHolidayEnabled: () => {},
  triggerFlurry: () => {},
};

const HolidayContext = createContext(defaultHolidayContext);

/**
 * Dispatches a festive burst rendered by WinterSnowfallCanvas or NewYearSparklesCanvas.
 */
export function emitSnowPuff(x, y, count = 14) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('andes:snow-puff', {
      detail: { x, y, count },
    })
  );
}

export function emitFestiveBurst(x, y, count = 14) {
  emitSnowPuff(x, y, count);
}

function normalizeThemeKey(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (s === 'new_year') return 'new_year';
  if (s === 'none') return 'none';
  return 'winter_christmas';
}

function readInitialRemoteState() {
  const fallback = {
    activeTheme: HOLIDAY_SEASON_ACTIVE ? 'winter_christmas' : 'none',
    features: DEFAULT_WINTER_FEATURES,
    newYearFeatures: DEFAULT_NEW_YEAR_FEATURES,
  };
  if (!HOLIDAY_SEASON_ACTIVE) return fallback;
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.sessionStorage.getItem(REMOTE_CACHE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        const parsedFeatures = parsed.features && typeof parsed.features === 'object' ? parsed.features : {};
        const parsedNy = parsed.newYearFeatures && typeof parsed.newYearFeatures === 'object' ? parsed.newYearFeatures : {};
        return {
          activeTheme: normalizeThemeKey(parsed.activeTheme),
          features: {
            ...DEFAULT_WINTER_FEATURES,
            ...parsedFeatures,
            snowCalibration: parseSnowCalibration(
              parsedFeatures.snowCalibration,
              SNOW_CALIBRATION_PRESETS[parsedFeatures.snowIntensity || 'normal'] || DEFAULT_WINTER_FEATURES.snowCalibration,
              parsedFeatures.snowIntensity || 'normal'
            ),
          },
          newYearFeatures: {
            ...DEFAULT_NEW_YEAR_FEATURES,
            ...parsedNy,
            dailySchedule: parseNyDailySchedule(parsedNy.dailySchedule, DEFAULT_NY_DAILY_SCHEDULE),
            calibration: parseNyCalibration(
              parsedNy.calibration,
              NY_CALIBRATION_PRESETS[parsedNy.intensity || 'normal'] || DEFAULT_NEW_YEAR_FEATURES.calibration,
              parsedNy.intensity || 'normal'
            ),
          },
        };
      }
    }
    const legacy = window.sessionStorage.getItem(LEGACY_REMOTE_CACHE_KEY);
    if (legacy === 'off') {
      return { ...fallback, activeTheme: 'none' };
    }
  } catch {
    // Storage unavailable; fall back to seasonal default
  }
  return fallback;
}

function readInitialPreference() {
  if (!HOLIDAY_SEASON_ACTIVE) return false;
  if (typeof window === 'undefined') return HOLIDAY_SEASON_ACTIVE;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'off') return false;
    if (saved === 'on') return true;
  } catch {
    // Storage unavailable; fall back to seasonal default
  }
  return HOLIDAY_SEASON_ACTIVE;
}

export function HolidayProvider({ children }) {
  const [remoteState, setRemoteState] = useState(readInitialRemoteState);
  const [localEnabled, setLocalEnabled] = useState(readInitialPreference);
  const [flurryActive, setFlurryActive] = useState(false);
  const [istDateKey, setIstDateKey] = useState(() => getIstDateKey());

  const features = remoteState.features || DEFAULT_WINTER_FEATURES;
  const newYearFeatures = remoteState.newYearFeatures || DEFAULT_NEW_YEAR_FEATURES;
  const activeTheme = HOLIDAY_SEASON_ACTIVE ? (remoteState.activeTheme || 'none') : 'none';
  const seasonActive = HOLIDAY_SEASON_ACTIVE && activeTheme !== 'none';
  const holidayEnabled = seasonActive && localEnabled;
  const isWinter = holidayEnabled && activeTheme === 'winter_christmas';
  const isNewYear = holidayEnabled && activeTheme === 'new_year';
  const nyDailyMix = useMemo(
    () => resolveNewYearDailyMix(newYearFeatures),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [newYearFeatures, istDateKey]
  );

  // Refresh IST date key every 5 minutes and on window focus so midnight transitions happen live
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncDate = () => {
      const next = getIstDateKey();
      setIstDateKey((prev) => (prev === next ? prev : next));
    };
    const timer = window.setInterval(syncDate, 5 * 60 * 1000);
    window.addEventListener('focus', syncDate);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncDate);
    };
  }, []);

  const flurryTimerRef = useRef(null);
  const pileTimerRef = useRef(null);
  const pileScaleRef = useRef(PILE_START_SCALE);

  const setPileScale = useCallback((scale) => {
    pileScaleRef.current = scale;
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--snow-pile-scale', scale.toFixed(3));
    }
  }, []);

  const setHolidayEnabled = useCallback((nextValue) => {
    if (!HOLIDAY_SEASON_ACTIVE) {
      setLocalEnabled(false);
      return;
    }
    setLocalEnabled((prev) => {
      const resolved = typeof nextValue === 'function' ? nextValue(prev) : Boolean(nextValue);
      try {
        window.localStorage.setItem(STORAGE_KEY, resolved ? 'on' : 'off');
      } catch {
        // Ignore storage write errors
      }
      return resolved;
    });
  }, []);

  const toggleHoliday = useCallback(() => {
    setHolidayEnabled((prev) => !prev);
  }, [setHolidayEnabled]);

  const triggerFlurry = useCallback(() => {
    if (!seasonActive) return;
    if (activeTheme === 'winter_christmas' && features.snowfall === false) return;
    if (activeTheme === 'new_year' && newYearFeatures.confettiSparkles === false) return;

    setHolidayEnabled(true);
    setFlurryActive(true);
    if (activeTheme === 'winter_christmas') {
      setPileScale(PILE_FLURRY_SCALE);
    }

    if (typeof window !== 'undefined') {
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 720;
      emitSnowPuff(w * 0.22, Math.min(130, h * 0.2), 20);
      emitSnowPuff(w * 0.78, Math.min(130, h * 0.2), 20);
    }

    if (flurryTimerRef.current) {
      window.clearTimeout(flurryTimerRef.current);
    }
    flurryTimerRef.current = window.setTimeout(() => {
      setFlurryActive(false);
      if (activeTheme === 'winter_christmas') {
        setPileScale(PILE_MAX_SCALE);
      }
      flurryTimerRef.current = null;
    }, FLURRY_DURATION_MS);
  }, [seasonActive, activeTheme, features.snowfall, newYearFeatures.confettiSparkles, setHolidayEnabled, setPileScale]);

  // Sync live Admin Portal theme & granular feature flags from Firestore store_settings/config
  useEffect(() => {
    if (!HOLIDAY_SEASON_ACTIVE || typeof window === 'undefined') return undefined;
    let cancelled = false;
    let lastFetchAt = 0;

    const applyEnhancements = (enh) => {
      if (cancelled) return;
      const nextTheme = enh?.activeSeasonalTheme
        ? normalizeThemeKey(enh.activeSeasonalTheme)
        : enh?.winterChristmasEnabled === false
        ? 'none'
        : 'winter_christmas';
      const nextFeatures = enh?.features && typeof enh.features === 'object' ? enh.features : {};
      const nextNy = enh?.newYearFeatures && typeof enh.newYearFeatures === 'object' ? enh.newYearFeatures : {};
      const nextState = {
        activeTheme: nextTheme,
        features: {
          ...DEFAULT_WINTER_FEATURES,
          ...nextFeatures,
          snowCalibration: parseSnowCalibration(
            nextFeatures.snowCalibration,
            SNOW_CALIBRATION_PRESETS[nextFeatures.snowIntensity || 'normal'] || DEFAULT_WINTER_FEATURES.snowCalibration,
            nextFeatures.snowIntensity || 'normal'
          ),
        },
        newYearFeatures: {
          ...DEFAULT_NEW_YEAR_FEATURES,
          ...nextNy,
          dailySchedule: parseNyDailySchedule(nextNy.dailySchedule, DEFAULT_NY_DAILY_SCHEDULE),
          calibration: parseNyCalibration(
            nextNy.calibration,
            NY_CALIBRATION_PRESETS[nextNy.intensity || 'normal'] || DEFAULT_NEW_YEAR_FEATURES.calibration,
            nextNy.intensity || 'normal'
          ),
        },
      };
      setRemoteState(nextState);
      try {
        window.sessionStorage.setItem(REMOTE_CACHE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore storage write errors
      }
    };

    const syncRemote = async (force = false) => {
      const now = Date.now();
      if (force && now - lastFetchAt < REMOTE_REFRESH_THROTTLE_MS) return;
      lastFetchAt = now;
      try {
        const cfg = await fetchAppConfig(force);
        applyEnhancements(cfg?.websiteEnhancements);
      } catch {
        // Keep cached or default value if Firestore is temporarily unreachable
      }
    };

    syncRemote(false);

    let unsubscribe = null;
    if (getWebsiteEnvironment() === 'preview') {
      try {
        unsubscribe = onSnapshot(
          doc(db, 'store_settings', 'config'),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() || {};
            const enh = parseWebsiteEnhancements(d.website_enhancements, d.festive_schedule);
            applyEnhancements(enh);
          },
          () => {
            // Silently ignore snapshot errors if offline or blocked
          }
        );
      } catch {
        // Ignore listener setup errors
      }
    }

    const onFocus = () => syncRemote(true);
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  // Sync root theme attributes & gentle snow accumulation growth (Winter only)
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    root.dataset.holidayTheme = !holidayEnabled
      ? 'off'
      : activeTheme === 'new_year'
      ? 'new_year'
      : 'winter';
    root.dataset.holidaySnow = isWinter && features.snowfall !== false ? 'on' : 'off';
    root.dataset.holidaySparkle =
      isNewYear && newYearFeatures.confettiSparkles !== false ? 'on' : 'off';
    if (isNewYear) {
      root.dataset.nyStyle = newYearFeatures.style || 'champagne_gold';
    } else {
      delete root.dataset.nyStyle;
    }

    if (pileTimerRef.current) {
      window.clearInterval(pileTimerRef.current);
      pileTimerRef.current = null;
    }

    if (!isWinter || features.snowfall === false) {
      if (!holidayEnabled) {
        setFlurryActive(false);
        if (flurryTimerRef.current) {
          window.clearTimeout(flurryTimerRef.current);
          flurryTimerRef.current = null;
        }
      }
      root.style.removeProperty('--snow-pile-scale');
      return undefined;
    }

    const startTime = Date.now();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPileScale(0.95);
      return undefined;
    }

    setPileScale(PILE_START_SCALE);
    pileTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / PILE_GROW_DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 2);
      const next = PILE_START_SCALE + (PILE_MAX_SCALE - PILE_START_SCALE) * eased;
      if (pileScaleRef.current < next) {
        setPileScale(next);
      }
      if (progress >= 1 && pileTimerRef.current) {
        window.clearInterval(pileTimerRef.current);
        pileTimerRef.current = null;
      }
    }, PILE_STEP_MS);

    return () => {
      if (pileTimerRef.current) {
        window.clearInterval(pileTimerRef.current);
        pileTimerRef.current = null;
      }
    };
  }, [holidayEnabled, activeTheme, isWinter, isNewYear, features.snowfall, newYearFeatures.confettiSparkles, newYearFeatures.style, setPileScale]);

  useEffect(() => {
    return () => {
      if (flurryTimerRef.current) window.clearTimeout(flurryTimerRef.current);
      if (pileTimerRef.current) window.clearInterval(pileTimerRef.current);
    };
  }, []);

  const value = useMemo(
    () => ({
      seasonActive,
      holidayEnabled,
      activeTheme,
      isWinter,
      isNewYear,
      flurryActive,
      features,
      newYearFeatures,
      nyDailyMix,
      toggleHoliday,
      setHolidayEnabled,
      triggerFlurry,
    }),
    [
      seasonActive,
      holidayEnabled,
      activeTheme,
      isWinter,
      isNewYear,
      flurryActive,
      features,
      newYearFeatures,
      nyDailyMix,
      toggleHoliday,
      setHolidayEnabled,
      triggerFlurry,
    ]
  );

  return <HolidayContext.Provider value={value}>{children}</HolidayContext.Provider>;
}

export function useHoliday() {
  return useContext(HolidayContext);
}

export default HolidayContext;
