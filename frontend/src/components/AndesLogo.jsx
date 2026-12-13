import React, { useEffect, useRef, useState } from "react";
import { ANDES_BASKET_PATH, ANDES_ROOF_PATH, ANDES_SMILE_PATH } from "./andesLogoPaths";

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
  alt = "Andes Laundry",
}) {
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
            {BUBBLES.map((b, i) => (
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
              {isSad ? "Cheered right up! Freshly washed" : "Spin cycle unlocked! Freshly washed"}
            </span>
          )}
        </>
      )}
    </span>
  );
}
