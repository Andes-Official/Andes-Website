import React, { useEffect, useRef, useState } from 'react';
import { useHoliday } from '../../context/HolidayContext';

const FLIGHT_DURATION_MS = 5600;
const FIRST_AMBIENT_DELAY_MS = 95000;
const AMBIENT_INTERVAL_MS = 130000;

/**
 * Subtle sky sleigh fly-by Easter egg.
 * Triggers rarely on desktop while visible, or instantly via `andes:sleigh-flyby`
 * (footer sleigh tap or 10-click Santa-hat logo Easter egg).
 */
export default function SleighFlyby() {
  const { holidayEnabled, features } = useHoliday();
  const sleighActive =
    holidayEnabled && (features?.santaHatLogo !== false || features?.footerScene !== false);
  const [flightKey, setFlightKey] = useState(0);
  const flyingRef = useRef(false);
  const clearTimerRef = useRef(null);

  useEffect(() => {
    if (!sleighActive) {
      flyingRef.current = false;
      setFlightKey(0);
      if (clearTimerRef.current) {
        window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }
      return undefined;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const launchFlight = () => {
      if (flyingRef.current) return;
      flyingRef.current = true;
      setFlightKey((k) => k + 1);
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => {
        flyingRef.current = false;
        setFlightKey(0);
        clearTimerRef.current = null;
      }, FLIGHT_DURATION_MS + 150);
    };

    const onTrigger = () => launchFlight();
    window.addEventListener('andes:sleigh-flyby', onTrigger);

    let repeatTimer = null;
    const firstTimer = window.setTimeout(() => {
      if (window.innerWidth >= 768 && !document.hidden) launchFlight();
      repeatTimer = window.setInterval(() => {
        if (window.innerWidth >= 768 && !document.hidden) launchFlight();
      }, AMBIENT_INTERVAL_MS);
    }, FIRST_AMBIENT_DELAY_MS);

    return () => {
      window.removeEventListener('andes:sleigh-flyby', onTrigger);
      window.clearTimeout(firstTimer);
      if (repeatTimer) window.clearInterval(repeatTimer);
      if (clearTimerRef.current) {
        window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }
      flyingRef.current = false;
    };
  }, [sleighActive]);

  if (!sleighActive || flightKey === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-20 sm:top-24 z-[114] pointer-events-none overflow-hidden h-16"
    >
      <div
        key={flightKey}
        className="holiday-sleigh-glide absolute right-0 top-2 flex items-center"
      >
        <svg
          viewBox="0 0 180 48"
          className="w-32 sm:w-40 h-auto drop-shadow-[0_2px_10px_rgba(124,196,255,0.45)]"
        >
          {/* Faint trailing stardust behind sleigh */}
          <g fill="#FEF9C3">
            <circle cx="156" cy="30" r="1.4" fillOpacity="0.85" />
            <circle cx="163" cy="24" r="1.0" fillOpacity="0.6" />
            <circle cx="170" cy="29" r="1.2" fillOpacity="0.45" />
            <circle cx="176" cy="21" r="0.85" fillOpacity="0.3" />
          </g>

          {/* Thin reins */}
          <path
            d="M36,22 C54,26 70,27 98,25"
            fill="none"
            stroke="#FDE047"
            strokeWidth="0.9"
            strokeOpacity="0.7"
          />

          {/* Lead leaping reindeer silhouette */}
          <g transform="translate(8, 12)" fill="#0F2544">
            <ellipse cx="22" cy="12" rx="10" ry="4.6" transform="rotate(-10 22 12)" />
            <path d="M13,12 L8,4 L14,5 L17,12 Z" />
            <ellipse cx="7" cy="4.5" rx="4.6" ry="2.8" transform="rotate(-16 7 4.5)" />
            <path
              d="M9,2 L8,-3 M8,-1 L5,-2 M10,2 L13,-2"
              fill="none"
              stroke="#0F2544"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M15,15 L8,21 M18,16 L13,22 M29,12 L36,15 M30,14 L35,19"
              fill="none"
              stroke="#0F2544"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Pinpoint Rudolph ruby nose glint */}
            <circle cx="2.5" cy="5.5" r="2.2" fill="#EF4444" fillOpacity="0.45" />
            <circle cx="2.5" cy="5.5" r="1.2" fill="#EF4444" />
          </g>

          {/* Second leaping reindeer silhouette */}
          <g transform="translate(46, 15)" fill="#162F54">
            <ellipse cx="20" cy="11" rx="9.2" ry="4.2" transform="rotate(-8 20 11)" />
            <path d="M12,11 L8,4 L13,5 L16,11 Z" />
            <ellipse cx="7" cy="4.5" rx="4.2" ry="2.5" transform="rotate(-12 7 4.5)" />
            <path
              d="M9,2 L8,-2.5 M10,2 L12.5,-2"
              fill="none"
              stroke="#162F54"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M14,14 L8,19 M27,12 L33,15"
              fill="none"
              stroke="#162F54"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>

          {/* Empty sleigh silhouette with subtle gold runner */}
          <g transform="translate(96, 11)">
            <path
              d="M2,24 L42,24 C47,24 48,19 45,17 M2,24 C-2,23 -2,18 2,17"
              fill="none"
              stroke="#FACC15"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M6,10 C4,14 8,21 15,21 L38,21 C45,21 49,15 47,6 C46,2 42,1 39,4 C36,9 28,14 16,13 C11,12 8,9 6,10 Z"
              fill="#B91C1C"
            />
            <path
              d="M6,10 C10,11 14,13 20,13 C28,13 36,9 39,4 C42,1 46,2 47,6"
              fill="none"
              stroke="#FDE047"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
