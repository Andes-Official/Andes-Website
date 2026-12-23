import React, { useId } from 'react';
import { useHoliday } from '../../context/HolidayContext';

function IcicleCluster({ className = '', flip = false }) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 26"
      aria-hidden="true"
      className={`pointer-events-none select-none holiday-icicle-glint ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <defs>
        <linearGradient id={`ice-${safeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#CBEAFE" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <path
        d="M2,0 L9,0 L5.8,17 C5.5,18.2 4.6,18.2 4.3,17 Z"
        fill={`url(#ice-${safeId})`}
      />
      <path
        d="M14,0 L23,0 L19.1,24 C18.8,25.6 17.6,25.6 17.3,24 Z"
        fill={`url(#ice-${safeId})`}
      />
      <path
        d="M28,0 L34,0 L31.3,13 C31.1,14 30.5,14 30.3,13 Z"
        fill={`url(#ice-${safeId})`}
      />
      <path
        d="M41,0 L48,0 L44.9,19 C44.6,20.2 43.8,20.2 43.5,19 Z"
        fill={`url(#ice-${safeId})`}
      />
      <path
        d="M16.5,2 L18.2,2 L17.6,15 Z"
        fill="#FFFFFF"
        fillOpacity="0.7"
      />
    </svg>
  );
}

