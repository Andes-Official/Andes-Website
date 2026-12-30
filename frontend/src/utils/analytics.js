import {
  initAll,
  track,
  setUserId,
  identify,
  Identify,
  revenue,
  Revenue,
  reset,
  flush,
} from '@amplitude/unified';
import { resolveRouteAnalytics } from './analyticsRoutes';

let amplitudeInitialized = false;
let listenersInstalled = false;
let runtimeErrorCount = 0;
let runtimeErrorRouteKey = '';

let currentContext = {
  route_path: '/',
  page_name: 'Home',
  page_category: 'marketing',
  page_group: 'landing',
  holiday_theme: 'none',
};

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
const MAX_ERRORS_PER_ROUTE = 5;

export function getHostEnv() {
  if (typeof window === 'undefined') return 'unknown';
  const host = (window.location.hostname || '').toLowerCase();
  if (host === 'andes.co.in' || host === 'www.andes.co.in') return 'production';
  if (host === 'preview.andes.co.in' || host.endsWith('.vercel.app')) return 'preview';
  if (host === 'localhost' || host === '127.0.0.1') return 'local';
  return host || 'unknown';
}

export function getDeviceType() {
  if (typeof window === 'undefined') return 'unknown';
  const w = window.innerWidth || 1024;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function sanitizeText(value, maxLen = 80) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\+?\d[\d\s\-()]{8,}\d/g, '[redacted]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted]')
    .trim()
    .slice(0, maxLen);
}

function walletBalanceBucket(balance) {
  const n = Number(balance);
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n < 100) return '1-99';
  if (n < 500) return '100-499';
  if (n < 1000) return '500-999';
  return '1000+';
}

function classifyOutboundLink(href) {
  const raw = String(href || '').trim();
  if (!raw) return null;
  if (raw.startsWith('tel:')) return { link_type: 'phone', destination_domain: 'tel' };
  if (raw.startsWith('mailto:')) return { link_type: 'email', destination_domain: 'mailto' };
  if (typeof window === 'undefined') return null;

  let url;
  try {
    url = new URL(raw, window.location.origin);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;

  const host = url.hostname.toLowerCase();
  if (
    host === window.location.hostname.toLowerCase() ||
    host === 'andes.co.in' ||
    host === 'www.andes.co.in'
  ) {
    return null;
  }

  let linkType = 'external';
  if (host.includes('wa.me') || host.includes('whatsapp.com')) linkType = 'whatsapp';
  else if (host.includes('play.google.com')) linkType = 'play_store';
  else if (host.includes('apps.apple.com')) linkType = 'app_store';
  else if (host.includes('linkedin.com')) linkType = 'linkedin';
  else if (host === 'x.com' || host.endsWith('.x.com') || host.includes('twitter.com')) linkType = 'x';
  else if (host.includes('instagram.com')) linkType = 'instagram';
  else if (host.includes('facebook.com')) linkType = 'facebook';
  else if (host.includes('maps.app.goo.gl') || host.includes('maps.google.') || (host.includes('google.') && url.pathname.startsWith('/maps'))) {
    linkType = 'google_maps';
  } else if (host.includes('youtube.com') || host.includes('youtu.be')) {
    linkType = 'youtube';
  }

  return {
    link_type: linkType,
    destination_domain: host,
    destination_path: url.pathname.slice(0, 120),
  };
}

function getNearestSection(el) {
  const sec = el?.closest?.('[data-amp-section]');
  return sec?.getAttribute?.('data-amp-section') || undefined;
}

function cleanProps(props) {
  const out = {};
  Object.entries(props || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      out[k] = v;
    }
  });
  return out;
}

function buildEnrichedProps(properties = {}) {
  return cleanProps({
    app_surface: 'web',
    host_env: getHostEnv(),
    device_type: getDeviceType(),
    route_path: currentContext.route_path,
    page_name: currentContext.page_name,
    page_category: currentContext.page_category,
    page_group: currentContext.page_group,
    seo_locality: currentContext.seo_locality,
    person_slug: currentContext.person_slug,
    holiday_theme: currentContext.holiday_theme && currentContext.holiday_theme !== 'none'
      ? currentContext.holiday_theme
      : undefined,
    ...properties,
  });
}

