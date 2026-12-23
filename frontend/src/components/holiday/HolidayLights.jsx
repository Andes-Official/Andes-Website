import React, { useMemo } from 'react';
import { useHoliday } from '../../context/HolidayContext';

const BULB_COLORS = [
  { fill: '#FCD34D', glow: 'rgba(252, 211, 77, 0.72)' }, // champagne gold
  { fill: '#EF4444', glow: 'rgba(239, 68, 68, 0.65)' },  // ruby crimson
  { fill: '#10B981', glow: 'rgba(16, 185, 129, 0.64)' }, // evergreen emerald
  { fill: '#38BDF8', glow: 'rgba(56, 189, 248, 0.7)' },  // glacier blue
  { fill: '#FEF3C7', glow: 'rgba(254, 243, 199, 0.76)' }, // warm ivory
];

function buildStrand(width, bulbCount, sagDepth) {
  const step = width / (bulbCount / 2);
  let d = `M 0,2`;
  const arcs = Math.ceil(bulbCount / 2);
  for (let i = 0; i < arcs; i++) {
    const x0 = i * step;
    const x1 = x0 + step;
    const xm = x0 + step / 2;
    d += ` Q ${xm.toFixed(1)},${sagDepth.toFixed(1)} ${x1.toFixed(1)},2`;
  }

  const bulbs = [];
  for (let i = 0; i < bulbCount; i++) {
    const tGlobal = (i + 0.5) / bulbCount;
    const x = tGlobal * width;
    const localArcPos = (x % step) / step; // 0..1 within one quadratic arc
    // Quadratic bezier y at t: (1-t)^2*2 + 2*(1-t)*t*sag + t^2*2
    const u = 1 - localArcPos;
    const y = u * u * 2 + 2 * u * localArcPos * sagDepth + localArcPos * localArcPos * 2;
    const color = BULB_COLORS[i % BULB_COLORS.length];
    const delay = `${((i * 0.37) % 2.4).toFixed(2)}s`;
    const duration = `${(2.6 + ((i * 0.53) % 1.8)).toFixed(2)}s`;
    bulbs.push({ x, y, color, delay, duration });
  }
  return { d, bulbs };
}

export default function HolidayLights({
  isHeroOverlay = false,
  compact = false,
  className = '',
}) {
  const { holidayEnabled } = useHoliday();

  const strand = useMemo(() => {
    return compact
      ? buildStrand(320, 10, 18)
      : buildStrand(1440, 22, 22);
  }, [compact]);

  if (!holidayEnabled) return null;

  const viewWidth = compact ? 320 : 1440;
  const viewHeight = compact ? 24 : 30;
  const wireStroke = isHeroOverlay ? '#1E3A5F' : '#14342B';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
      style={{
        height: compact ? '16px' : '22px',
        filter: !isHeroOverlay
          ? 'drop-shadow(0 1px 2px rgba(8, 27, 51, 0.22))'
          : 'drop-shadow(0 2px 6px rgba(6, 20, 38, 0.4))',
      }}
    >
      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        preserveAspectRatio={compact ? 'none' : 'xMidYMin slice'}
        className="w-full h-full block"
      >
        {/* Scalloped evergreen / navy wire */}
        <path
          d={strand.d}
          fill="none"
          stroke={wireStroke}
          strokeWidth={compact ? '1.3' : '1.6'}
          strokeLinecap="round"
        />
        {strand.bulbs.map((b, idx) => (
          <g
            key={idx}
            className="holiday-bulb"
            style={{
              animationDelay: b.delay,
              animationDuration: b.duration,
              transformOrigin: `${b.x.toFixed(1)}px ${(b.y + 5).toFixed(1)}px`,
            }}
          >
            {/* Soft bulb halo */}
            <circle
              cx={b.x}
              cy={b.y + (compact ? 6.5 : 8.5)}
              r={compact ? 5.6 : 8.2}
              fill={b.color.glow}
              opacity={isHeroOverlay ? 0.55 : 0.4}
            />
            {/* Metallic socket cap */}
            <rect
              x={b.x - (compact ? 1.8 : 2.3)}
              y={b.y - 0.2}
              width={compact ? 3.6 : 4.6}
              height={compact ? 2.8 : 3.4}
              rx="0.8"
              fill="#334155"
            />
            {/* Miniature glass bulb */}
            <ellipse
              cx={b.x}
              cy={b.y + (compact ? 5.8 : 7.6)}
              rx={compact ? 2.6 : 3.4}
              ry={compact ? 3.8 : 5.0}
              fill={b.color.fill}
            />
            {/* Crisp specular highlight */}
            <ellipse
              cx={b.x - (compact ? 0.8 : 1.0)}
              cy={b.y + (compact ? 4.8 : 6.2)}
              rx={compact ? 0.7 : 0.9}
              ry={compact ? 1.4 : 1.8}
              fill="#FFFFFF"
              fillOpacity="0.85"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
