import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight, FaHome, FaTag, FaShieldAlt, FaClock, FaBoxOpen } from 'react-icons/fa';
import AndesLogo from '../components/AndesLogo';
import { emitSnowPuff, useHoliday } from '../context/HolidayContext';
import { trackEvent } from '../utils/analytics';

const QUICK_DESTINATIONS = [
  {
    title: 'Services & live rates',
    desc: 'Wash & Fold from ₹59/kg, Dry Cleaning from ₹49+',
    to: '/services',
    icon: FaTag,
  },
  {
    title: 'How Andes works',
    desc: '24h Standard or 4h Instant doorstep pickup',
    to: '/how-it-works',
    icon: FaClock,
  },
  {
    title: 'Andes Assured',
    desc: '10× garment cover & separate RO drums',
    to: '/andes-assured',
    icon: FaShieldAlt,
  },
  {
    title: 'Track my orders',
    desc: 'View live status & 6-digit handover OTPs',
    to: '/dashboard/orders',
    icon: FaBoxOpen,
  },
];

const GLOBE_FLAKES = [
  { left: '16%', size: 4, delay: '0s', duration: '4.4s' },
  { left: '29%', size: 3, delay: '1.3s', duration: '3.9s' },
  { left: '43%', size: 4.5, delay: '0.6s', duration: '4.8s' },
  { left: '58%', size: 3, delay: '2.1s', duration: '4.1s' },
  { left: '70%', size: 4, delay: '0.9s', duration: '4.6s' },
  { left: '82%', size: 3.5, delay: '1.7s', duration: '3.8s' },
  { left: '50%', size: 2.5, delay: '2.8s', duration: '4.3s' },
];

