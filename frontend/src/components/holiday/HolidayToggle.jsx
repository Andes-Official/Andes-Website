import React from 'react';
import { FaSnowflake } from 'react-icons/fa';
import { useHoliday } from '../../context/HolidayContext';
import { trackEvent } from '../../utils/analytics';

function SparkleIcon({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
    </svg>
  );
}

/**
 * Compact understated circular snowflake / New Year sparkle toggle for mobile headers and sidebar footer.
 */
export function HolidayNavButton({ isHeroOverlay = false, variant = 'nav', className = '' }) {
  const { seasonActive, holidayEnabled, activeTheme, features, newYearFeatures, toggleHoliday } =
    useHoliday();
  const isNyTheme = activeTheme === 'new_year';
  const toggleAllowed = isNyTheme
    ? newYearFeatures?.visitorToggle !== false
    : features?.visitorToggle !== false;
  if (!seasonActive || !toggleAllowed) return null;

  const isSidebar = variant === 'sidebar';
  const label = isNyTheme
    ? holidayEnabled
      ? 'Turn off New Year effects'
      : 'Turn on New Year effects'
    : holidayEnabled
    ? 'Turn off winter snow'
    : 'Turn on winter snow';

  const colorCls = isNyTheme
    ? isSidebar
      ? holidayEnabled
        ? 'bg-[#081B33]/85 border-amber-300/40 text-amber-200 hover:bg-[#081B33] hover:text-amber-100 shadow-sm'
        : 'bg-white border-[#E5E1D8] text-slate-400 hover:text-[#081B33] hover:border-[#CFC8BC]'
      : holidayEnabled
      ? isHeroOverlay
        ? 'bg-amber-400/20 border-amber-200/45 text-amber-100'
        : 'bg-[#FDF8EC] border-[#E8D59E] text-[#8A6612]'
      : isHeroOverlay
      ? 'bg-white/10 border-white/20 text-white/60 hover:text-white'
      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-[#081B33]'
    : isSidebar
    ? holidayEnabled
      ? 'bg-[#081B33]/80 border-sky-200/30 text-sky-200 hover:bg-[#081B33] hover:text-white shadow-sm'
      : 'bg-white border-[#E5E1D8] text-slate-400 hover:text-[#081B33] hover:border-[#CFC8BC]'
    : holidayEnabled
    ? isHeroOverlay
      ? 'bg-sky-400/20 border-sky-200/40 text-sky-100'
      : 'bg-sky-50 border-sky-200 text-[#0A6FD8]'
    : isHeroOverlay
    ? 'bg-white/10 border-white/20 text-white/60 hover:text-white'
    : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-[#081B33]';

  return (
    <button
      type="button"
      onClick={() => {
        trackEvent('Holiday Effect Toggled', {
          theme: activeTheme || 'none',
          next_enabled: !holidayEnabled,
          source: variant,
        });
        toggleHoliday();
      }}
      aria-label={label}
      aria-pressed={holidayEnabled}
      title={label}
      className={`inline-flex items-center justify-center ${
        isSidebar ? 'w-9 h-9' : 'w-8 h-8'
      } rounded-full border transition-all shrink-0 ${colorCls} ${className}`}
    >
      {isNyTheme ? (
        <SparkleIcon size={isSidebar ? 13 : 12} />
      ) : (
        <FaSnowflake size={isSidebar ? 13 : 12} />
      )}
    </button>
  );
}

/**
 * Discreet icon-only circular toggle on desktop (bottom-left z-[104]).
 */
export default function HolidayToggle() {
  const { seasonActive, holidayEnabled, activeTheme, features, newYearFeatures, toggleHoliday } =
    useHoliday();
  const isNyTheme = activeTheme === 'new_year';
  const toggleAllowed = isNyTheme
    ? newYearFeatures?.visitorToggle !== false
    : features?.visitorToggle !== false;
  if (!seasonActive || !toggleAllowed) return null;

  const label = isNyTheme
    ? holidayEnabled
      ? 'Turn off New Year effects'
      : 'Turn on New Year effects'
    : holidayEnabled
    ? 'Turn off winter snow'
    : 'Turn on winter snow';

  return (
    <button
      type="button"
      onClick={() => {
        trackEvent('Holiday Effect Toggled', {
          theme: activeTheme || 'none',
          next_enabled: !holidayEnabled,
          source: 'desktop_floating',
        });
        toggleHoliday();
      }}
      aria-label={label}
      aria-pressed={holidayEnabled}
      title={label}
      className={`hidden lg:inline-flex fixed bottom-5 left-5 z-[104] items-center justify-center w-9 h-9 rounded-full border backdrop-blur-md transition-all ${
        isNyTheme
          ? holidayEnabled
            ? 'bg-[#081B33]/85 border-amber-300/40 text-amber-200 hover:bg-[#081B33] hover:text-amber-100 shadow-md'
            : 'bg-white/85 border-slate-200 text-slate-400 hover:text-[#081B33] shadow-sm'
          : holidayEnabled
          ? 'bg-[#081B33]/75 border-sky-200/30 text-sky-200 hover:bg-[#081B33] hover:text-white shadow-md'
          : 'bg-white/85 border-slate-200 text-slate-400 hover:text-[#081B33] shadow-sm'
      }`}
    >
      {isNyTheme ? <SparkleIcon size={13} /> : <FaSnowflake size={13} />}
    </button>
  );
}
