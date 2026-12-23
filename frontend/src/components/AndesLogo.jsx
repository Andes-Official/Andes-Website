import React, { useEffect, useRef, useState } from "react";
import { ANDES_BASKET_PATH, ANDES_ROOF_PATH, ANDES_SMILE_PATH } from "./andesLogoPaths";
import { useHoliday } from "../context/HolidayContext";

const EASTER_EGG_CLICKS = 10;

const BUBBLES = [
  { bx: "-26px", by: "-48px", size: 9, delay: "0ms", color: "#38BDF8" },
  { bx: "22px", by: "-56px", size: 11, delay: "160ms", color: "#1390F1" },
  { bx: "-10px", by: "-64px", size: 7, delay: "320ms", color: "#93C5FD" },
  { bx: "32px", by: "-38px", size: 8, delay: "480ms", color: "#60A5FA" },
  { bx: "-32px", by: "-30px", size: 9, delay: "640ms", color: "#0EA5E9" },
  { bx: "8px", by: "-62px", size: 8, delay: "800ms", color: "#38BDF8" },
  { bx: "-18px", by: "-58px", size: 6, delay: "960ms", color: "#BAE6FD" },
  { bx: "26px", by: "-46px", size: 7, delay: "1100ms", color: "#0284C7" },
];

const HOLIDAY_BUBBLES = [
  { bx: "-26px", by: "-48px", size: 9, delay: "0ms", color: "#FCD34D" },
  { bx: "22px", by: "-56px", size: 11, delay: "160ms", color: "#EF4444" },
  { bx: "-10px", by: "-64px", size: 8, delay: "320ms", color: "#7CC4FF" },
  { bx: "32px", by: "-38px", size: 8, delay: "480ms", color: "#FFFFFF" },
  { bx: "-32px", by: "-30px", size: 9, delay: "640ms", color: "#EF4444" },
  { bx: "8px", by: "-62px", size: 8, delay: "800ms", color: "#FCD34D" },
  { bx: "-18px", by: "-58px", size: 7, delay: "960ms", color: "#FFFFFF" },
  { bx: "26px", by: "-46px", size: 8, delay: "1100ms", color: "#7CC4FF" },
];

/**
 * Animated vector Andes Logo with 3 independently animated parts (Roof, Basket, Smile).
 *
 * Props:
 * - withWhiteBg: renders the crisp white rounded tile behind the transparent blue SVG (default true).
 * - interactive: enables click-squish + 10-click "Spin Cycle" Easter egg animation.
 * - variant: "default" | "loader" | "celebrate" | "sad"
 * - showPartyBadge: show floating pill text when party/celebrate mode is active (default true).
 */
