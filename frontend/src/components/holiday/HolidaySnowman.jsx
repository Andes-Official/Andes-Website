import React, { useEffect, useId, useRef, useState } from 'react';
import { emitSnowPuff, useHoliday } from '../../context/HolidayContext';

/**
 * Editorial waving snowman accent for Shreya / Contact surfaces.
 * Clicking or tapping gives it a quick playful hop and a tiny snow puff.
 */
export default function HolidaySnowman({
  size = 'md',
  className = '',
  interactive = true,
}) {
  const { holidayEnabled, features } = useHoliday();
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const [hopping, setHopping] = useState(false);
  const hopTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    };
  }, []);

  if (!holidayEnabled || features?.snowmanMascot === false) return null;

  const sizeClass =
    size === 'sm'
      ? 'w-11 h-[54px]'
      : 'w-16 h-[76px] sm:w-[74px] sm:h-[88px]';

  const handleInteract = (e) => {
    if (!interactive) return;
    setHopping(false);
    window.requestAnimationFrame(() => {
      setHopping(true);
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
      hopTimerRef.current = window.setTimeout(() => setHopping(false), 360);
    });
    const rect = e.currentTarget.getBoundingClientRect();
    emitSnowPuff(rect.left + rect.width / 2, rect.top + rect.height * 0.22, 12);
  };

  return (
    <button
      type="button"
      onClick={handleInteract}
      tabIndex={interactive ? 0 : -1}
      aria-label="Say hi to the Andes snowman"
      className={`inline-flex items-center justify-center bg-transparent border-0 p-0 focus:outline-none ${
        interactive ? 'cursor-pointer' : 'pointer-events-none'
      } ${hopping ? 'holiday-snowman-hop' : ''} ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 96 116"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_10px_rgba(8,27,51,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`ball-${safeId}`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#E6F4FF" />
            <stop offset="100%" stopColor="#C8E6FB" />
          </radialGradient>
        </defs>

        {/* Soft snow mound base */}
        <ellipse cx="48" cy="107" rx="34" ry="7.5" fill="#DCEEFD" fillOpacity="0.9" />
        <ellipse cx="48" cy="106" rx="28" ry="5" fill="#FFFFFF" fillOpacity="0.95" />

        {/* Left resting twig arm */}
        <path
          d="M27,62 L10,54 M16,56 L12,48 M14,55 L9,59"
          fill="none"
          stroke="#78350F"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Right waving twig arm */}
        <g className="holiday-snowman-arm">
          <path
            d="M69,62 L85,48 M79,53 L83,42 M81,51 L89,50"
            fill="none"
            stroke="#78350F"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        {/* Bottom snowball */}
        <circle cx="48" cy="87" r="21" fill={`url(#ball-${safeId})`} />
        {/* Middle snowball */}
        <circle cx="48" cy="60" r="15.5" fill={`url(#ball-${safeId})`} />
        {/* Head snowball */}
        <circle cx="48" cy="36" r="12.5" fill={`url(#ball-${safeId})`} />

        {/* Charcoal buttons */}
        <circle cx="48" cy="59" r="2" fill="#0F172A" />
        <circle cx="48" cy="68" r="2.1" fill="#0F172A" />
        <circle cx="48" cy="82" r="2.2" fill="#0F172A" />

        {/* Cozy Andes-blue knit scarf with white/crimson stripes */}
        <path
          d="M54,48 C59,54 63,62 61,72 C57,71 54,68 52,64 C52,58 50,53 48,49 Z"
          fill="#0A6FD8"
        />
        <path d="M53.5,58 L60.5,60 M54,64 L61,66" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.9" />
        <path d="M53,61 L60.5,63" stroke="#DC2626" strokeWidth="1.2" />
        <rect x="34" y="44" width="28" height="7" rx="3.5" fill="#0A6FD8" />
        <path d="M39,45.5 L39,49.5 M47,45.5 L47,49.5 M55,45.5 L55,49.5" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.88" />
        <path d="M43,45.5 L43,49.5 M51,45.5 L51,49.5" stroke="#DC2626" strokeWidth="1.2" />

        {/* Face: eyes, tiny dotted smile, orange carrot nose */}
        <circle cx="43.5" cy="33" r="1.7" fill="#081B33" />
        <circle cx="52.5" cy="33" r="1.7" fill="#081B33" />
        <circle cx="43" cy="32.4" r="0.5" fill="#FFFFFF" />
        <circle cx="52" cy="32.4" r="0.5" fill="#FFFFFF" />

        <path d="M48,35.2 L59,37.8 L48,39.4 Z" fill="#F97316" />
        <path d="M48,35.2 L56,37 L48,37.2 Z" fill="#FB923C" fillOpacity="0.85" />

        <g fill="#081B33">
          <circle cx="42.5" cy="40.5" r="0.95" />
          <circle cx="45" cy="42" r="0.95" />
          <circle cx="48" cy="42.4" r="0.95" />
          <circle cx="51" cy="42" r="0.95" />
        </g>

        {/* Slightly tilted dark-navy top hat with crimson ribbon & holly sprig */}
        <g transform="translate(46, 25) rotate(-10)">
          <rect x="-15" y="-2" width="30" height="4.2" rx="2.1" fill="#081B33" />
          <rect x="-10" y="-17" width="20" height="16" rx="2.5" fill="#081B33" />
          <rect x="-10" y="-6.2" width="20" height="4" fill="#DC2626" />
          {/* Evergreen holly leaves & berry */}
          <ellipse cx="7" cy="-6" rx="4" ry="2.2" fill="#15803D" transform="rotate(-25 7 -6)" />
          <ellipse cx="10.5" cy="-4.5" rx="3.4" ry="1.9" fill="#16A34A" transform="rotate(28 10.5 -4.5)" />
          <circle cx="8" cy="-4.8" r="1.4" fill="#EF4444" />
        </g>
      </svg>
    </button>
  );
}
