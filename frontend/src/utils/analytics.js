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

let amplitudeInitialized = false;

export function getHostEnv() {
  if (typeof window === 'undefined') return 'unknown';
  const host = (window.location.hostname || '').toLowerCase();
  if (host === 'andes.co.in' || host === 'www.andes.co.in') return 'production';
  if (host === 'preview.andes.co.in' || host.endsWith('.vercel.app')) return 'preview';
  if (host === 'localhost' || host === '127.0.0.1') return 'local';
  return host || 'unknown';
}

export function initAmplitude() {
  if (amplitudeInitialized) return true;
  const amplitudeKey = import.meta.env.VITE_AMPLITUDE_API_KEY;
  if (!amplitudeKey) {
    console.error('[amplitude] VITE_AMPLITUDE_API_KEY is not set — no events will be sent');
    return false;
  }

  initAll(amplitudeKey, {
    serverZone: 'US',
    analytics: {
      autocapture: {
        attribution: true,
        pageViews: true,
        sessions: true,
        formInteractions: true,
        fileDownloads: true,
        elementInteractions: true,
        frustrationInteractions: true,
        networkTracking: true,
        webVitals: true,
        performanceTracking: true,
      },
    },
    sessionReplay: {
      sampleRate: 1,
    },
  });

  amplitudeInitialized = true;
  return true;
}

export function trackEvent(eventName, properties = {}) {
  if (!amplitudeInitialized || !eventName) return;
  try {
    track(eventName, {
      app_surface: 'web',
      host_env: getHostEnv(),
      ...properties,
    });
  } catch {
    // Never let analytics break UI flows
  }
}

export function identifyUser(user) {
  if (!amplitudeInitialized || !user?.uid) return;
  try {
    setUserId(user.uid);
    const id = new Identify();
    id.set('has_phone', Boolean(user.hasPhoneProvider || user.mobile || user.phoneNumber));
    id.set('has_email', Boolean(user.hasEmailProvider || user.email));
    id.set('is_staff', Boolean(user.isStaff));
    if (Array.isArray(user.providers) && user.providers.length > 0) {
      id.set('auth_providers', user.providers);
    }
    id.set('last_host_env', getHostEnv());
    id.setOnce('first_seen_surface', 'web');
    identify(id);
  } catch {
    // Never let analytics break auth flows
  }
}

export function resetAnalytics() {
  if (!amplitudeInitialized) return;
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
  if (!amplitudeInitialized) return;
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) return;
  try {
    const rev = new Revenue()
      .setProductId(String(productId || 'andes_service'))
      .setPrice(numericPrice)
      .setQuantity(Math.max(1, Number(quantity) || 1))
      .setRevenueType(revenueType)
      .setEventProperties({
        currency,
        app_surface: 'web',
        host_env: getHostEnv(),
        ...properties,
      });
    revenue(rev);
  } catch {
    // Never let revenue tracking break checkout
  }
}

export function flushAnalytics() {
  if (!amplitudeInitialized) return;
  try {
    flush();
  } catch {
    // Ignore flush errors
  }
}
