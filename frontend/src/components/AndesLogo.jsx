import React, { useEffect, useRef, useState } from "react";
import { ANDES_BASKET_PATH, ANDES_ROOF_PATH, ANDES_SMILE_PATH } from "./andesLogoPaths";

const EASTER_EGG_CLICKS = 10;

const LOGO_KEYFRAMES = `
@keyframes andes-roof-lift {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-58px) rotate(-2deg); }
}
@keyframes andes-roof-party {
  0%   { transform: translateY(0) rotate(0deg) scale(1); }
  18%  { transform: translateY(-220px) rotate(-14deg) scale(1.06); }
  36%  { transform: translateY(-180px) rotate(14deg) scale(1.06); }
  56%  { transform: translateY(-230px) rotate(360deg) scale(1.08); }
  78%  { transform: translateY(-30px) rotate(356deg) scale(1.02); }
  90%  { transform: translateY(18px) rotate(362deg) scale(0.98); }
  100% { transform: translateY(0) rotate(360deg) scale(1); }
}
@keyframes andes-basket-party {
  0%, 100% { transform: rotate(0deg) scale(1); }
  15% { transform: rotate(-9deg) scale(1.05, 0.94); }
  30% { transform: rotate(9deg) scale(0.95, 1.06); }
  45% { transform: rotate(-11deg) scale(1.06, 0.94); }
  60% { transform: rotate(11deg) scale(0.95, 1.06); }
  75% { transform: rotate(-5deg) scale(1.02, 0.98); }
  88% { transform: rotate(3deg) scale(1); }
}
@keyframes andes-smile-party {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.16, 1.22); }
  50% { transform: scale(1.06, 0.92); }
  75% { transform: scale(1.18, 1.2); }
}
@keyframes andes-tap-squish {
  0%   { transform: scale(1); }
  40%  { transform: scale(1.1, 0.88); }
  75%  { transform: scale(0.95, 1.05); }
  100% { transform: scale(1); }
}
@keyframes andes-bubble-rise {
  0%   { opacity: 0; transform: translate(0, 0) scale(0.3); }
  20%  { opacity: 1; }
  80%  { opacity: 0.9; }
  100% { opacity: 0; transform: translate(var(--bx, 0px), var(--by, -48px)) scale(1.15); }
}
.andes-logo-svg .andes-roof,
.andes-logo-svg .andes-basket,
.andes-logo-svg .andes-smile {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.andes-logo-wrap:hover .andes-roof {
  transform: translateY(-48px);
}
.andes-logo-wrap:hover .andes-smile {
  transform: scale(1.08, 1.12);
}
.andes-logo-wrap.is-tapping .andes-logo-svg {
  animation: andes-tap-squish 260ms ease-out;
}
.andes-logo-wrap.is-party .andes-roof {
  animation: andes-roof-party 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
}
.andes-logo-wrap.is-party .andes-basket {
  animation: andes-basket-party 1.2s ease-in-out 3;
}
.andes-logo-wrap.is-party .andes-smile {
  animation: andes-smile-party 0.9s ease-in-out 4;
}
.andes-bubble {
  animation: andes-bubble-rise 1.4s ease-out forwards;
}
`;

const BUBBLES = [
  { bx: "-22px", by: "-44px", size: 8, delay: "0ms", color: "#38BDF8" },
  { bx: "18px", by: "-52px", size: 10, delay: "120ms", color: "#1390F1" },
  { bx: "-8px", by: "-60px", size: 7, delay: "220ms", color: "#93C5FD" },
  { bx: "28px", by: "-36px", size: 6, delay: "300ms", color: "#60A5FA" },
  { bx: "-28px", by: "-28px", size: 9, delay: "420ms", color: "#0EA5E9" },
  { bx: "6px", by: "-58px", size: 8, delay: "560ms", color: "#38BDF8" },
];

/**
 * Animated vector Andes Logo.
 * - withWhiteBg: renders the crisp white rounded tile behind the transparent blue SVG (default true).
 * - interactive: enables the 10-click "Spin Cycle" Easter egg animation with bubbles and smile bounce.
 */
export default function AndesLogo({
  className = "h-8 w-8 rounded-lg p-1",
  withWhiteBg = true,
  interactive = false,
  alt = "Andes Laundry",
}) {
  const [clicks, setClicks] = useState(0);
  const [tapping, setTapping] = useState(false);
  const [party, setParty] = useState(false);
  const resetTimerRef = useRef(null);
  const partyTimerRef = useRef(null);

  useEffect(() => () => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
  }, []);

  const handleClick = (e) => {
    if (!interactive) return;
    // Keep clicks on the logo smooth when already on home or tapping rapidly
    if (clicks >= 1) {
      e.preventDefault();
      e.stopPropagation();
    }
    setTapping(true);
    setTimeout(() => setTapping(false), 260);

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setClicks(0), 4000);

    setClicks((prev) => {
      const next = prev + 1;
      if (next >= EASTER_EGG_CLICKS) {
        setParty(true);
        if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
        partyTimerRef.current = setTimeout(() => {
          setParty(false);
        }, 3600);
        return 0;
      }
      return next;
    });
  };

  return (
    <span
      onClick={handleClick}
      role="img"
      aria-label={alt}
      title={interactive ? "Andes Laundry" : undefined}
      className={`andes-logo-wrap relative inline-flex items-center justify-center shrink-0 select-none ${
        withWhiteBg ? "bg-white" : "bg-transparent"
      } ${tapping ? "is-tapping" : ""} ${party ? "is-party" : ""} ${className}`}
    >
      <style>{LOGO_KEYFRAMES}</style>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="240 280 1568 1500"
        className="andes-logo-svg h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <path className="andes-basket" d={ANDES_BASKET_PATH} fill="#1390F1" />
        <path className="andes-roof" d={ANDES_ROOF_PATH} fill="#158FF0" />
        <path className="andes-smile" d={ANDES_SMILE_PATH} fill="#FDFDFE" />
      </svg>

      {/* Subtle tap hint on clicks 7-9 */}
      {interactive && !party && clicks >= 7 && clicks < EASTER_EGG_CLICKS && (
        <span className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1390F1] px-1 text-[9px] font-extrabold text-white shadow">
          {clicks}
        </span>
      )}

      {/* 10-click Easter Egg bubbles + badge */}
      {party && (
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
          <span className="pointer-events-none absolute left-full top-1/2 z-[120] ml-3 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#081B33] px-3 py-1 text-[11px] font-bold text-white shadow-xl ring-1 ring-sky-400/40">
            Spin cycle unlocked! Freshly washed
          </span>
        </>
      )}
    </span>
  );
}
