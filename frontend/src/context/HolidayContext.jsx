import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_WINTER_FEATURES,
  fetchAppConfig,
  getWebsiteEnvironment,
} from '../services/appConfigService';

/**
 * Single master fallback switch to enable or retire the seasonal winter / holiday UI.
 * Live Admin Portal toggles override this via `store_settings/config.website_enhancements`.
 */
export const HOLIDAY_SEASON_ACTIVE = true;

const STORAGE_KEY = 'andes_holiday_theme_v1';
const REMOTE_CACHE_KEY = `andes_remote_winter_v2_${getWebsiteEnvironment()}`;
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
  flurryActive: false,
  features: DEFAULT_WINTER_FEATURES,
  toggleHoliday: () => {},
  setHolidayEnabled: () => {},
  triggerFlurry: () => {},
};

const HolidayContext = createContext(defaultHolidayContext);

/**
 * Dispatches a festive snow-puff burst rendered by WinterSnowfallCanvas.
 */
export function emitSnowPuff(x, y, count = 14) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('andes:snow-puff', {
      detail: { x, y, count },
    })
  );
}

function readInitialRemoteState() {
  const fallback = {
    enabled: HOLIDAY_SEASON_ACTIVE,
    features: DEFAULT_WINTER_FEATURES,
  };
  if (!HOLIDAY_SEASON_ACTIVE) return { enabled: false, features: DEFAULT_WINTER_FEATURES };
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.sessionStorage.getItem(REMOTE_CACHE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return {
          enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : HOLIDAY_SEASON_ACTIVE,
          features: {
            ...DEFAULT_WINTER_FEATURES,
            ...(parsed.features && typeof parsed.features === 'object' ? parsed.features : {}),
          },
        };
      }
    }
    const legacy = window.sessionStorage.getItem(LEGACY_REMOTE_CACHE_KEY);
    if (legacy === 'off') return { enabled: false, features: DEFAULT_WINTER_FEATURES };
    if (legacy === 'on') return { enabled: true, features: DEFAULT_WINTER_FEATURES };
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

  const features = remoteState.features || DEFAULT_WINTER_FEATURES;
  const seasonActive = HOLIDAY_SEASON_ACTIVE && remoteState.enabled;
  const holidayEnabled = seasonActive && localEnabled;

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
    if (!seasonActive || features.snowfall === false) return;
    setHolidayEnabled(true);
    setFlurryActive(true);
    setPileScale(PILE_FLURRY_SCALE);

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
      setPileScale(PILE_MAX_SCALE);
      flurryTimerRef.current = null;
    }, FLURRY_DURATION_MS);
  }, [seasonActive, features.snowfall, setHolidayEnabled, setPileScale]);

  // Sync live Admin Portal toggle & granular feature flags from Firestore store_settings/config
  useEffect(() => {
    if (!HOLIDAY_SEASON_ACTIVE || typeof window === 'undefined') return undefined;
    let cancelled = false;
    let lastFetchAt = 0;

    const syncRemote = async (force = false) => {
      const now = Date.now();
      if (force && now - lastFetchAt < REMOTE_REFRESH_THROTTLE_MS) return;
      lastFetchAt = now;
      try {
        const cfg = await fetchAppConfig(force);
        if (cancelled) return;
        const enh = cfg?.websiteEnhancements;
        const nextState = {
          enabled: enh?.winterChristmasEnabled !== false,
          features: {
            ...DEFAULT_WINTER_FEATURES,
            ...(enh?.features && typeof enh.features === 'object' ? enh.features : {}),
          },
        };
        setRemoteState(nextState);
        try {
          window.sessionStorage.setItem(REMOTE_CACHE_KEY, JSON.stringify(nextState));
        } catch {
          // Ignore storage write errors
        }
      } catch {
        // Keep cached or default value if Firestore is temporarily unreachable
      }
    };

    syncRemote(false);
    const onFocus = () => syncRemote(true);
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  // Sync root theme attribute & gentle snow accumulation growth
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    root.dataset.holidayTheme = holidayEnabled ? 'winter' : 'off';
    root.dataset.holidaySnow = holidayEnabled && features.snowfall !== false ? 'on' : 'off';

    if (pileTimerRef.current) {
      window.clearInterval(pileTimerRef.current);
      pileTimerRef.current = null;
    }

    if (!holidayEnabled || features.snowfall === false) {
      setFlurryActive(false);
      if (flurryTimerRef.current) {
        window.clearTimeout(flurryTimerRef.current);
        flurryTimerRef.current = null;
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
  }, [holidayEnabled, features.snowfall, setPileScale]);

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
      flurryActive,
      features,
      toggleHoliday,
      setHolidayEnabled,
      triggerFlurry,
    }),
    [
      seasonActive,
      holidayEnabled,
      flurryActive,
      features,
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
