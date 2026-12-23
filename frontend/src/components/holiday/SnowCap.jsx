import React, { useId } from 'react';
import { useHoliday } from '../../context/HolidayContext';

function IcicleCluster({ className = '', flip = false }) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 48 16"
      aria-hidden="true"
      className={`pointer-events-none select-none holiday-icicle-glint w-8 h-[10px] ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <defs>
        <linearGradient id={`ice-${safeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="52%" stopColor="#CBEAFE" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path d="M2,0 L8,0 L5.4,11 C5.2,11.8 4.6,11.8 4.4,11 Z" fill={`url(#ice-${safeId})`} />
      <path d="M12,0 L19,0 L16,15 C15.7,16 14.9,16 14.6,15 Z" fill={`url(#ice-${safeId})`} />
      <path d="M23,0 L28,0 L25.8,8.5 C25.6,9.2 25.1,9.2 24.9,8.5 Z" fill={`url(#ice-${safeId})`} />
      <path d="M32,0 L38,0 L35.4,12 C35.2,12.8 34.5,12.8 34.3,12 Z" fill={`url(#ice-${safeId})`} />
    </svg>
  );
}

function PineTreeSilhouette({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x="-2.2" y="16" width="4.4" height="10" fill="#1E293B" />
      <path d="M0,-28 L-15,0 L15,0 Z" fill="#163E35" />
      <path d="M0,-14 L-19,12 L19,12 Z" fill="#11332C" />
      <path d="M0,0 L-22,22 L22,22 Z" fill="#0D2823" />
      <path
        d="M0,-28 L-9,-11 C-5,-8 -1,-12 2,-9 C5,-12 8,-9 9,-11 Z"
        fill="#FFFFFF"
      />
      <path
        d="M-12,-4 C-7,-1 -3,-5 1,-1 C6,-4 10,-1 13,-4 L10,-1 C6,2 2,-1 -2,1 C-7,2 -10,-1 -12,-4 Z"
        fill="#EAF6FF"
        fillOpacity="0.96"
      />
      <path
        d="M-16,9 C-10,12 -5,8 0,12 C6,8 11,12 16,9 L14,13 C8,15 3,12 -2,15 C-8,15 -13,13 -16,9 Z"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
    </g>
  );
}