function installGlobalListeners() {
  if (typeof window === 'undefined' || listenersInstalled) return;
  listenersInstalled = true;

  document.addEventListener(
    'click',
    (event) => {
      if (!amplitudeInitialized) return;
      const target = event.target;
      if (!target || typeof target.closest !== 'function') return;

      const tagged = target.closest('[data-amp-event]');
      if (tagged) {
        const eventName = tagged.getAttribute('data-amp-event');
        if (eventName) {
          const anchor = target.closest('a[href]');
          const outbound = anchor ? classifyOutboundLink(anchor.getAttribute('href')) : null;
          const labelAttr = tagged.getAttribute('data-amp-label');
          const fallbackLabel =
            tagged.getAttribute('aria-label') || tagged.textContent || '';
          trackEvent(eventName, {
            tag: tagged.getAttribute('data-amp-tag') || undefined,
            feature: tagged.getAttribute('data-amp-feature') || undefined,
            section: tagged.getAttribute('data-amp-section') || getNearestSection(tagged),
            label: sanitizeText(labelAttr || fallbackLabel, 70) || undefined,
            value: tagged.getAttribute('data-amp-value') || undefined,
            ...(outbound || {}),
          });
          return;
        }
      }

      const anchor = target.closest('a[href]');
      if (anchor) {
        const outbound = classifyOutboundLink(anchor.getAttribute('href'));
        if (outbound) {
          trackEvent('Outbound Link Clicked', {
            ...outbound,
            section: getNearestSection(anchor),
            tag: anchor.getAttribute('data-amp-tag') || undefined,
            label: sanitizeText(
              anchor.getAttribute('data-amp-label') ||
                anchor.getAttribute('aria-label') ||
                anchor.textContent ||
                '',
              70
            ) || undefined,
          });
        }
      }
    },
    { capture: true, passive: true }
  );

  const reportGlobalError = (errorType, message, source) => {
    if (!amplitudeInitialized) return;
    const key = currentContext.route_path || '/';
    if (runtimeErrorRouteKey !== key) {
      runtimeErrorRouteKey = key;
      runtimeErrorCount = 0;
    }
    if (runtimeErrorCount >= MAX_ERRORS_PER_ROUTE) return;
    runtimeErrorCount += 1;
    trackEvent('Client Error Occurred', {
      error_type: errorType,
      error_message: sanitizeText(message || 'unknown_error', 140),
      error_source: source ? sanitizeText(source, 80) : undefined,
    });
  };

  window.addEventListener('error', (e) => {
    if (!e?.message || e.message === 'Script error.') return;
    reportGlobalError('runtime_error', e.message, e.filename ? e.filename.split('/').pop() : undefined);
  });

  window.addEventListener('unhandledrejection', (e) => {
    const reason = e?.reason;
    const msg =
      typeof reason === 'string'
        ? reason
        : reason?.code || reason?.message || 'unhandled_promise_rejection';
    reportGlobalError('unhandled_rejection', msg);
  });
}

export function initAmplitude() {
  if (typeof window === 'undefined') return false;
  if (amplitudeInitialized) return true;
  const amplitudeKey = import.meta.env.VITE_AMPLITUDE_API_KEY;
  if (!amplitudeKey) {
    console.error('[amplitude] VITE_AMPLITUDE_API_KEY is not set — no events will be sent');
    return false;
  }

  Promise.resolve(
    initAll(amplitudeKey, {
      serverZone: 'US',
      analytics: {
        autocapture: {
          attribution: true,
          pageViews: true,
          sessions: true,
          formInteractions: true,
          fileDownloads: true,
          elementInteractions: {
            dataAttributePrefix: 'data-amp-',
          },
          frustrationInteractions: true,
          networkTracking: {
            ignoreAmplitudeRequests: true,
            ignoreHosts: [
              '*.googleapis.com',
              '*.firebaseio.com',
              '*.firebaseapp.com',
              '*.gstatic.com',
              '*.amplitude.com',
              '*.googleusercontent.com',
            ],
          },
          webVitals: true,
          performanceTracking: true,
        },
      },
      sessionReplay: {
        sampleRate: 1,
        privacyConfig: {
          maskSelector: [
            'input[type="password"]',
            'input[autocomplete="one-time-code"]',
            '[data-amp-mask]',
          ],
          blockSelector: ['[data-amp-block]'],
        },
      },
    })
  ).catch(() => {});

  amplitudeInitialized = true;
  installGlobalListeners();
  return true;
}

export function setAnalyticsContext(partial = {}) {
  currentContext = {
    ...currentContext,
    ...cleanProps(partial),
  };
}

export function ampTag({ event, tag, feature, section, label, value } = {}) {
  return cleanProps({
    'data-amp-event': event,
    'data-amp-tag': tag,
    'data-amp-feature': feature,
    'data-amp-section': section,
    'data-amp-label': label,
    'data-amp-value': value !== undefined && value !== null ? String(value) : undefined,
  });
}

export function trackEvent(eventName, properties = {}) {
  if (typeof window === 'undefined' || !amplitudeInitialized || !eventName) return;
  try {
    track(eventName, buildEnrichedProps(properties));
  } catch {
    // Never let analytics break UI flows
  }
}

