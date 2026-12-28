import React, { useEffect, useId, useRef, useState } from 'react';
import { emitSnowPuff, useHoliday } from '../../context/HolidayContext';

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

function SleighAndReindeer() {
  return (
    <svg
      viewBox="0 0 260 88"
      aria-hidden="true"
      className="pointer-events-none select-none w-44 sm:w-60 h-[62px] sm:h-[82px]"
    >
      {/* Subtle pale glacier-blue snow contact shadows grounding reindeer & sleigh */}
      <ellipse cx="58" cy="79" rx="22" ry="3.2" fill="#B6DCF8" fillOpacity="0.6" />
      <ellipse cx="114" cy="79" rx="20" ry="3" fill="#B6DCF8" fillOpacity="0.6" />
      <ellipse cx="202" cy="73" rx="46" ry="3.5" fill="#B6DCF8" fillOpacity="0.6" />

      {/* Thin golden reins linking both reindeer cleanly to sleigh front rail */}
      <path
        d="M58,42 C82,48 98,52 122,47 C138,44 152,50 166,52"
        fill="none"
        stroke="#FACC15"
        strokeWidth="1.25"
        strokeOpacity="0.85"
      />
      <path
        d="M116,44 C132,52 148,54 166,54"
        fill="none"
        stroke="#EAB308"
        strokeWidth="1.15"
        strokeOpacity="0.8"
      />

      {/* Lead Reindeer (facing left) */}
      <g transform="translate(18, 22)">
        {/* Back & front legs anchored toward snowbank */}
        <path
          d="M28,34 L25,52 L22,56 M34,34 L36,51 L34,56 M48,34 L50,52 L48,56 M54,34 L58,50 L56,56"
          fill="none"
          stroke="#78350F"
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dark hoof tips */}
        <g fill="#2C1206">
          <ellipse cx="21.5" cy="56.2" rx="2.1" ry="1.2" />
          <ellipse cx="33.5" cy="56.2" rx="2.1" ry="1.2" />
          <ellipse cx="47.5" cy="56.2" rx="2.1" ry="1.2" />
          <ellipse cx="55.5" cy="56.2" rx="2.1" ry="1.2" />
        </g>
        {/* Body */}
        <ellipse cx="42" cy="30" rx="18" ry="9" fill="#92400E" />
        {/* Cream tail */}
        <ellipse cx="59" cy="26" rx="4" ry="2.8" fill="#FEF3C7" transform="rotate(-20 59 26)" />
        {/* Neck & cream chest */}
        <path d="M29,29 L21,13 L31,14 L36,28 Z" fill="#92400E" />
        <path d="M25,24 C23,28 24,33 29,34 C31,30 30,26 27,23 Z" fill="#FEF3C7" fillOpacity="0.88" />
        {/* Head */}
        <ellipse cx="19" cy="14" rx="8.5" ry="5.5" fill="#92400E" transform="rotate(-14 19 14)" />
        {/* Ear */}
        <ellipse cx="26" cy="9" rx="4.2" ry="2.2" fill="#78350F" transform="rotate(25 26 9)" />
        {/* Antlers */}
        <path
          d="M23,9 L21,1 M21,5 L16,3 M22,3 L25,-1 M25,9 L29,2 M28,5 L32,4"
          fill="none"
          stroke="#451A03"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Eye */}
        <circle cx="17" cy="13" r="1" fill="#1E1B18" />
        {/* Glowing ruby nose with soft slow twinkle */}
        <circle cx="10.5" cy="15.5" r="5.2" fill="#EF4444" fillOpacity="0.38" className="holiday-rudolph-glow" />
        <circle cx="10.5" cy="15.5" r="2.4" fill="#EF4444" />
        <circle cx="10.1" cy="14.9" r="0.8" fill="#FCA5A5" />
        {/* Gold collar + bell */}
        <path d="M25,20 L33,22" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24.5" cy="22.8" r="2.2" fill="#FDE047" />
        <circle cx="24.5" cy="22.8" r="2.2" fill="none" stroke="#B45309" strokeWidth="0.6" />
        {/* Back harness band */}
        <path d="M40,21 L40,38" fill="none" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M36,24 L44,24" fill="none" stroke="#FACC15" strokeWidth="1.1" />
      </g>

      {/* Second Reindeer (facing left, slightly behind) */}
      <g transform="translate(76, 25)">
        <path
          d="M26,32 L23,49 L20,53 M32,32 L34,48 L32,53 M46,32 L48,49 L46,53 M52,32 L56,47 L54,53"
          fill="none"
          stroke="#5C280B"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dark hoof tips */}
        <g fill="#2C1206">
          <ellipse cx="19.5" cy="53.2" rx="2" ry="1.15" />
          <ellipse cx="31.5" cy="53.2" rx="2" ry="1.15" />
          <ellipse cx="45.5" cy="53.2" rx="2" ry="1.15" />
          <ellipse cx="53.5" cy="53.2" rx="2" ry="1.15" />
        </g>
        <ellipse cx="40" cy="28" rx="17" ry="8.5" fill="#78350F" />
        <ellipse cx="56" cy="24" rx="3.8" ry="2.6" fill="#FEF3C7" transform="rotate(-18 56 24)" />
        <path d="M28,27 L20,12 L30,13 L35,26 Z" fill="#78350F" />
        <path d="M24,22 C22,26 23,31 28,32 C30,28 29,24 26,21 Z" fill="#FEF3C7" fillOpacity="0.82" />
        <ellipse cx="18" cy="13" rx="8" ry="5.2" fill="#78350F" transform="rotate(-12 18 13)" />
        <ellipse cx="25" cy="8.5" rx="4" ry="2.1" fill="#5C280B" transform="rotate(24 25 8.5)" />
        <path
          d="M22,8.5 L20,1 M20,4.5 L15.5,3 M24.5,8.5 L28,2 M27,5 L31,3.5"
          fill="none"
          stroke="#451A03"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="16" cy="12" r="1" fill="#1E1B18" />
        <circle cx="10.2" cy="14.2" r="1.8" fill="#451A03" />
        <path d="M24,19 L31,21" fill="none" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M39,20 L39,36" fill="none" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Empty Crimson Sleigh (facing left) */}
      <g transform="translate(154, 18)">
        {/* Golden curved runners resting on snowbank */}
        <path
          d="M2,54 C-4,52 -5,44 2,42 C7,41 8,48 4,50"
          fill="none"
          stroke="#EAB308"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M2,54 L86,54 C94,54 96,46 92,43"
          fill="none"
          stroke="#EAB308"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Runner struts */}
        <path
          d="M24,42 L20,54 M66,42 L68,54"
          fill="none"
          stroke="#CA8A04"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Dark shaded recessed empty interior backrest / seat well */}
        <path
          d="M22,30 L70,30 L80,10 C84,12 86,20 82,36 L22,36 Z"
          fill="#7F1D1D"
        />
        <path
          d="M28,34 L68,34 L72,27 L34,27 Z"
          fill="#991B1B"
        />
        {/* Sculpted outer crimson sleigh body */}
        <path
          d="M12,24 C8,28 12,42 26,44 L72,44 C88,44 96,34 94,18 C93,10 88,6 82,8 C76,10 78,24 68,29 C56,35 34,35 24,27 C19,23 15,21 12,24 Z"
          fill="#DC2626"
        />
        {/* Subtle body shading */}
        <path
          d="M18,37 C28,43 58,43 74,41 C84,39 91,31 92,22 C87,32 76,38 62,38 L26,38 Z"
          fill="#B91C1C"
          fillOpacity="0.82"
        />
        {/* Delicate gold top rail trim */}
        <path
          d="M12,24 C17,22 22,25 27,29 C38,35 58,34 70,28 C78,24 77,11 83,8 C88,6 93,10 94,18"
          fill="none"
          stroke="#FDE047"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Decorative gold swirl on sleigh flank */}
        <path
          d="M28,36 C38,32 52,37 64,34"
          fill="none"
          stroke="#FACC15"
          strokeWidth="1.1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        {/* Fresh white snow dusting on top rim of backrest & prow */}
        <path
          d="M78,9 C82,5 89,6 92,10 C89,11 84,9 79,12 Z"
          fill="#FFFFFF"
        />
        <path
          d="M11,23 C14,20 19,20 22,24 C18,24 14,23 11,25 Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
      </g>
    </svg>
  );
}

