import React from 'react';
import { FaSnowflake } from 'react-icons/fa';
import { useHoliday } from '../../context/HolidayContext';

/**
 * Compact understated circular snowflake toggle for mobile headers and sidebar footer.
 */
export function HolidayNavButton({ isHeroOverlay = false, variant = 'nav', className = '' }) {
  const { seasonActive, holidayEnabled, features, toggleHoliday } = useHoliday();
  if (!seasonActive || features?.visitorToggle === false) return null;

  const isSidebar = variant === 'sidebar';
  const colorCls = isSidebar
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
      onClick={toggleHoliday}
      aria-label={holidayEnabled ? 'Turn off winter snow' : 'Turn on winter snow'}
      aria-pressed={holidayEnabled}
      title={holidayEnabled ? 'Turn off winter snow' : 'Turn on winter snow'}
      className={`inline-flex items-center justify-center ${isSidebar ? 'w-9 h-9' : 'w-8 h-8'} rounded-full border transition-all shrink-0 ${colorCls} ${className}`}
    >
      <FaSnowflake size={isSidebar ? 13 : 12} />
    </button>
  );
}

/**
 * Discreet icon-only circular snowflake toggle on desktop (bottom-left z-[104]).
 */
export default function HolidayToggle() {
  const { seasonActive, holidayEnabled, features, toggleHoliday } = useHoliday();
  if (!seasonActive || features?.visitorToggle === false) return null;

  return (
    <button
      type="button"
      onClick={toggleHoliday}
      aria-label={holidayEnabled ? 'Turn off winter snow' : 'Turn on winter snow'}
      aria-pressed={holidayEnabled}
      title={holidayEnabled ? 'Turn off winter snow' : 'Turn on winter snow'}
      className={`hidden lg:inline-flex fixed bottom-5 left-5 z-[104] items-center justify-center w-9 h-9 rounded-full border backdrop-blur-md transition-all ${
        holidayEnabled
          ? 'bg-[#081B33]/75 border-sky-200/30 text-sky-200 hover:bg-[#081B33] hover:text-white shadow-md'
          : 'bg-white/85 border-slate-200 text-slate-400 hover:text-[#081B33] shadow-sm'
      }`}
    >
      <FaSnowflake size={13} />
    </button>
  );
}