const NotFound = () => {
  const location = useLocation();
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const showSnowGlobe = isWinter && features?.festiveAccents !== false;
  const showNewYearOrb = isNewYear && newYearFeatures?.festiveAccents !== false;
  const missingPath = location.pathname || '/';

  useEffect(() => {
    let referrerHost;
    try {
      if (document.referrer) {
        referrerHost = new URL(document.referrer).hostname.toLowerCase();
      }
    } catch {
      referrerHost = undefined;
    }
    trackEvent('Not Found Viewed', {
      attempted_path: missingPath,
      referrer_host: referrerHost,
    });
  }, [missingPath]);

  const handleShakeGlobe = (e) => {
    if (!showSnowGlobe && !showNewYearOrb) return;
    const rect = e.currentTarget.getBoundingClientRect();
    emitSnowPuff(rect.left + rect.width / 2, rect.top + rect.height * 0.28, 14);
    trackEvent('Easter Egg Triggered', { egg: showNewYearOrb ? 'not_found_ny_orb' : 'not_found_snow_globe' });
  };

  return (
    <div className="holiday-winter-section min-h-[88vh] bg-[#F6F4EF] pt-24 pb-16 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8 font-sans text-[#081B33] flex items-center">
      <Helmet>
        <title>404 — Page Not Found | Andes Laundry</title>
        <meta
          name="description"
          content="This page seems to have gone missing in the wash. Return to Andes Laundry Pune."
        />
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="max-w-5xl mx-auto w-full">
        {/* Main Editorial Split Card */}
        <div className="bg-white rounded-[2rem] border border-[#E5E1D8] shadow-[0_20px_60px_-24px_rgba(8,27,51,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Custom Laundry Washer & Missing Sock Visual */}
          <div className="lg:col-span-5 bg-[#07172C] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-35 blur-3xl"
              style={{ background: 'radial-gradient(circle, #0A6FD8 0%, transparent 70%)' }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] font-semibold tracking-wider text-[#7CC4FF]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7CC4FF]" />
                TAG #404
              </span>
              <span className="font-mono text-[11px] text-slate-400">SPIN CYCLE</span>
            </div>

            {/* Crooked Roof + Upside-Down Smile 404 Andes Logo (Snow Globe in Winter Mode) */}
            <div className="relative z-10 my-8 sm:my-10 flex items-center justify-center">
              {showNewYearOrb ? (
                <div
                  onClick={handleShakeGlobe}
                  className="relative w-52 h-52 sm:w-56 sm:h-56 flex flex-col items-center justify-center cursor-pointer"
                >
                  <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full border border-amber-300/45 bg-gradient-to-b from-amber-200/[0.16] via-[#0B1E38]/75 to-amber-300/[0.12] shadow-[inset_0_2px_22px_rgba(253,230,138,0.22),0_18px_42px_rgba(0,0,0,0.48)] flex items-center justify-center overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-5 w-14 h-20 rounded-full border-t-[2.5px] border-l-[2.5px] border-amber-100/35 -rotate-12"
                    />
                    {GLOBE_FLAKES.map((f, i) => (
                      <span
                        key={i}
                        aria-hidden="true"
                        className="holiday-ny-orb-mote pointer-events-none absolute top-0 rounded-full bg-[#FDE68A]"
                        style={{
                          left: f.left,
                          width: f.size,
                          height: f.size,
                          animationDelay: f.delay,
                          animationDuration: f.duration,
                        }}
                      />
                    ))}
                    <AndesLogo
                      variant="sad"
                      interactive
                      withWhiteBg
                      className="relative z-10 h-28 w-28 sm:h-32 sm:w-32 rounded-[1.5rem] p-4 shadow-xl ring-1 ring-amber-200/40"
                      alt="Andes 404 — missing in the wash"
                    />
                  </div>
                  <div className="relative z-10 w-36 h-6 -mt-2 rounded-b-xl bg-gradient-to-b from-[#172B47] to-[#081526] border border-amber-300/40 shadow-lg flex items-center justify-center">
                    <span className="text-[10px] font-bold tracking-[0.22em] text-[#FDE68A]">2027</span>
                  </div>
                  <span className="absolute bottom-1 right-2 z-20 px-3 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] text-[#081B33] font-display font-extrabold text-sm tracking-tight shadow-lg">
                    404
                  </span>
                </div>
              ) : showSnowGlobe ? (
                <div
                  onClick={handleShakeGlobe}
                  className="relative w-52 h-52 sm:w-56 sm:h-56 flex flex-col items-center justify-center"
                >
                  {/* Circular crystal snow globe dome */}
                  <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full border border-sky-200/35 bg-gradient-to-b from-sky-200/[0.14] via-white/[0.06] to-sky-300/[0.16] shadow-[inset_0_2px_18px_rgba(255,255,255,0.22),0_18px_40px_rgba(0,0,0,0.45)] flex items-center justify-center overflow-hidden">
                    {/* Top-left curved glass reflection highlight */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-5 w-14 h-20 rounded-full border-t-[3px] border-l-[3px] border-white/30 -rotate-12"
                    />
                    {/* Gentle trapped snowflakes drifting inside the dome */}
                    {GLOBE_FLAKES.map((f, i) => (
                      <span
                        key={i}
                        aria-hidden="true"
                        className="holiday-globe-flake pointer-events-none absolute top-0 rounded-full bg-white/90"
                        style={{
                          left: f.left,
                          width: f.size,
                          height: f.size,
                          animationDelay: f.delay,
                          animationDuration: f.duration,
                        }}
                      />
                    ))}
                    {/* Soft snowy floor mound inside the bottom curve */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-5 inset-x-0 h-14 rounded-t-[100%] bg-gradient-to-b from-white via-[#EAF6FF] to-[#CBE6FA]"
                    />
                    <AndesLogo
                      variant="sad"
                      interactive
                      withWhiteBg
                      className="relative z-10 h-28 w-28 sm:h-32 sm:w-32 rounded-[1.5rem] p-4 shadow-xl ring-1 ring-white/25"
                      alt="Andes 404 — missing in the wash"
                    />
                  </div>
                  {/* Dark navy & gold-trimmed pedestal base */}
                  <div className="relative z-10 w-32 h-5 -mt-2 rounded-b-xl bg-gradient-to-b from-[#1E3A5F] to-[#0B1B30] border border-sky-200/20 shadow-lg flex items-start justify-center">
                    <span className="block w-full h-[2px] bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
                  </div>
                  {/* Big 404 Watermark Badge perched at base corner */}
                  <span className="absolute bottom-1 right-2 z-20 px-3 py-1 rounded-full bg-[#0A6FD8] text-white font-display font-extrabold text-sm tracking-tight shadow-lg">
                    404
                  </span>
                </div>
              ) : (
                <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
                  {/* Crooked Roof + Upside-Down Smile 404 Andes Logo (click 10 times to cheer it up!) */}
                  <AndesLogo
                    variant="sad"
                    interactive
                    withWhiteBg
                    className="h-36 w-36 sm:h-40 sm:w-40 rounded-[2rem] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.45)] ring-2 ring-white/15"
                    alt="Andes 404 — missing in the wash"
                  />

                  {/* Big 404 Watermark Badge */}
                  <span className="absolute -bottom-2 right-0 px-3 py-1 rounded-full bg-[#0A6FD8] text-white font-display font-extrabold text-sm tracking-tight shadow-lg">
                    404
                  </span>
                </div>
              )}
            </div>

            <div className="relative z-10 text-xs text-slate-300 leading-relaxed border-t border-white/10 pt-4">
              Every real Andes bag is tagged and counted at your door—unlike this URL.
            </div>
          </div>

          {/* Right: Editorial Copy & Recovery Actions */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 max-w-full px-3 py-1 rounded-full bg-[#F6F4EF] border border-[#E5E1D8] text-xs font-mono text-[#526071] truncate">
                <span className="text-[#0A6FD8] font-bold">GET</span>
                <span className="truncate">{missingPath}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08]">
                Looks like this page went missing in the wash.
              </h1>

              <p className="text-sm sm:text-base text-[#526071] leading-relaxed max-w-lg">
                The link you followed may have moved or doesn&apos;t exist. Pick up right where you left off below.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3" data-amp-section="not_found">
                <Link
                  to="/"
                  data-amp-event="CTA Clicked"
                  data-amp-tag="not_found_home"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  <FaHome size={13} />
                  <span>Back to home</span>
                </Link>
                <Link
                  to="/services"
                  data-amp-event="CTA Clicked"
                  data-amp-tag="not_found_services"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-sm font-semibold transition-colors"
                >
                  <span>Browse services</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>

            {/* Quick Helpful Destinations */}
            <div className="pt-6 border-t border-[#EDE9E0] space-y-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                Popular places
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_DESTINATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      data-amp-event="Navigation Clicked"
                      data-amp-section="not_found_quick_links"
                      data-amp-tag={`not_found_${item.to.replace(/\W+/g, '_')}`}
                      className="group rounded-2xl bg-[#F6F4EF] hover:bg-[#EDF5FD] border border-[#E5E1D8] hover:border-[#0A6FD8]/35 p-3.5 flex items-start gap-3 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-white border border-[#E5E1D8] text-[#0A6FD8] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon size={12} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#081B33] group-hover:text-[#0A6FD8] transition-colors truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#526071] mt-0.5 line-clamp-1">
                          {item.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