export default function SnowCap({
  variant = 'ledge',
  icicles = false,
  className = '',
}) {
  const { holidayEnabled } = useHoliday();
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');

  if (!holidayEnabled) return null;

  if (variant === 'footer-drift') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none relative w-full overflow-hidden bg-transparent ${className}`}
        style={{ height: '76px' }}
      >
        {/* Snow-dusted evergreen pine shoulders perched behind the front bank */}
        <svg
          viewBox="0 0 120 72"
          aria-hidden="true"
          className="hidden sm:block absolute bottom-[10px] left-6 lg:left-14 w-24 h-14 z-[1] pointer-events-none"
        >
          <PineTreeSilhouette x={28} y={36} scale={0.78} />
          <PineTreeSilhouette x={60} y={30} scale={0.96} />
          <PineTreeSilhouette x={92} y={40} scale={0.68} />
        </svg>
        <svg
          viewBox="0 0 120 72"
          aria-hidden="true"
          className="hidden sm:block absolute bottom-[10px] right-6 lg:right-14 w-24 h-14 z-[1] pointer-events-none"
        >
          <PineTreeSilhouette x={26} y={40} scale={0.68} />
          <PineTreeSilhouette x={60} y={30} scale={0.96} />
          <PineTreeSilhouette x={94} y={36} scale={0.78} />
        </svg>

        <svg
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          className="relative z-[2] w-full h-full block"
        >
          <defs>
            <linearGradient id={`front-${safeId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#F2F8FF" />
              <stop offset="100%" stopColor="#DCEEFD" />
            </linearGradient>
          </defs>

          {/* Back pale-glacier Alpine ridge over transparent upper sky */}
          <path
            d="M0,48 C180,22 360,46 560,30 C760,14 960,44 1170,26 C1290,16 1380,32 1440,28 L1440,88 L0,88 Z"
            fill="#D8EEFD"
            fillOpacity="0.92"
          />

          {/* Sculpted foreground snowbank */}
          <path
            d="M0,58 C170,34 340,56 540,42 C740,28 920,56 1130,40 C1270,30 1375,46 1440,42 L1440,88 L0,88 Z"
            fill={`url(#front-${safeId})`}
          />

          {/* Solid footer color contour curving cleanly up into the snowbank */}
          <path
            d="M0,74 C210,56 420,76 660,64 C890,52 1140,76 1440,60 L1440,88 L0,88 Z"
            fill="#081A31"
          />
        </svg>
      </div>
    );
  }

  const isPill = variant === 'pill';
  const isMini = variant === 'mini';

  const posClass = isPill
    ? 'bottom-[calc(100%-2px)] left-5 right-5 sm:left-9 sm:right-9 h-[11px]'
    : isMini
    ? 'bottom-[calc(100%-2px)] left-3.5 right-3.5 h-[9px]'
    : 'bottom-[calc(100%-3px)] left-4 right-4 sm:left-5 sm:right-5 h-[12px]';

  const viewBox = isPill ? '0 0 360 16' : isMini ? '0 0 180 12' : '0 0 300 16';

  const mainPath = isPill
    ? 'M4,14 C16,4 42,2 68,5 C90,7 104,2 132,3 C158,4 182,1 212,4 C242,7 268,2 296,4 C322,6 344,7 356,14 C338,16 312,13 282,15 C248,16 212,13 176,15 C140,16 102,13 68,15 C40,16 18,16 4,14 Z'
    : isMini
    ? 'M2,11 C14,2 34,1 54,4 C74,6 92,1 114,3 C136,5 156,2 178,11 C160,12 138,10 112,11 C84,12 56,10 30,11 C16,12 7,12 2,11 Z'
    : 'M2,14 C14,4 36,1 60,4 C82,6 102,2 128,3 C154,4 180,1 206,5 C232,8 258,2 280,5 C290,7 296,10 298,14 C280,16 254,13 224,15 C190,16 152,13 118,15 C84,16 50,13 22,15 C11,16 5,15 2,14 Z';

  const highlightPath = isPill
    ? 'M22,9 C42,4 66,4 92,6 C118,8 144,3 176,4 C208,5 236,7 264,5 C292,3 318,5 338,9 C308,8 276,9 242,8 C206,7 168,9 130,8 C92,7 56,9 22,9 Z'
    : isMini
    ? 'M16,7 C36,3 58,3 82,5 C106,6 130,3 158,7 C134,6 106,7 78,6 C52,5 32,7 16,7 Z'
    : 'M18,9 C38,3 64,4 88,6 C116,8 144,3 176,4 C206,6 234,8 260,5 C272,4 282,6 288,9 C258,8 224,9 188,8 C150,7 110,9 72,8 C46,7 28,9 18,9 Z';

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-[22] ${posClass} ${className}`}
      style={{
        transform: 'scaleY(var(--snow-pile-scale, 0.92))',
        transformOrigin: 'bottom center',
        transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
        filter: 'drop-shadow(0 2px 3px rgba(14, 116, 198, 0.18))',
      }}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        className="w-full h-full block overflow-visible"
      >
        <defs>
          <linearGradient id={`snow-${safeId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#EAF6FF" />
            <stop offset="100%" stopColor="#C8E6FB" />
          </linearGradient>
        </defs>
        <path d={mainPath} fill={`url(#snow-${safeId})`} />
        <path d={highlightPath} fill="#FFFFFF" fillOpacity="0.92" />
      </svg>

      {icicles && (
        <>
          <IcicleCluster className="absolute top-[calc(100%-3px)] left-3" />
          <IcicleCluster flip className="absolute top-[calc(100%-3px)] right-3" />
        </>
      )}
    </span>
  );
}