function PineTreeSilhouette({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="25" rx="16" ry="3.2" fill="#B6DCF8" fillOpacity="0.55" />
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

const NY_FOOTER_STYLES = {
  champagne_gold: {
    lineStart: '#D4AF37',
    lineMid: '#FDE68A',
    linePeak: '#FFF7D6',
    accent: '#FDE68A',
    secondary: '#F59E0B',
    crestBorder: 'border-amber-300/45',
    crestGlow: 'shadow-[0_0_20px_rgba(253,230,138,0.28)]',
    crestGrad: 'from-[#FFF7D6] via-[#FDE68A] to-[#D4AF37]',
    starCls: 'text-amber-300',
    capGrad: 'linear-gradient(90deg, transparent, rgba(229,193,88,0.75), rgba(255,247,214,0.95), rgba(229,193,88,0.75), transparent)',
    capGem: 'bg-[#FFF7D6] shadow-[0_0_6px_rgba(253,230,138,0.9)]',
  },
  sapphire_silver: {
    lineStart: '#3B82F6',
    lineMid: '#93C5FD',
    linePeak: '#F8FAFC',
    accent: '#93C5FD',
    secondary: '#E2E8F0',
    crestBorder: 'border-sky-300/50',
    crestGlow: 'shadow-[0_0_20px_rgba(147,197,253,0.3)]',
    crestGrad: 'from-[#FFFFFF] via-[#BFDBFE] to-[#60A5FA]',
    starCls: 'text-sky-300',
    capGrad: 'linear-gradient(90deg, transparent, rgba(96,165,250,0.75), rgba(248,250,252,0.95), rgba(96,165,250,0.75), transparent)',
    capGem: 'bg-[#F8FAFC] shadow-[0_0_6px_rgba(147,197,253,0.92)]',
  },
  firework_carnival: {
    lineStart: '#F472B6',
    lineMid: '#FDE047',
    linePeak: '#67E8F9',
    accent: '#FDE047',
    secondary: '#F472B6',
    crestBorder: 'border-pink-300/45',
    crestGlow: 'shadow-[0_0_20px_rgba(244,114,182,0.28)]',
    crestGrad: 'from-[#FDE047] via-[#FBCFE8] to-[#67E8F9]',
    starCls: 'text-pink-300',
    capGrad: 'linear-gradient(90deg, transparent, rgba(244,114,182,0.8), rgba(253,224,71,0.95), rgba(103,232,249,0.8), transparent)',
    capGem: 'bg-[#FDE047] shadow-[0_0_6px_rgba(244,114,182,0.92)]',
  },
};

function MidnightFlutesSilhouette({ accent = '#FDE68A', secondary = '#F59E0B' }) {
  return (
    <svg
      viewBox="0 0 110 86"
      aria-hidden="true"
      className="pointer-events-none select-none w-20 sm:w-28 h-[62px] sm:h-[78px]"
    >
      <circle cx="55" cy="24" r="20" fill={accent} fillOpacity="0.16" className="holiday-ny-shimmer" />
      <path
        d="M55,6 L57.5,16.5 L68,19 L57.5,21.5 L55,32 L52.5,21.5 L42,19 L52.5,16.5 Z"
        fill={accent}
        className="holiday-ny-shimmer"
      />
      <g transform="translate(42, 78) rotate(-14)">
        <path d="M-8,-46 L8,-46 L5.5,-20 C5,-16 -5,-16 -5.5,-20 Z" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.5" />
        <path d="M-6.4,-35 L6.4,-35 L5,-20 C4.5,-16.5 -4.5,-16.5 -5,-20 Z" fill={secondary} fillOpacity="0.72" />
        <line x1="0" y1="-17" x2="0" y2="-2" stroke={accent} strokeWidth="2.1" />
        <ellipse cx="0" cy="-1.5" rx="8.5" ry="2.2" fill={accent} />
      </g>
      <g transform="translate(68, 78) rotate(14)">
        <path d="M-8,-46 L8,-46 L5.5,-20 C5,-16 -5,-16 -5.5,-20 Z" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.5" />
        <path d="M-6.4,-35 L6.4,-35 L5,-20 C4.5,-16.5 -4.5,-16.5 -5,-20 Z" fill={accent} fillOpacity="0.78" />
        <line x1="0" y1="-17" x2="0" y2="-2" stroke={accent} strokeWidth="2.1" />
        <ellipse cx="0" cy="-1.5" rx="8.5" ry="2.2" fill={accent} />
      </g>
    </svg>
  );
}

export default function SnowCap({
  variant = 'ledge',
  icicles = false,
  className = '',
}) {
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const [pinesShaking, setPinesShaking] = useState(false);
  const shakeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  if (!isWinter && !isNewYear) return null;

  if (isNewYear) {
    const nyStyle = newYearFeatures?.style || 'champagne_gold';
    const pal = NY_FOOTER_STYLES[nyStyle] || NY_FOOTER_STYLES.champagne_gold;
    if (variant === 'footer-drift') {
      if (newYearFeatures?.footerScene === false) return null;
      const handleCrestTap = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        emitSnowPuff(rect.left + rect.width * 0.5, rect.top + 12, 16);
      };
      const handleFireworksTap = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        emitSnowPuff(rect.left + rect.width * 0.5, rect.top + 18, 16);
        window.dispatchEvent(new CustomEvent('andes:new-year-fireworks'));
      };
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none relative w-full overflow-hidden bg-transparent h-[96px] sm:h-[112px] ${className}`}
        >
          <svg
            viewBox="0 0 1440 96"
            preserveAspectRatio="none"
            className="relative z-[1] w-full h-full block"
          >
            <defs>
              <linearGradient id={`ny-sky-${safeId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#081A31" stopOpacity="0" />
                <stop offset="55%" stopColor="#0F2544" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#081A31" stopOpacity="1" />
              </linearGradient>
              <linearGradient id={`ny-gold-line-${safeId}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={pal.lineStart} stopOpacity="0" />
                <stop offset="25%" stopColor={pal.lineMid} stopOpacity="0.72" />
                <stop offset="50%" stopColor={pal.linePeak} stopOpacity="0.95" />
                <stop offset="75%" stopColor={pal.lineMid} stopOpacity="0.72" />
                <stop offset="100%" stopColor={pal.lineStart} stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="1440" height="96" fill={`url(#ny-sky-${safeId})`} />
            {/* Distant skyline silhouettes */}
            <path
              d="M0,96 L0,64 L48,64 L48,50 L82,50 L82,68 L130,68 L130,42 L176,42 L176,66 L236,66 L236,54 L288,54 L288,68 L350,68 L350,36 L390,36 L390,62 L444,62 L444,50 L504,50 L504,70 L580,70 L580,46 L628,46 L628,62 L690,62 L690,30 L728,30 L728,60 L788,60 L788,48 L848,48 L848,66 L916,66 L916,40 L962,40 L962,64 L1030,64 L1030,52 L1086,52 L1086,68 L1148,68 L1148,44 L1198,44 L1198,64 L1264,64 L1264,54 L1328,54 L1328,68 L1388,68 L1388,50 L1440,50 L1440,96 Z"
              fill="#0D223D"
            />
            {/* Foreground midnight skyline anchoring smoothly into #081A31 */}
            <path
              d="M0,96 L0,76 L72,76 L72,62 L116,62 L116,74 L196,74 L196,56 L248,56 L248,74 L320,74 L320,64 L410,64 L410,78 L520,78 L520,58 L568,58 L568,74 L656,74 L656,64 L760,64 L760,76 L868,76 L868,58 L924,58 L924,74 L1012,74 L1012,62 L1076,62 L1076,78 L1178,78 L1178,60 L1232,60 L1232,76 L1342,76 L1342,64 L1440,64 L1440,96 Z"
              fill="#081A31"
            />
            {/* Tiny warm lit windows */}
            <g fill={pal.accent} fillOpacity="0.6">
              <rect x="142" y="50" width="4" height="5" />
              <rect x="156" y="58" width="4" height="5" />
              <rect x="364" y="44" width="4" height="6" />
              <rect x="374" y="54" width="4" height="5" />
              <rect x="704" y="40" width="5" height="6" />
              <rect x="714" y="50" width="4" height="5" />
              <rect x="932" y="48" width="4" height="5" />
              <rect x="944" y="56" width="4" height="4" />
              <rect x="1162" y="52" width="4" height="5" />
              <rect x="1174" y="52" width="4" height="5" />
            </g>
            {/* Delicate twinkling stars along horizon sky */}
            <g fill={pal.linePeak} className="holiday-ny-shimmer">
              <circle cx="240" cy="18" r="1.5" />
              <circle cx="510" cy="12" r="1.3" />
              <circle cx="820" cy="16" r="1.6" />
              <circle cx="1095" cy="14" r="1.4" />
              <circle cx="1290" cy="20" r="1.3" />
            </g>
            {/* Hairline horizon glow */}
            <rect x="0" y="94" width="1440" height="2" fill={`url(#ny-gold-line-${safeId})`} />
          </svg>

          {/* Left interactive Art Deco 2027 crescent moon & sunburst fan crest */}
          <button
            type="button"
            onClick={handleCrestTap}
            aria-label="Celebrate 2027"
            title="Celebrate 2027"
            className="pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none absolute left-4 sm:left-8 lg:left-16 bottom-[12px] sm:bottom-[14px] z-[3] flex items-center"
          >
            <span className="relative inline-flex items-center justify-center">
              <svg
                viewBox="0 0 120 48"
                aria-hidden="true"
                className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 w-[108px] sm:w-[126px] h-[44px] opacity-85"
              >
                {/* Art Deco radiating firework fan arcs */}
                <g fill="none" stroke={pal.accent} strokeLinecap="round" strokeOpacity="0.65">
                  <line x1="60" y1="42" x2="60" y2="6" strokeWidth="1.2" />
                  <line x1="60" y1="42" x2="40" y2="12" strokeWidth="1" />
                  <line x1="60" y1="42" x2="80" y2="12" strokeWidth="1" />
                  <line x1="60" y1="42" x2="22" y2="22" strokeWidth="0.9" stroke={pal.secondary} />
                  <line x1="60" y1="42" x2="98" y2="22" strokeWidth="0.9" stroke={pal.secondary} />
                </g>
                {/* Crescent moon perched neatly on left */}
                <path d="M18,16 A7,7 0 1,0 26,25 A5.5,5.5 0 1,1 18,16 Z" fill={pal.accent} className="holiday-ny-shimmer" />
                <circle cx="60" cy="6" r="1.8" fill={pal.linePeak} className="holiday-ny-shimmer" />
                <circle cx="40" cy="12" r="1.3" fill={pal.accent} />
                <circle cx="80" cy="12" r="1.3" fill={pal.accent} />
              </svg>
              <span className={`relative inline-flex items-center gap-1.5 rounded-full border ${pal.crestBorder} bg-[#081A31]/90 px-3.5 py-1 ${pal.crestGlow}`}>
                <span className={`${pal.starCls} text-xs holiday-ny-shimmer`}>✦</span>
                <span className={`font-display font-extrabold tracking-[0.14em] text-sm sm:text-base bg-gradient-to-r ${pal.crestGrad} bg-clip-text text-transparent`}>
                  2027
                </span>
                <span className={`${pal.starCls} text-xs holiday-ny-shimmer`}>✦</span>
              </span>
            </span>
          </button>

          {/* Right interactive champagne flutes (sole champagne glasses on the site) */}
          <button
            type="button"
            onClick={handleFireworksTap}
            aria-label="Launch New Year fireworks"
            title="Launch fireworks"
            className="pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none absolute right-2 sm:right-6 lg:right-14 bottom-[10px] sm:bottom-[14px] z-[3]"
          >
            <MidnightFlutesSilhouette accent={pal.accent} secondary={pal.secondary} />
          </button>
        </div>
      );
    }

    if (newYearFeatures?.confettiSparkles === false && newYearFeatures?.festiveAccents === false) {
      return null;
    }
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute top-0 left-5 right-5 z-[22] h-[2px] flex items-center justify-center ${className}`}
        style={{ background: pal.capGrad }}
      >
        <span className={`block w-1.5 h-1.5 rotate-45 ${pal.capGem}`} />
      </span>
    );
  }

  if (variant === 'footer-drift' && features?.footerScene === false) return null;
  if (variant !== 'footer-drift' && features?.snowfall === false) return null;

  const handleShakePines = (e) => {
    setPinesShaking(false);
    window.requestAnimationFrame(() => {
      setPinesShaking(true);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setPinesShaking(false), 420);
    });
    const rect = e.currentTarget.getBoundingClientRect();
    emitSnowPuff(rect.left + rect.width * 0.3, rect.top + 10, 11);
    emitSnowPuff(rect.left + rect.width * 0.65, rect.top + 6, 11);
  };

  const handleSleighTap = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitSnowPuff(rect.left + rect.width * 0.16, rect.top + rect.height * 0.36, 10);
    emitSnowPuff(rect.left + rect.width * 0.82, rect.top + rect.height * 0.25, 10);
    window.dispatchEvent(new CustomEvent('andes:sleigh-flyby'));
  };

  if (variant === 'footer-drift') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none relative w-full overflow-hidden bg-transparent h-[96px] sm:h-[112px] ${className}`}
      >
        {/* Background Alpine snowbank & footer transition */}
        <svg
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          className="relative z-[1] w-full h-full block"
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
            d="M0,44 C180,26 360,44 560,30 C760,18 960,40 1170,28 C1290,22 1380,32 1440,30 L1440,88 L0,88 Z"
            fill="#D8EEFD"
            fillOpacity="0.92"
          />

          {/* Smooth white snow shelf across both left and right edges */}
          <path
            d="M0,52 C170,44 340,56 540,46 C740,38 920,56 1130,46 C1270,42 1375,50 1440,46 L1440,88 L0,88 Z"
            fill={`url(#front-${safeId})`}
          />

          {/* Solid footer color contour kept low so trees, hooves & runners rest on white snow */}
          <path
            d="M0,78 C210,72 420,82 660,76 C890,72 1140,82 1440,75 L1440,88 L0,88 Z"
            fill="#081A31"
          />
        </svg>

        {/* Snow-dusted evergreen pine shoulders in front of the snowbank (left) */}
        <button
          type="button"
          onClick={handleShakePines}
          aria-label="Shake snow off pine trees"
          title="Shake snow"
          className={`pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none absolute bottom-[16px] sm:bottom-[20px] left-2 sm:left-6 lg:left-14 w-20 sm:w-28 h-14 sm:h-16 z-[3] ${
            pinesShaking ? 'holiday-pine-shake' : ''
          }`}
        >
          <svg
            viewBox="0 0 120 72"
            aria-hidden="true"
            className="w-full h-full pointer-events-none"
          >
            <PineTreeSilhouette x={28} y={36} scale={0.78} />
            <PineTreeSilhouette x={60} y={30} scale={0.96} />
            <PineTreeSilhouette x={92} y={40} scale={0.68} />
          </svg>
        </button>

        {/* Empty crimson sleigh with harnessed reindeer in front of the snowbank (right) */}
        <button
          type="button"
          onClick={handleSleighTap}
          aria-label="Send sleigh flying"
          title="Send sleigh across the sky"
          className="pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none absolute right-2 sm:right-6 lg:right-14 bottom-[14px] sm:bottom-[18px] z-[3]"
        >
          <SleighAndReindeer />
        </button>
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