function FrostCornerFiligree({ flip = false, subtle = false }) {
  return (
    <svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className={`pointer-events-none select-none w-36 h-36 sm:w-52 sm:h-52 lg:w-64 lg:h-64 ${
        subtle ? 'opacity-45' : 'opacity-70'
      }`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <g fill="none" stroke="#E0F2FE" strokeLinecap="round" strokeLinejoin="round">
        {/* Diagonal main frost spine */}
        <path d="M0,0 L146,146" strokeOpacity="0.45" strokeWidth="1.2" />
        <path d="M0,0 L190,62" strokeOpacity="0.3" strokeWidth="1" />
        <path d="M0,0 L62,190" strokeOpacity="0.3" strokeWidth="1" />
        {/* Delicate ice fern branches */}
        <path d="M36,36 L74,26 M36,36 L26,74" strokeOpacity="0.55" strokeWidth="1.15" />
        <path d="M68,68 L112,56 M68,68 L56,112" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M102,102 L138,94 M102,102 L94,138" strokeOpacity="0.32" strokeWidth="0.9" />
        <path d="M96,31 L118,12 M96,31 L108,52" strokeOpacity="0.38" strokeWidth="0.9" />
        <path d="M31,96 L12,118 M31,96 L52,108" strokeOpacity="0.38" strokeWidth="0.9" />
        <path d="M148,48 L168,36 M148,48 L160,68" strokeOpacity="0.28" strokeWidth="0.8" />
        <path d="M48,148 L36,168 M48,148 L68,160" strokeOpacity="0.28" strokeWidth="0.8" />
      </g>
      {/* Tiny corner snow crystals */}
      <g fill="#FFFFFF" fillOpacity="0.85">
        <circle cx="36" cy="36" r="2.2" />
        <circle cx="68" cy="68" r="1.8" />
        <circle cx="96" cy="31" r="1.4" />
        <circle cx="31" cy="96" r="1.4" />
        <circle cx="148" cy="48" r="1.2" />
        <circle cx="48" cy="148" r="1.2" />
        <circle cx="102" cy="102" r="1.5" />
      </g>
      {/* Frosted rim corner glow */}
      <circle cx="18" cy="18" r="64" fill="rgba(186,230,253,0.12)" />
    </svg>
  );
}

function PineTreeSilhouette({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x="-2.2" y="18" width="4.4" height="10" fill="#1E293B" />
      <path d="M0,-28 L-15,0 L15,0 Z" fill="#163E35" />
      <path d="M0,-14 L-19,12 L19,12 Z" fill="#11332C" />
      <path d="M0,0 L-22,22 L22,22 Z" fill="#0D2823" />
      {/* Crisp snow dusting along pine tiers */}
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
  inset = false,
  subtle = false,
  className = '',
}) {
  const { holidayEnabled } = useHoliday();
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');

  if (!holidayEnabled) return null;

  if (variant === 'hero-frost') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden z-[5] ${className}`}
      >
        {/* Subtle arctic aurora glow at upper corners leaving center 100% legible */}
        <div
          className="absolute inset-0"
          style={{
            background: subtle
              ? 'radial-gradient(ellipse 46% 36% at 0% 0%, rgba(124,196,255,0.10), transparent 72%), radial-gradient(ellipse 42% 32% at 100% 0%, rgba(186,230,253,0.08), transparent 70%)'
              : 'radial-gradient(ellipse 52% 40% at 0% 0%, rgba(124,196,255,0.16), transparent 72%), radial-gradient(ellipse 46% 36% at 100% 0%, rgba(186,230,253,0.13), transparent 70%), radial-gradient(ellipse 70% 24% at 50% 100%, rgba(186,230,253,0.09), transparent 72%)',
          }}
        />
        <div className="absolute top-0 left-0">
          <FrostCornerFiligree subtle={subtle} />
        </div>
        <div className="absolute top-0 right-0">
          <FrostCornerFiligree flip subtle={subtle} />
        </div>
      </div>
    );
  }

  if (variant === 'footer-drift') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none relative w-full overflow-hidden -mt-px bg-[#081A31] ${className}`}
        style={{ height: '72px' }}
      >
        <svg
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id={`sky-${safeId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor="#E6F3FF" />
              <stop offset="100%" stopColor="#081A31" />
            </linearGradient>
            <linearGradient id={`back-${safeId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2F2FF" />
              <stop offset="100%" stopColor="#B9DDF8" />
            </linearGradient>
            <linearGradient id={`front-${safeId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#EFF7FF" />
              <stop offset="100%" stopColor="#081A31" />
            </linearGradient>
          </defs>

          {/* Soft frosty top transition band + night-sky dip */}
          <rect x="0" y="0" width="1440" height="96" fill="#081A31" />
          <path
            d="M0,0 L1440,0 L1440,36 C1260,16 1110,48 930,30 C760,12 580,42 390,26 C220,11 90,34 0,24 Z"
            fill="#FFFFFF"
          />

          {/* Subtle winter stars peeking in dark navy strip */}
          <g fill="#FEF9C3">
            <circle className="holiday-star" style={{ animationDelay: '0s' }} cx="165" cy="40" r="1.4" />
            <circle className="holiday-star" style={{ animationDelay: '0.8s' }} cx="310" cy="44" r="1.1" />
            <circle className="holiday-star" style={{ animationDelay: '1.5s' }} cx="540" cy="36" r="1.5" />
            <circle className="holiday-star" style={{ animationDelay: '0.4s' }} cx="745" cy="42" r="1.2" />
            <circle className="holiday-star" style={{ animationDelay: '1.9s' }} cx="980" cy="40" r="1.4" />
            <circle className="holiday-star" style={{ animationDelay: '1.1s' }} cx="1215" cy="35" r="1.5" />
            <circle className="holiday-star" style={{ animationDelay: '0.3s' }} cx="1340" cy="43" r="1.1" />
          </g>

          {/* Back glacier ridge */}
          <path
            d="M0,62 C190,38 350,58 560,46 C780,34 940,62 1170,44 C1290,35 1380,48 1440,42 L1440,96 L0,96 Z"
            fill={`url(#back-${safeId})`}
          />

          {/* Front sculpted Alpine snowbank */}
          <path
            d="M0,74 C150,52 330,72 520,60 C720,47 910,74 1120,58 C1260,47 1370,64 1440,58 L1440,96 L0,96 Z"
            fill={`url(#front-${safeId})`}
          />
        </svg>

        {/* Snow-dusted evergreen pine shoulders (fixed aspect ratio so trees never stretch) */}
        <svg
          viewBox="0 0 120 72"
          aria-hidden="true"
          className="hidden sm:block absolute bottom-1 left-4 lg:left-12 w-24 h-14 pointer-events-none"
        >
          <PineTreeSilhouette x={28} y={42} scale={0.78} />
          <PineTreeSilhouette x={60} y={36} scale={0.96} />
          <PineTreeSilhouette x={92} y={46} scale={0.68} />
        </svg>
        <svg
          viewBox="0 0 120 72"
          aria-hidden="true"
          className="hidden sm:block absolute bottom-1 right-4 lg:right-12 w-24 h-14 pointer-events-none"
        >
          <PineTreeSilhouette x={26} y={46} scale={0.68} />
          <PineTreeSilhouette x={60} y={36} scale={0.96} />
          <PineTreeSilhouette x={94} y={42} scale={0.78} />
        </svg>
      </div>
    );
  }

  const isPill = variant === 'pill';
  const isMini = variant === 'mini';

  const posClass = isPill
    ? inset
      ? 'top-0 left-3 right-3 h-[14px]'
      : '-top-[10px] left-4 right-4 h-[18px]'
    : isMini
    ? inset
      ? 'top-0 left-0 right-0 h-[9px]'
      : '-top-[6px] left-2 right-2 h-[11px]'
    : inset
    ? 'top-0 left-0 right-0 h-[13px]'
    : '-top-[9px] left-2.5 right-2.5 h-[16px]';

  const viewBox = isPill ? '0 0 360 22' : isMini ? '0 0 180 14' : '0 0 300 20';

  const mainPath = isPill
    ? 'M6,18 C14,6 34,2 56,5 C74,7 84,12 104,7 C124,2 146,1 172,5 C196,8 214,3 238,3 C262,3 278,8 298,6 C318,4 342,6 354,18 C346,21 334,15 318,17 C298,19 282,14 260,18 C236,22 214,15 190,18 C164,21 142,14 118,18 C92,22 72,15 50,18 C30,21 16,21 6,18 Z'
    : isMini
    ? 'M2,12 C12,3 28,2 46,4 C62,6 76,2 94,3 C112,4 128,1 146,4 C162,6 172,7 178,12 C166,14 152,10 134,12 C114,14 96,10 76,12 C56,14 38,10 20,12 C11,13 5,13 2,12 Z'
    : 'M2,17 C12,5 30,2 50,4 C68,6 82,10 100,5 C120,1 142,2 162,6 C180,9 198,2 220,3 C242,4 260,1 278,6 C288,9 294,12 298,17 C286,20 272,13 254,17 C232,21 210,14 188,17 C164,20 144,13 120,17 C96,21 76,14 54,17 C32,20 16,19 2,17 Z';

  const highlightPath = isPill
    ? 'M22,12 C34,5 54,4 74,7 C94,10 112,4 136,4 C160,4 184,8 208,6 C234,3 262,4 286,7 C308,9 326,8 340,12 C320,10 296,12 272,10 C244,8 214,11 184,10 C150,8 118,11 86,10 C58,9 38,11 22,12 Z'
    : isMini
    ? 'M14,8 C28,3 48,3 68,5 C88,7 110,3 132,4 C148,5 160,6 168,8 C146,7 122,8 96,7 C68,6 40,8 14,8 Z'
    : 'M14,11 C30,4 52,4 72,7 C96,10 120,3 148,5 C174,7 196,4 224,5 C248,6 270,5 286,11 C264,9 240,11 214,9 C184,8 154,11 124,10 C92,8 58,11 14,11 Z';

  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute ${inset ? 'z-[25]' : 'z-[22]'} ${posClass} ${className}`}
        style={{
          transform: 'scaleY(var(--snow-pile-scale, 0.92))',
          transformOrigin: inset ? 'top center' : 'bottom center',
          transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
          filter: 'drop-shadow(0 3px 4px rgba(14, 116, 198, 0.22))',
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
              <stop offset="62%" stopColor="#EAF6FF" />
              <stop offset="100%" stopColor="#C3E3FA" />
            </linearGradient>
          </defs>
          <path d={mainPath} fill={`url(#snow-${safeId})`} />
          <path d={highlightPath} fill="#FFFFFF" fillOpacity="0.92" />
        </svg>
      </span>

      {icicles && (
        <>
          <IcicleCluster
            className={`absolute z-[21] w-11 sm:w-13 ${
              inset ? 'top-[10px] left-4' : '-bottom-[11px] left-5 sm:left-7'
            }`}
          />
          <IcicleCluster
            flip
            className={`absolute z-[21] w-11 sm:w-13 ${
              inset ? 'top-[10px] right-4' : '-bottom-[11px] right-5 sm:right-7'
            }`}
          />
        </>
      )}
    </>
  );
}