export function trackPageView({
  pathname,
  search = '',
  previousPath,
  isAuthenticated = false,
  holidayTheme = 'none',
} = {}) {
  if (typeof window === 'undefined' || !amplitudeInitialized) return;
  try {
    const resolved = resolveRouteAnalytics(pathname, search);
    currentContext = {
      route_path: resolved.route_path,
      page_name: resolved.page_name,
      page_category: resolved.page_category,
      page_group: resolved.page_group,
      seo_locality: resolved.seo_locality,
      person_slug: resolved.person_slug,
      holiday_theme: holidayTheme || 'none',
    };

    const params = new URLSearchParams(search || '');
    const utmProps = {};
    UTM_KEYS.forEach((key) => {
      const val = params.get(key);
      if (val) utmProps[key] = sanitizeText(val, 80);
    });
    const queryKeys = Array.from(new Set(Array.from(params.keys()))).slice(0, 12);

    trackEvent('Page Viewed', {
      route_pattern: resolved.route_pattern,
      previous_path: previousPath || undefined,
      seo_pincode: resolved.seo_pincode,
      seo_service_type: resolved.seo_service_type,
      person_name: resolved.person_name,
      person_role: resolved.person_role,
      team_group: resolved.team_group,
      qr_campaign: resolved.qr_campaign,
      is_authenticated: Boolean(isAuthenticated),
      query_keys: queryKeys.length > 0 ? queryKeys : undefined,
      referrer_host: (() => {
        if (!document.referrer) return undefined;
        try {
          const refHost = new URL(document.referrer).hostname.toLowerCase();
          return refHost !== window.location.hostname.toLowerCase() ? refHost : undefined;
        } catch {
          return undefined;
        }
      })(),
      ...utmProps,
    });
    return resolved;
  } catch {
    return null;
  }
}

export function trackFeature(feature, action, properties = {}) {
  if (!feature || !action) return;
  trackEvent('Feature Used', {
    feature,
    action,
    ...properties,
  });
}

export function trackError(errorType, details = {}) {
  trackEvent('Error Occurred', {
    error_type: errorType || 'app_error',
    error_code: details.code ? sanitizeText(details.code, 60) : undefined,
    error_message: details.message ? sanitizeText(details.message, 120) : undefined,
    context: details.context ? sanitizeText(details.context, 60) : undefined,
  });
}

export function setUserProperties(props = {}) {
  if (typeof window === 'undefined' || !amplitudeInitialized) return;
  try {
    const entries = Object.entries(cleanProps(props));
    if (entries.length === 0) return;
    const id = new Identify();
    entries.forEach(([k, v]) => {
      if (k === 'wallet_balance') {
        id.set('wallet_balance_bucket', walletBalanceBucket(v));
      } else {
        id.set(k, v);
      }
    });
    identify(id);
  } catch {
    // Never let analytics break flows
  }
}

export function identifyUser(user) {
  if (typeof window === 'undefined' || !amplitudeInitialized || !user?.uid) return;
  try {
    setUserId(user.uid);
    const id = new Identify();
    id.set('is_authenticated', true);
    id.set('has_phone', Boolean(user.hasPhoneProvider || user.mobile || user.phoneNumber));
    id.set('has_email', Boolean(user.hasEmailProvider || user.email));
    id.set('is_staff', Boolean(user.isStaff));
    if (Array.isArray(user.providers) && user.providers.length > 0) {
      id.set('auth_providers', user.providers);
    }
    if (typeof user.subscriptionActive === 'boolean') {
      id.set('has_active_subscription', user.subscriptionActive);
    }
    if (user.subscriptionPlan || user.subscriptionTier) {
      id.set('subscription_tier', String(user.subscriptionPlan || user.subscriptionTier));
    }
    if (typeof user.andesPassActive === 'boolean') {
      id.set('has_active_pass', user.andesPassActive);
    }
    id.set('last_host_env', getHostEnv());
    id.set('last_device_type', getDeviceType());
    id.setOnce('first_seen_surface', 'web');
    identify(id);
  } catch {
    // Never let analytics break auth flows
  }
}

export function resetAnalytics() {
  if (typeof window === 'undefined' || !amplitudeInitialized) return;
  try {
    reset();
  } catch {
    // Ignore reset errors
  }
}

export function trackRevenue({
  productId,
  price,
  quantity = 1,
  revenueType = 'order',
  currency = 'INR',
  properties = {},
}) {
  if (typeof window === 'undefined' || !amplitudeInitialized) return;
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) return;
  try {
    const rev = new Revenue()
      .setProductId(String(productId || 'andes_service'))
      .setPrice(numericPrice)
      .setQuantity(Math.max(1, Number(quantity) || 1))
      .setRevenueType(revenueType)
      .setEventProperties(
        buildEnrichedProps({
          currency,
          ...properties,
        })
      );
    revenue(rev);
  } catch {
    // Never let revenue tracking break checkout
  }
}

export function flushAnalytics() {
  if (typeof window === 'undefined' || !amplitudeInitialized) return;
  try {
    flush();
  } catch {
    // Ignore flush errors
  }
}
