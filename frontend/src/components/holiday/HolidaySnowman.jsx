import React, { useEffect, useId, useRef, useState } from 'react';
import { emitSnowPuff, useHoliday } from '../../context/HolidayContext';

/**
 * Editorial seasonal accent for Shreya / Contact surfaces.
 * - Winter: waving snowman
 * - New Year: distinct motif per surface (`clock`, `popper`, `orb`, or `flutes`)
 * Clicking or tapping gives it a quick playful hop and a festive sparkle burst.
 */
const NY_MOTIF_PALETTES = {
  champagne_gold: {
    primary: '#FDE68A',
    secondary: '#F59E0B',
    deep: '#081B33',
    accent: '#FEF9C3',
    rim: '#D4AF37',
    ribbonA: '#FDE68A',
    ribbonB: '#FFFDF5',
    ribbonC: '#7CC4FF',
    glow: 'rgba(253, 230, 138, 0.28)',
    shadow: 'drop-shadow-[0_6px_14px_rgba(180,135,30,0.24)]',
  },
  sapphire_silver: {
    primary: '#E2E8F0',
    secondary: '#60A5FA',
    deep: '#0A1E3F',
    accent: '#F8FAFC',
    rim: '#94A3B8',
    ribbonA: '#93C5FD',
    ribbonB: '#FFFFFF',
    ribbonC: '#38BDF8',
    glow: 'rgba(147, 197, 253, 0.3)',
    shadow: 'drop-shadow-[0_6px_14px_rgba(37,99,235,0.24)]',
  },
  firework_carnival: {
    primary: '#FDE047',
    secondary: '#F472B6',
    deep: '#111834',
    accent: '#67E8F9',
    rim: '#FB7185',
    ribbonA: '#F472B6',
    ribbonB: '#67E8F9',
    ribbonC: '#FDE047',
    glow: 'rgba(244, 114, 182, 0.26)',
    shadow: 'drop-shadow-[0_6px_14px_rgba(244,63,94,0.22)]',
  },
};

