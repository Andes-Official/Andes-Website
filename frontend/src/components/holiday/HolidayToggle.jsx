import React from 'react';
import { FaSnowflake } from 'react-icons/fa';
import { HOLIDAY_SEASON_ACTIVE, useHoliday } from '../../context/HolidayContext';

/**
 * Compact circular snow toggle placed inside mobile headers so mobile bottom
 * navigation and floating buttons stay completely unobstructed.
 */
export function HolidayNavButton({ isHeroOverlay = false, className = '' }) {
  const { holidayEnabled, toggleHoliday } = useHoliday();
  if (!HOLIDAY_SEASON_ACTIVE) return null;

  return (
    <button
      type="button"
      onClick={toggleHoliday}
      aria-label={holidayEnabled ? 'Turn off winter snow' : 'Turn on winter snow'}
      aria-pressed={holidayEnabled}
      title={holidayEnabled ? 'Winter snow on' : 'Winter snow off'}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all shrink-0 ${
        holidayEnabled
          ? isHeroOverlay
            ? 'bg-sky-400/25 border-sky-200/50 text-sky-100 shadow-[0_0_14px_rgba(125,211,252,0.45)]'
            : 'bg-sky-50 border-sky-200 text-[#0A6FD8] shadow-[0_0_10px_rgba(56,189,248,0.28)]'
          : isHeroOverlay
          ? 'bg-white/10 border-white/20 text-white/65 hover:text-white'
          : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-[#081B33]'
      } ${className}`}
    >
      <FaSnowflake
        size={14}
        className={holidayEnabled ? 'holiday-flake-spin' : ''}
      />
    </button>
  );
}

/**
 * Sleek desktop-only frosted glass Winter toggle + Flurry trigger pill.
 * Anchored bottom-left at z-[104] so it never collides with AiChatWidget (bottom-right z-[105]).
 */
export default function HolidayToggle() {
  const { holidayEnabled, flurryActive, toggleHoliday, triggerFlurry } = useHoliday();
  if (!HOLIDAY_SEASON_ACTIVE) return null;

  return (
    <div
      className="hidden lg:inline-flex fixed bottom-6 left-6 z-[104] items-center gap-1 rounded-full bg-[#081B33]/88 backdrop-blur-xl text-white border border-sky-200/30 shadow-[0_14px_36px_rgba(8,27,51,0.28)] px-1.5 py-1.5 font-sans"
      role="group"
      aria-label="Winter holiday theme controls"
    >
      <button
        type="button"
        onClick={toggleHoliday}
        aria-pressed={holidayEnabled}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
          holidayEnabled
            ? 'bg-sky-400/20 text-sky-100 hover:bg-sky-400/30'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`}
      >
        <FaSnowflake
          size={12}
          className={holidayEnabled ? 'text-sky-300 holiday-flake-spin' : 'text-slate-400'}
        />
        <span>{holidayEnabled ? 'Winter On' : 'Winter Off'}</span>
      </button>

      {holidayEnabled && (
        <>
          <span aria-hidden="true" className="h-4 w-px bg-sky-200/20" />
          <button
            type="button"
            onClick={triggerFlurry}
            title="Trigger a sparkling snow flurry"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              flurryActive
                ? 'bg-[#38BDF8] text-[#06172C] shadow-[0_0_16px_rgba(56,189,248,0.65)] animate-pulse'
                : 'text-sky-100 hover:bg-white/12 hover:text-white'
            }`}
          >
            <FaSnowflake size={11} className={flurryActive ? 'animate-spin' : 'text-sky-200'} />
            <span>{flurryActive ? 'Snowing!' : 'Flurry'}</span>
          </button>
        </>
      )}
    </div>
  );
}
