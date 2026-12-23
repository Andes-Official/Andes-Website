import React from 'react';
import { useHoliday } from '../../context/HolidayContext';

const BULB_PALETTE = [
  { fill: '#FDE68A', glow: 'rgba(253, 230, 138, 0.72)' }, // champagne gold
  { fill: '#F87171', glow: 'rgba(248, 113, 113, 0.68)' }, // soft ruby
  { fill: '#34D399', glow: 'rgba(52, 211, 153, 0.64)' },  // evergreen emerald
  { fill: '#7DD3FC', glow: 'rgba(125, 211, 252, 0.72)' }, // glacier blue
  { fill: '#FFFBEB', glow: 'rgba(255, 251, 235, 0.78)' }, // warm ivory
  { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.68)' },  // warm amber
];

function LightStrand({ count }) {
  const viewWidth = count * 100;
  let d = 'M 0,1';
  for (let i = 0; i < count; i++) {
    const xEnd = (i + 1) * 100;
    const xMid = i * 100 + 50;
    d += ` Q ${xMid},29 ${xEnd},1`;
  }

  return (
    <div className="relative w-full h-[46px] overflow-visible">
      <svg
        viewBox={`0 0 ${viewWidth} 22`}
        preserveAspectRatio="none"
        className="w-full h-[18px] block overflow-visible"
        aria-hidden="true"
      >
        <path
          d={d}
          fill="none"
          stroke="#2B435E"
          strokeWidth="1.25"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
      </svg>

      {Array.from({ length: count }).map((_, i) => {
        const c = BULB_PALETTE[i % BULB_PALETTE.length];
        const delay = `${((i * 0.37) % 2.4).toFixed(2)}s`;
        const duration = `${(2.6 + ((i * 0.53) % 1.8)).toFixed(2)}s`;
        const leftPct = ((i + 0.5) / count) * 100;
        return (
          <div
            key={i}
            className="holiday-bulb absolute flex flex-col items-center pointer-events-none"
            style={{
              left: `${leftPct}%`,
              top: '12px',
              transform: 'translateX(-50%)',
              transformOrigin: 'top center',
              animationDelay: delay,
              animationDuration: duration,
            }}
          >
            {/* Dark metallic socket cap touching the wire valley cleanly */}
            <span className="block w-[5px] h-[3.5px] bg-[#334155] rounded-t-[1px] shrink-0" />
            {/* Teardrop glass bulb hanging strictly below the socket */}
            <span
              className="relative block w-[7px] h-[10px] -mt-[0.5px] shrink-0"
              style={{
                backgroundColor: c.fill,
                borderRadius: '48% 48% 46% 46% / 36% 36% 64% 64%',
                boxShadow: `0 0 7px ${c.glow}, 0 0 15px ${c.glow}`,
              }}
            >
              <span className="absolute top-[2px] left-[1.5px] w-[2px] h-[3.5px] rounded-full bg-white/85" />
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Static (non-scrolling) holiday fairy lights draped right below the top navbar.
 * Renders cleanly at scrollY = 0 and scrolls out of view naturally as the user reads.
 */
export default function HolidayLights({ className = '' }) {
  const { holidayEnabled, features } = useHoliday();
  if (!holidayEnabled || features?.fairyLights === false) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative w-full h-[46px] overflow-visible ${className}`}
    >
      <div className="md:hidden">
        <LightStrand count={9} />
      </div>
      <div className="hidden md:block">
        <LightStrand count={18} />
      </div>
    </div>
  );
}