export default function HolidaySnowman({
  size = 'md',
  className = '',
  interactive = true,
  newYearVariant = 'clock',
}) {
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const [hopping, setHopping] = useState(false);
  const hopTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    };
  }, []);

  const showWinter = isWinter && features?.snowmanMascot !== false;
  const showNewYear = isNewYear && newYearFeatures?.mascot !== false;
  if (!showWinter && !showNewYear) return null;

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

  if (showNewYear) {
    const nyStyle = newYearFeatures?.style || 'champagne_gold';
    const pal = NY_MOTIF_PALETTES[nyStyle] || NY_MOTIF_PALETTES.champagne_gold;
    const ariaLabels = {
      clock: 'Midnight countdown to 2027',
      popper: 'Confetti popper celebration',
      orb: 'Crystal 2027 mirror ball',
      flutes: 'Cheers to 2027',
    };
    const ariaLabel = ariaLabels[newYearVariant] || ariaLabels.clock;

    return (
      <button
        type="button"
        onClick={handleInteract}
        tabIndex={interactive ? 0 : -1}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`inline-flex items-center justify-center bg-transparent border-0 p-0 focus:outline-none ${
          interactive ? 'cursor-pointer' : 'pointer-events-none'
        } ${hopping ? 'holiday-snowman-hop' : ''} ${sizeClass} ${className}`}
      >
        {newYearVariant === 'popper' ? (
          <svg
            viewBox="0 0 96 116"
            className={`w-full h-full overflow-visible ${pal.shadow}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`ny-pop-cone-${safeId}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#122B54" />
                <stop offset="100%" stopColor={pal.deep} />
              </linearGradient>
              <linearGradient id={`ny-pop-rim-${safeId}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={pal.accent} />
                <stop offset="50%" stopColor={pal.primary} />
                <stop offset="100%" stopColor={pal.secondary} />
              </linearGradient>
            </defs>

            {/* Bursting streamers & ribbon confetti */}
            <path d="M52,52 Q58,28 74,20" fill="none" stroke={pal.ribbonA} strokeWidth="2.4" strokeLinecap="round" className="holiday-ny-shimmer" />
            <path d="M48,50 Q42,26 24,22" fill="none" stroke={pal.ribbonB} strokeWidth="2" strokeLinecap="round" className="holiday-ny-shimmer" />
            <path d="M58,58 Q76,48 84,34" fill="none" stroke={pal.ribbonC} strokeWidth="2" strokeLinecap="round" />
            <path d="M44,58 Q30,40 16,38" fill="none" stroke={pal.secondary} strokeWidth="1.8" strokeLinecap="round" />

            {/* Floating confetti pieces & 4-point star bursts */}
            <rect x="64" y="10" width="7" height="4" rx="1" transform="rotate(22 64 10)" fill={pal.ribbonA} className="holiday-ny-bubble" style={{ animationDuration: '2.2s' }} />
            <rect x="28" y="12" width="6.5" height="3.5" rx="1" transform="rotate(-28 28 12)" fill={pal.ribbonC} className="holiday-ny-bubble" style={{ animationDuration: '2.6s', animationDelay: '0.4s' }} />
            <circle cx="78" cy="24" r="2.2" fill={pal.accent} className="holiday-ny-shimmer" />
            <circle cx="18" cy="28" r="2" fill={pal.primary} className="holiday-ny-shimmer" />
            <path
              d="M46,6 L48.1,13.9 L56,16 L48.1,18.1 L46,26 L43.9,18.1 L36,16 L43.9,13.9 Z"
              fill={pal.primary}
              className="holiday-ny-shimmer"
            />
            <path
              d="M72,29 L73.3,33.7 L78,35 L73.3,36.3 L72,41 L70.7,36.3 L66,35 L70.7,33.7 Z"
              fill={pal.ribbonB}
            />

            {/* Tilted midnight-navy & metallic party popper cone */}
            <g transform="translate(36, 78) rotate(32)">
              <path d="M0,26 L-18,-24 L18,-24 Z" fill={`url(#ny-pop-cone-${safeId})`} stroke={pal.rim} strokeWidth="1.3" strokeLinejoin="round" />
              {/* Diagonal festive stripes */}
              <path d="M-12,-8 L12,-14 L14,-6 L-9,0 Z" fill={pal.primary} fillOpacity="0.92" />
              <path d="M-6,10 L7,6 L5,13 L-4,15 Z" fill={pal.secondary} fillOpacity="0.9" />
              {/* Scalloped mouth rim */}
              <ellipse cx="0" cy="-24" rx="18" ry="5.5" fill={`url(#ny-pop-rim-${safeId})`} stroke={pal.rim} strokeWidth="1" />
              <ellipse cx="0" cy="-24" rx="13" ry="3.2" fill="#061325" />
            </g>

            {/* Compact 2027 pill tag */}
            <rect x="24" y="96" width="48" height="15" rx="7.5" fill={pal.deep} stroke={pal.rim} strokeWidth="1.3" />
            <text
              x="48"
              y="107"
              textAnchor="middle"
              fill={pal.primary}
              fontSize="9.5"
              fontWeight="800"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="1.2"
            >
              2027
            </text>
          </svg>
        ) : newYearVariant === 'orb' ? (
          <svg
            viewBox="0 0 96 116"
            className={`w-full h-full overflow-visible ${pal.shadow}`}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`ny-orb-bg-${safeId}`} cx="34%" cy="30%" r="72%">
                <stop offset="0%" stopColor={pal.accent} />
                <stop offset="36%" stopColor={pal.primary} />
                <stop offset="72%" stopColor={pal.secondary} />
                <stop offset="100%" stopColor={pal.deep} />
              </radialGradient>
            </defs>

            {/* Fine hanging metallic cord & clasp */}
            <line x1="48" y1="0" x2="48" y2="22" stroke={pal.primary} strokeWidth="1.6" strokeDasharray="2 1" />
            <rect x="41" y="20" width="14" height="7" rx="2.5" fill={pal.rim} stroke={pal.accent} strokeWidth="0.8" />

            {/* Soft aura */}
            <circle cx="48" cy="60" r="34" fill={pal.glow} className="holiday-ny-shimmer" />

            {/* Crystal faceted mirror ball */}
            <circle cx="48" cy="60" r="29" fill={`url(#ny-orb-bg-${safeId})`} stroke={pal.accent} strokeWidth="1.2" />

            {/* Faceted mosaic grid lines */}
            <g stroke="rgba(255,255,255,0.42)" strokeWidth="0.9" fill="none">
              <ellipse cx="48" cy="60" rx="29" ry="10" />
              <ellipse cx="48" cy="60" rx="25" ry="20" />
              <ellipse cx="48" cy="60" rx="14" ry="29" />
              <line x1="48" y1="31" x2="48" y2="89" />
            </g>

            {/* Individual shimmering mosaic highlight tiles */}
            <rect x="33" y="45" width="7" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.82" className="holiday-ny-shimmer" />
            <rect x="52" y="42" width="6" height="5" rx="1" fill={pal.ribbonC} fillOpacity="0.72" />
            <rect x="42" y="54" width="8" height="6" rx="1" fill={pal.accent} fillOpacity="0.8" />
            <rect x="56" y="64" width="7" height="5.5" rx="1" fill={pal.ribbonA} fillOpacity="0.75" />
            <rect x="31" y="66" width="6" height="5" rx="1" fill={pal.ribbonC} fillOpacity="0.65" />

            {/* Centered crisp 2027 crest */}
            <rect x="28" y="52" width="40" height="16" rx="8" fill={pal.deep} fillOpacity="0.86" stroke={pal.primary} strokeWidth="1.1" />
            <text
              x="48"
              y="63.2"
              textAnchor="middle"
              fill={pal.accent}
              fontSize="10"
              fontWeight="800"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="1.1"
            >
              2027
            </text>

            {/* Surrounding diamond sparkle stars */}
            <path d="M16,38 L17.6,43.4 L23,45 L17.6,46.6 L16,52 L14.4,46.6 L9,45 L14.4,43.4 Z" fill={pal.primary} className="holiday-ny-shimmer" />
            <path d="M80,70 L81.3,74.7 L86,76 L81.3,77.3 L80,82 L78.7,77.3 L74,76 L78.7,74.7 Z" fill={pal.ribbonB} className="holiday-ny-shimmer" />
            <circle cx="77" cy="36" r="1.8" fill={pal.accent} className="holiday-ny-bubble" style={{ animationDuration: '2.2s' }} />
            <circle cx="20" cy="84" r="1.7" fill={pal.ribbonC} className="holiday-ny-bubble" style={{ animationDuration: '2.6s', animationDelay: '0.5s' }} />
          </svg>
        ) : newYearVariant === 'flutes' ? (
          <svg
            viewBox="0 0 96 116"
            className={`w-full h-full overflow-visible ${pal.shadow}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`ny-champ-${safeId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={pal.accent} />
                <stop offset="55%" stopColor={pal.primary} />
                <stop offset="100%" stopColor={pal.secondary} />
              </linearGradient>
              <linearGradient id={`ny-glass-${safeId}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="50%" stopColor={pal.accent} stopOpacity="0.4" />
                <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.55" />
              </linearGradient>
            </defs>
            <circle cx="48" cy="24" r="16" fill={pal.glow} className="holiday-ny-shimmer" />
            <path d="M48,10 L50.4,19.6 L60,22 L50.4,24.4 L48,34 L45.6,24.4 L36,22 L45.6,19.6 Z" fill={pal.primary} stroke={pal.secondary} strokeWidth="0.7" className="holiday-ny-shimmer" />
            <g transform="translate(36, 86) rotate(-13)">
              <g className="holiday-ny-clink">
                <path d="M-8,-54 L8,-54 L6,-26 C5.6,-21 -5.6,-21 -6,-26 Z" fill={`url(#ny-glass-${safeId})`} stroke={pal.rim} strokeWidth="1.2" />
                <path d="M-6.6,-42 L6.6,-42 L5.4,-26.5 C5,-22 -5,-22 -5.4,-26.5 Z" fill={`url(#ny-champ-${safeId})`} />
                <line x1="-3.5" y1="-51" x2="-3.5" y2="-28" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.75" strokeLinecap="round" />
                <line x1="0" y1="-22" x2="0" y2="-4" stroke={pal.rim} strokeWidth="2.1" />
                <ellipse cx="0" cy="-3" rx="9" ry="2.4" fill={pal.primary} stroke={pal.rim} strokeWidth="0.9" />
              </g>
            </g>
            <g transform="translate(60, 86) rotate(13)">
              <g className="holiday-ny-clink" style={{ animationDirection: 'reverse' }}>
                <path d="M-8,-54 L8,-54 L6,-26 C5.6,-21 -5.6,-21 -6,-26 Z" fill={`url(#ny-glass-${safeId})`} stroke={pal.rim} strokeWidth="1.2" />
                <path d="M-6.6,-42 L6.6,-42 L5.4,-26.5 C5,-22 -5,-22 -5.4,-26.5 Z" fill={`url(#ny-champ-${safeId})`} />
                <line x1="-3.5" y1="-51" x2="-3.5" y2="-28" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.75" strokeLinecap="round" />
                <line x1="0" y1="-22" x2="0" y2="-4" stroke={pal.rim} strokeWidth="2.1" />
                <ellipse cx="0" cy="-3" rx="9" ry="2.4" fill={pal.primary} stroke={pal.rim} strokeWidth="0.9" />
              </g>
            </g>
            <rect x="20" y="90" width="56" height="19" rx="9.5" fill={pal.deep} stroke={pal.rim} strokeWidth="1.6" />
            <text x="48" y="103" textAnchor="middle" fill={pal.primary} fontSize="11" fontWeight="800" fontFamily="system-ui, -apple-system, sans-serif" letterSpacing="1.4">2027</text>
          </svg>
        ) : (
          /* Default: Art Deco Midnight Countdown Clock */
          <svg
            viewBox="0 0 96 116"
            className={`w-full h-full overflow-visible ${pal.shadow}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`ny-bezel-${safeId}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={pal.accent} />
                <stop offset="50%" stopColor={pal.primary} />
                <stop offset="100%" stopColor={pal.secondary} />
              </linearGradient>
              <radialGradient id={`ny-face-${safeId}`} cx="40%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#16325C" />
                <stop offset="100%" stopColor={pal.deep} />
              </radialGradient>
            </defs>

            {/* Subtle midnight chime halo */}
            <circle cx="48" cy="54" r="37" fill={pal.glow} className="holiday-ny-shimmer" />

            {/* Top pocket-watch crown loop & stem */}
            <circle cx="48" cy="12" r="5.5" fill="none" stroke={`url(#ny-bezel-${safeId})`} strokeWidth="2.3" />
            <rect x="44" y="17" width="8" height="5.5" rx="1.5" fill={pal.rim} />

            {/* Ornate metallic twin chime stars */}
            <path d="M18,22 L19.4,26.6 L24,28 L19.4,29.4 L18,34 L16.6,29.4 L12,28 L16.6,26.6 Z" fill={pal.primary} className="holiday-ny-shimmer" />
            <path d="M78,24 L79.2,27.8 L83,29 L79.2,30.2 L78,34 L76.8,30.2 L73,29 L76.8,27.8 Z" fill={pal.ribbonC} className="holiday-ny-shimmer" />

            {/* Brushed metallic bezel + midnight enamel dial */}
            <circle cx="48" cy="54" r="31.5" fill={`url(#ny-bezel-${safeId})`} />
            <circle cx="48" cy="54" r="27" fill={`url(#ny-face-${safeId})`} stroke={pal.accent} strokeWidth="0.9" strokeOpacity="0.6" />
            <circle cx="48" cy="54" r="23" fill="none" stroke={pal.primary} strokeWidth="0.6" strokeOpacity="0.35" strokeDasharray="1.5 3.5" />

            {/* Art Deco cardinal numerals */}
            <g fill={pal.primary} fontSize="6.4" fontWeight="800" fontFamily="system-ui, -apple-system, sans-serif" textAnchor="middle">
              <text x="48" y="36">XII</text>
              <text x="68" y="56.2">III</text>
              <text x="48" y="76">VI</text>
              <text x="28" y="56.2">IX</text>
            </g>

            {/* Minor golden tick dots */}
            <g fill={pal.accent} fillOpacity="0.72">
              <circle cx="58.5" cy="36" r="1" />
              <circle cx="65.8" cy="43.6" r="1" />
              <circle cx="65.8" cy="64.4" r="1" />
              <circle cx="58.5" cy="72" r="1" />
              <circle cx="37.5" cy="72" r="1" />
              <circle cx="30.2" cy="64.4" r="1" />
              <circle cx="30.2" cy="43.6" r="1" />
              <circle cx="37.5" cy="36" r="1" />
            </g>

            {/* Hands poised dramatically right before midnight (11:58) */}
            <line x1="48" y1="54" x2="46.2" y2="41.5" stroke={pal.primary} strokeWidth="2.4" strokeLinecap="round" />
            <g className="holiday-ny-clink" style={{ transformOrigin: '48px 54px' }}>
              <line x1="48" y1="54" x2="43.6" y2="33.5" stroke={pal.accent} strokeWidth="1.7" strokeLinecap="round" />
            </g>
            <circle cx="48" cy="54" r="2.7" fill={pal.primary} stroke={pal.deep} strokeWidth="0.9" />

            {/* Obsidian & brushed-metallic 2027 medallion base */}
            <rect x="20" y="90" width="56" height="19" rx="9.5" fill={pal.deep} stroke={pal.rim} strokeWidth="1.6" />
            <text
              x="48"
              y="103"
              textAnchor="middle"
              fill={pal.primary}
              fontSize="11"
              fontWeight="800"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="1.4"
            >
              2027
            </text>
          </svg>
        )}
      </button>
    );
  }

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
