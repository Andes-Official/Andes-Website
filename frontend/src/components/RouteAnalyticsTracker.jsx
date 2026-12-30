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

const SCROLL_THRESHOLDS = [25, 50, 75, 100];

const RouteAnalyticsTracker = () => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const holiday = useHoliday?.() || {};
  const holidayTheme = holiday?.activeTheme || holiday?.theme || (holiday?.enabled ? 'seasonal' : 'none');

  const lastTrackedKeyRef = useRef('');
  const prevPathRef = useRef(null);

  useEffect(() => {
    setAnalyticsContext({ holiday_theme: holidayTheme || 'none' });
  }, [holidayTheme]);

  useEffect(() => {
    const isAuthenticated = Boolean(currentUser?.uid);
    setUserProperties({
      is_authenticated: isAuthenticated,
      ...(currentUser?.uid
        ? {
            has_active_subscription: Boolean(currentUser.subscriptionActive),
            subscription_tier: currentUser.subscriptionActive
              ? String(currentUser.subscriptionPlan || currentUser.subscriptionTier || 'active')
              : 'none',
          }
        : {}),
    });
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionPlan, currentUser?.subscriptionTier]);

  useEffect(() => {
    const key = `${location.pathname}${location.search}`;
    if (lastTrackedKeyRef.current === key) return;
    const previousPath = prevPathRef.current;
    lastTrackedKeyRef.current = key;
    prevPathRef.current = location.pathname;

    const resolved = trackPageView({
      pathname: location.pathname,
      search: location.search,
      previousPath,
      isAuthenticated: Boolean(currentUser?.uid),
      holidayTheme,
    });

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
  }, [location.pathname, location.search, currentUser?.uid, holidayTheme]);

  return null;
};

export default RouteAnalyticsTracker;
