import React, { useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaApple, FaGooglePlay, FaGlobe } from 'react-icons/fa';
import { trackEvent, flushAnalytics } from '../utils/analytics';

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.andes.laundry';
const APP_STORE_URL = 'https://apps.apple.com/in/app/andes/id6747010488';
const DESKTOP_URL = 'https://andes.co.in';

function detectPlatform() {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || navigator.vendor || window.opera || '';
  if (/android/i.test(ua)) return 'android';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  return 'desktop';
}

/**
 * In-house smart QR redirect route (/qr, /qr/:campaign, /go):
 * - Android -> Google Play Store
 * - iOS -> Apple App Store
 * - Desktop -> https://andes.co.in (main website)
 * Fires Google Analytics event `qr_scan` (with platform + campaign/source) before redirecting.
 */
export default function SmartQrRedirect() {
  const { campaign } = useParams();
  const [searchParams] = useSearchParams();

  const platform = useMemo(() => detectPlatform(), []);
  const source = campaign || searchParams.get('src') || searchParams.get('utm_campaign') || 'direct_qr';

  const targetUrl = useMemo(() => {
    if (platform === 'android') {
      const ref = encodeURIComponent(`utm_source=andes_qr&utm_medium=qr&utm_campaign=${source}`);
      return `${PLAY_STORE_URL}&referrer=${ref}`;
    }
    if (platform === 'ios') {
      return APP_STORE_URL;
    }
    const qs = source && source !== 'direct_qr' ? `?utm_source=andes_qr&utm_campaign=${encodeURIComponent(source)}` : '';
    return `${DESKTOP_URL}/${qs}`;
  }, [platform, source]);

  useEffect(() => {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'qr_scan', {
          platform,
          campaign: source,
          destination: targetUrl,
          transport_type: 'beacon',
        });
      }
      trackEvent('QR Code Scanned', {
        platform,
        campaign: source,
        destination: targetUrl,
      });
      flushAnalytics();
    } catch {
      // ignore analytics errors
    }

    const timer = setTimeout(() => {
      window.location.replace(targetUrl);
    }, 250);
    return () => clearTimeout(timer);
  }, [platform, source, targetUrl]);

  const label =
    platform === 'android'
      ? 'Google Play Store'
      : platform === 'ios'
        ? 'Apple App Store'
        : 'Andes Laundry Website';

  return (
    <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-6 font-sans text-[#081B33]">
      <Helmet>
        <title>Opening Andes Laundry…</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5E1D8] shadow-xl p-8 text-center space-y-5">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#1390F1]/10 text-[#1390F1] flex items-center justify-center">
          <div className="h-6 w-6 rounded-full border-2 border-[#1390F1] border-t-transparent animate-spin" />
        </div>

        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#081B33]">
            Opening {label}…
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Redirecting you automatically. If nothing happens, tap below.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <a
            href={PLAY_STORE_URL}
            className="flex items-center justify-center gap-2.5 w-full rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] text-white font-bold text-sm py-3 px-4 transition"
          >
            <FaGooglePlay size={16} /> Open on Google Play (Android)
          </a>
          <a
            href={APP_STORE_URL}
            className="flex items-center justify-center gap-2.5 w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3 px-4 transition"
          >
            <FaApple size={18} /> Open on App Store (iOS)
          </a>
          <a
            href={DESKTOP_URL}
            className="flex items-center justify-center gap-2.5 w-full rounded-xl border border-slate-200 hover:bg-slate-50 text-[#081B33] font-bold text-sm py-3 px-4 transition"
          >
            <FaGlobe size={15} /> Visit andes.co.in
          </a>
        </div>
      </div>
    </div>
  );
}
