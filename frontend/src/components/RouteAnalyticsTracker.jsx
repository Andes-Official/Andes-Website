import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHoliday } from '../context/HolidayContext';
import {
  setAnalyticsContext,
  setUserProperties,
  trackEvent,
  trackPageView,
} from '../utils/analytics';
import { resolveRouteAnalytics } from '../utils/analyticsRoutes';

const SCROLL_THRESHOLDS = [25, 50, 75, 100];

const RouteAnalyticsTracker = () => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const holiday = useHoliday?.() || {};
  const holidayTheme = holiday?.activeTheme || holiday?.theme || (holiday?.enabled ? 'seasonal' : 'none');

  const isAuthenticatedRef = useRef(Boolean(currentUser?.uid));
  const holidayThemeRef = useRef(holidayTheme);
  const lastTrackedKeyRef = useRef('');
  const prevPathRef = useRef(null);
  const lastTraitsJsonRef = useRef('');

  useEffect(() => {
    isAuthenticatedRef.current = Boolean(currentUser?.uid);
  }, [currentUser?.uid]);

  useEffect(() => {
    holidayThemeRef.current = holidayTheme || 'none';
    setAnalyticsContext({ holiday_theme: holidayTheme || 'none' });
  }, [holidayTheme]);

  useEffect(() => {
    const isAuthenticated = Boolean(currentUser?.uid);
    const traits = {
      is_authenticated: isAuthenticated,
      ...(currentUser?.uid
        ? {
            has_active_subscription: Boolean(currentUser.subscriptionActive),
            subscription_tier: currentUser.subscriptionActive
              ? String(currentUser.subscriptionPlan || currentUser.subscriptionTier || 'active')
              : 'none',
          }
        : {}),
    };
    const serialized = JSON.stringify(traits);
    if (lastTraitsJsonRef.current === serialized) return;
    lastTraitsJsonRef.current = serialized;
    setUserProperties(traits);
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionPlan, currentUser?.subscriptionTier]);

  useEffect(() => {
    const key = `${location.pathname}${location.search}`;
    if (lastTrackedKeyRef.current === key) return;
    const previousPath = prevPathRef.current;
    lastTrackedKeyRef.current = key;
    prevPathRef.current = location.pathname;

    trackPageView({
      pathname: location.pathname,
      search: location.search,
      previousPath,
      isAuthenticated: isAuthenticatedRef.current,
      holidayTheme: holidayThemeRef.current,
    });
  }, [location.pathname, location.search]);

  useEffect(() => {
    const resolved = resolveRouteAnalytics(location.pathname, location.search);
    if (!resolved?.track_scroll || typeof window === 'undefined') return undefined;

    const hitThresholds = new Set();
    let ticking = false;

    const measure = () => {
      ticking = false;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      if (maxScroll <= 120) return;
      const pct = Math.min(100, Math.round((scrollTop / maxScroll) * 100));
      SCROLL_THRESHOLDS.forEach((threshold) => {
        if (pct >= threshold && !hitThresholds.has(threshold)) {
          hitThresholds.add(threshold);
          trackEvent('Page Scroll Depth Reached', {
            depth_percent: threshold,
            route_pattern: resolved.route_pattern,
          });
        }
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(measure);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [location.pathname, location.search]);

  return null;
};

export default RouteAnalyticsTracker;