export default function AndesLogo({
  className = "h-8 w-8 rounded-lg p-1",
  withWhiteBg = true,
  interactive = false,
  variant = "default",
  showPartyBadge = true,
  showHolidayHat = true,
  alt = "Andes Laundry",
}) {
  const { holidayEnabled } = useHoliday();
  const [clicks, setClicks] = useState(0);
  const [tapping, setTapping] = useState(false);
  const [party, setParty] = useState(variant === "celebrate");
  const resetTimerRef = useRef(null);
  const tapTimerRef = useRef(null);
  const partyTimerRef = useRef(null);

  useEffect(() => {
    if (variant === "celebrate") {
      setParty(true);
    }
  }, [variant]);

  useEffect(() => () => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
  }, []);

  const handleClick = (e) => {
    if (!interactive) return;
    // Prevent parent <Link> navigation when clicking the logo icon itself so all 10 taps register smoothly.
    e.preventDefault();
    e.stopPropagation();

    setTapping(false);
    // Force reflow via next tick so rapid taps re-trigger squish cleanly
    requestAnimationFrame(() => {
      setTapping(true);
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
      tapTimerRef.current = setTimeout(() => setTapping(false), 260);
    });

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setClicks(0), 5000);

    setClicks((prev) => {
      const next = prev + 1;
      if (next >= EASTER_EGG_CLICKS) {
        setParty(true);
        if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
        partyTimerRef.current = setTimeout(() => {
          if (variant !== "celebrate") setParty(false);
        }, 4200);
        return 0;
      }
      return next;
    });
  };

  const isPartyActive = party || variant === "celebrate";
  const isLoader = variant === "loader";
  const isSad = variant === "sad";

  return (
    <span
      onClick={handleClick}
      role="img"
      aria-label={alt}
      title={interactive ? "Click me 10 times!" : undefined}
      className={`andes-logo-wrap relative inline-flex items-center justify-center shrink-0 select-none ${
        interactive ? "cursor-pointer" : ""
      } ${withWhiteBg ? "bg-white" : "bg-transparent"} ${tapping ? "is-tapping" : ""} ${
        isPartyActive ? "is-party" : ""
      } ${isLoader ? "is-loader" : ""} ${isSad ? "is-sad" : ""} ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="240 280 1568 1500"
        className="andes-logo-svg h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <g className="andes-basket">
          <path d={ANDES_BASKET_PATH} fill="#1390F1" />
        </g>
        <g className="andes-roof">
          <path d={ANDES_ROOF_PATH} fill="#158FF0" />
          {holidayEnabled && showHolidayHat && (
            <g aria-hidden="true">
              {/* Fresh snow frost resting along the upper left roof slope */}
              <path
                d="M998,325 C948,348 898,396 845,449 L705,589 C660,634 615,679 570,724 C510,784 452,842 406,892 C400,899 407,910 416,906 C446,893 472,866 502,838 C532,810 562,808 594,774 C644,724 700,668 756,612 C812,556 870,498 928,440 C962,406 994,376 1024,352 C1032,345 1018,316 998,325 Z"
                fill="#FFFFFF"
                fillOpacity="0.96"
              />
              {/* Crisp snow highlight on right roof shoulder */}
              <path
                d="M1260,545 L1540,825 C1590,875 1638,925 1682,970 C1690,978 1680,992 1670,986 C1632,965 1592,924 1554,886 C1502,834 1446,778 1390,722 C1344,676 1298,630 1252,584 C1242,574 1250,535 1260,545 Z"
                fill="#EAF6FF"
                fillOpacity="0.92"
              />
              {/* Playful Santa hat perched on the right roof peak */}
              <g transform="translate(1035, 345) rotate(24)">
                {/* Felt red cone */}
                <path
                  d="M-210,-15 C-170,-195 -45,-315 110,-285 C235,-260 315,-160 355,-30 C305,-58 242,-58 190,-22 C110,-115 20,-138 -75,-95 C-128,-70 -168,-45 -210,-15 Z"
                  fill="#DC2626"
                />
                {/* Shaded fold for depth */}
                <path
                  d="M55,-280 C165,-268 258,-192 315,-65 C270,-82 225,-72 190,-35 C160,-130 112,-215 55,-280 Z"
                  fill="#B91C1C"
                  fillOpacity="0.72"
                />
                {/* Fluffy white fur brim */}
                <path
                  d="M-235,10 C-240,-36 -188,-62 -144,-46 C-118,-78 -62,-82 -26,-52 C14,-82 76,-78 106,-46 C154,-66 208,-40 206,10 C208,52 162,78 118,64 C84,90 30,90 -8,64 C-46,88 -102,88 -136,64 C-182,78 -232,52 -235,10 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M-220,30 C-174,56 -122,42 -82,56 C-38,70 16,66 64,56 C112,46 164,58 196,26 C188,62 146,78 112,64 C78,88 26,88 -8,64 C-46,86 -100,86 -134,64 C-172,76 -212,60 -220,30 Z"
                  fill="#DCEFFB"
                  fillOpacity="0.9"
                />
                {/* Fluffy pom-pom at hat tip */}
                <circle cx="352" cy="-16" r="78" fill="#FFFFFF" />
                <path
                  d="M294,28 C318,52 362,56 394,34 C412,20 422,-2 424,-22 C432,20 404,64 352,62 C318,62 296,46 294,28 Z"
                  fill="#DCEFFB"
                />
              </g>
            </g>
          )}
        </g>
        <g className="andes-smile">
          <path d={ANDES_SMILE_PATH} fill="#FDFDFE" />
        </g>
      </svg>

      {/* Tap progress hint from click 3 to 9 */}
      {interactive && !isPartyActive && clicks >= 3 && clicks < EASTER_EGG_CLICKS && (
        <span className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 flex h-4 min-w-[20px] items-center justify-center rounded-full bg-[#1390F1] px-1 text-[9px] font-extrabold text-white shadow">
          {clicks}/10
        </span>
      )}

      {/* Spin Cycle / Celebration bubbles + badge */}
      {isPartyActive && (
        <>
          <span className="pointer-events-none absolute inset-0 overflow-visible">
            {(holidayEnabled ? HOLIDAY_BUBBLES : BUBBLES).map((b, i) => (
              <span
                key={i}
                className="andes-bubble absolute left-1/2 top-1/2 rounded-full border border-white/80"
                style={{
                  width: b.size,
                  height: b.size,
                  background: `radial-gradient(circle at 30% 30%, #ffffff, ${b.color})`,
                  animationDelay: b.delay,
                  "--bx": b.bx,
                  "--by": b.by,
                }}
              />
            ))}
          </span>
          {showPartyBadge && variant !== "celebrate" && (
            <span className="pointer-events-none absolute left-full top-1/2 z-[120] ml-3 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#081B33] px-3 py-1 text-[11px] font-bold text-white shadow-xl ring-1 ring-sky-400/40">
              {isSad
                ? "Cheered right up! Freshly washed"
                : holidayEnabled
                ? "Holiday spin cycle! Fresh & frosty"
                : "Spin cycle unlocked! Freshly washed"}
            </span>
          )}
        </>
      )}
    </span>
  );
}
