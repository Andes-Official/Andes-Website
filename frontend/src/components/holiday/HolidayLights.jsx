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

const NEW_YEAR_PALETTES = {
  champagne_gold: [
    { fill: '#FFFDF2', glow: 'rgba(255, 253, 242, 0.82)' }, // warm ivory
    { fill: '#FDE68A', glow: 'rgba(253, 230, 138, 0.78)' }, // champagne gold
    { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.72)' },  // brushed amber
    { fill: '#F1F5F9', glow: 'rgba(241, 245, 249, 0.72)' }, // starlight silver
    { fill: '#FDE2C4', glow: 'rgba(253, 226, 196, 0.72)' }, // soft rose-champagne
  ],
  sapphire_silver: [
    { fill: '#FFFFFF', glow: 'rgba(255, 255, 255, 0.84)' }, // diamond white
    { fill: '#BAE6FD', glow: 'rgba(186, 230, 253, 0.78)' }, // glacier blue
    { fill: '#E2E8F0', glow: 'rgba(226, 232, 240, 0.76)' }, // platinum silver
    { fill: '#60A5FA', glow: 'rgba(96, 165, 250, 0.74)' },  // sapphire
    { fill: '#7DD3FC', glow: 'rgba(125, 211, 252, 0.72)' }, // sky tint
  ],
  firework_carnival: [
    { fill: '#FDE047', glow: 'rgba(253, 224, 71, 0.8)' },   // gold
    { fill: '#F472B6', glow: 'rgba(244, 114, 182, 0.76)' }, // rose-magenta
    { fill: '#67E8F9', glow: 'rgba(103, 232, 249, 0.76)' }, // electric cyan
    { fill: '#34D399', glow: 'rgba(52, 211, 153, 0.72)' },  // emerald
    { fill: '#FFFBEB', glow: 'rgba(255, 251, 235, 0.8)' },  // warm ivory
  ],
};

function LightStrand({ count, gala = false, nyStyle = 'champagne_gold' }) {
  const palette = gala
    ? NEW_YEAR_PALETTES[nyStyle] || NEW_YEAR_PALETTES.champagne_gold
    : BULB_PALETTE;
  const wireStroke = gala
    ? nyStyle === 'sapphire_silver'
      ? '#475569'
      : nyStyle === 'firework_carnival'
      ? '#831843'
      : '#92732C'
    : '#2B435E';
  const socketCls = gala
    ? nyStyle === 'sapphire_silver'
      ? 'bg-[#64748B]'
      : nyStyle === 'firework_carnival'
      ? 'bg-[#BE185D]'
      : 'bg-[#A17C2F]'
    : 'bg-[#334155]';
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
          stroke={wireStroke}
          strokeWidth={gala ? '1.15' : '1.25'}
          strokeOpacity={gala ? '0.55' : '0.65'}
          strokeLinecap="round"
        />
      </svg>

      {Array.from({ length: count }).map((_, i) => {
        const c = palette[i % palette.length];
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
            {/* Metallic socket cap touching the wire valley cleanly */}
            <span
              className={`block w-[5px] h-[3.5px] rounded-t-[1px] shrink-0 ${socketCls}`}
            />
            {/* Teardrop glass bulb or gala champagne globe */}
            <span
              className={`relative block -mt-[0.5px] shrink-0 ${
                gala ? 'w-[7.5px] h-[9.5px]' : 'w-[7px] h-[10px]'
              }`}
              style={{
                backgroundColor: c.fill,
                borderRadius: gala ? '50%' : '48% 48% 46% 46% / 36% 36% 64% 64%',
                boxShadow: `0 0 8px ${c.glow}, 0 0 16px ${c.glow}`,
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
 * Static (non-scrolling) holiday fairy lights or New Year champagne gala string lights
 * draped right below the top navbar.
 */
export default function HolidayLights({ className = '' }) {
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const showWinter = isWinter && features?.fairyLights !== false;
  const showNewYear = isNewYear && newYearFeatures?.galaLights !== false;
  const nyStyle = newYearFeatures?.style || 'champagne_gold';
  if (!showWinter && !showNewYear) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative w-full h-[46px] overflow-visible ${className}`}
    >
      <div className="md:hidden">
        <LightStrand count={9} gala={showNewYear} nyStyle={nyStyle} />
      </div>
      <div className="hidden md:block">
        <LightStrand count={18} gala={showNewYear} nyStyle={nyStyle} />
      </div>
    </div>
  );
}
