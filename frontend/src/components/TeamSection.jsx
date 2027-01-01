import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaLinkedinIn } from "react-icons/fa";
import { toast } from "react-toastify";
import { TEAM_MEMBERS, SOFTWARE_INTERNS } from "../data/teamMembers";
import { trackEvent } from "../utils/analytics";

// Deterministic PRNG so every portrait grows unique natural ice structures
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Whisper-quiet (~1% volume) ice & forged steel foley via Web Audio API
function playSubtleIceFoley(audioCtxRef, kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.connect(ctx.destination);

    if (kind === "ice_knock") {
      const dur = 0.06;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.8);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(3600, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0005, now);
      nGain.gain.linearRampToValueAtTime(0.009, now + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(master);
      noise.start(now);
      noise.stop(now + dur);

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(3951, now);
      osc.frequency.exponentialRampToValueAtTime(3720, now + dur);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.0001, now);
      tGain.gain.linearRampToValueAtTime(0.0045, now + 0.004);
      tGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(tGain);
      tGain.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.01);
      return;
    }

    if (kind === "axe_drop") {
      const dur = 0.09;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2400, now);
      filter.Q.setValueAtTime(2.6, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0004, now);
      nGain.gain.linearRampToValueAtTime(0.009, now + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(master);
      noise.start(now);
      noise.stop(now + dur);

      [1860, 2940].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.006);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + dur);
        const tGain = ctx.createGain();
        tGain.gain.setValueAtTime(0.0001, now + idx * 0.006);
        tGain.gain.linearRampToValueAtTime(0.0045, now + idx * 0.006 + 0.004);
        tGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(tGain);
        tGain.connect(master);
        osc.start(now + idx * 0.006);
        osc.stop(now + dur + 0.015);
      });
      return;
    }

    if (kind === "axe_equip") {
      const dur = 0.08;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(2400, now);
      osc.frequency.exponentialRampToValueAtTime(3100, now + dur);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.0001, now);
      tGain.gain.linearRampToValueAtTime(0.0045, now + 0.008);
      tGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(tGain);
      tGain.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.01);
      return;
    }

    // Subtle filtered high-frequency crystal noise burst
    const dur = kind === "shatter" ? 0.28 : kind === "freeze" ? 0.34 : 0.11;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, kind === "shatter" ? 1.8 : 2.6);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(kind === "freeze" ? 4200 : kind === "crack" ? 3100 : 2800, now);

    const nGain = ctx.createGain();
    const peak = kind === "shatter" ? 0.013 : kind === "freeze" ? 0.009 : 0.011;
    nGain.gain.setValueAtTime(0.0005, now);
    nGain.gain.linearRampToValueAtTime(peak, now + 0.012);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(master);
    noise.start(now);
    noise.stop(now + dur);

    // Faint delicate glass overtones (~1%)
    const tones =
      kind === "freeze"
        ? [3520, 4698, 5919]
        : kind === "crack"
        ? [4186, 5274]
        : [3322, 4434, 5587, 6271];
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.015);
      osc.frequency.exponentialRampToValueAtTime(
        freq * (kind === "freeze" ? 1.03 : 0.88),
        now + dur
      );
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.0001, now + idx * 0.015);
      tGain.gain.linearRampToValueAtTime(0.0055, now + idx * 0.015 + 0.008);
      tGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(tGain);
      tGain.connect(master);
      osc.start(now + idx * 0.015);
      osc.stop(now + dur + 0.02);
    });
  } catch {
    // audio strictly optional
  }
}

// High-craft alpine mountaineering ice axe SVG; pick tip anchored at (6, 12)
const AlpineIceAxeSvg = ({ className = "" }) => {
  const uid = useId().replace(/:/g, "");
  const steelId = `${uid}-steel`;
  const edgeId = `${uid}-edge`;
  const shaftId = `${uid}-shaft`;
  const gripId = `${uid}-grip`;
  const champagneId = `${uid}-champagne`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={steelId} x1="6" y1="10" x2="36" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="52%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={edgeId} x1="6" y1="11" x2="35" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={shaftId} x1="23" y1="18" x2="53" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A5F" />
          <stop offset="50%" stopColor="#081B33" />
          <stop offset="100%" stopColor="#0F2544" />
        </linearGradient>
        <linearGradient id={gripId} x1="41" y1="38" x2="52" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={champagneId} x1="22" y1="17" x2="28" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E7D5B0" />
          <stop offset="100%" stopColor="#BFA16E" />
        </linearGradient>
      </defs>
      {/* Ergonomic tapered deep-navy shaft */}
      <path
        d="M25.2 17.8 C30.5 23.8, 39.2 33.4, 50.8 48.8 L54.2 53.2 C54.7 53.8, 54.4 54.5, 53.7 54.8 L52.2 55.3 C51.5 55.5, 50.8 55.1, 50.4 54.5 L46.6 49.8 C35.8 35.8, 28.0 26.8, 22.4 20.6 Z"
        fill={`url(#${shaftId})`}
        stroke="#061224"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Subtle brushed specular highlight along shaft spine */}
      <path
        d="M25.6 19.6 C31.0 25.4, 38.6 34.4, 49.5 48.8"
        stroke="rgba(226,232,240,0.34)"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      {/* Tactile metallic lower grip wrap */}
      <path
        d="M41.3 39.8 L44.3 37.5 L51.6 47.2 L48.6 49.5 Z"
        fill={`url(#${gripId})`}
        stroke="#0F172A"
        strokeWidth="0.65"
      />
      <path
        d="M43.0 42.1 L46.0 39.8 M44.9 44.6 L47.9 42.3 M46.8 47.1 L49.8 44.8"
        stroke="rgba(8,27,51,0.45)"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Champagne rivet & collar accents */}
      <path
        d="M22.2 20.3 L25.8 17.5 L27.3 19.3 L23.7 22.1 Z"
        fill={`url(#${champagneId})`}
        stroke="#475569"
        strokeWidth="0.55"
      />
      {/* Forged steel bottom spike */}
      <path
        d="M50.9 54.4 L53.9 52.8 L57.4 57.6 C57.6 57.9, 57.3 58.2, 57.0 58.0 Z"
        fill={`url(#${steelId})`}
        stroke="#1E293B"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      {/* Forged curved serrated pick + collar + adze with carabiner cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 12
           C10.5 10.6, 17.0 10.2, 23.6 11.4
           L28.6 11.0
           L35.4 9.6
           C36.4 9.4, 37.0 10.2, 36.6 11.1
           L34.7 14.8
           C34.3 15.5, 33.5 15.8, 32.7 15.6
           L28.4 14.6
           L27.2 18.8
           L21.9 20.4
           L21.1 16.9
           L19.0 17.8
           L17.9 15.9
           L16.1 17.2
           L15.0 15.3
           L13.2 16.5
           L12.1 14.7
           L10.3 15.5
           L9.2 13.8
           Z
           M23.8 14.9
           A1.45 1.45 0 1 0 26.7 14.9
           A1.45 1.45 0 1 0 23.8 14.9 Z"
        fill={`url(#${steelId})`}
        stroke="#1E293B"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      {/* Crisp bright specular bevel along top edge of pick & adze */}
      <path
        d="M7.1 12.1 C11.4 10.9, 17.2 10.7, 23.5 11.8 L28.5 11.4 L35.2 10.1"
        stroke={`url(#${edgeId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Collar rivet dot */}
      <circle cx="24.2" cy="18.3" r="0.95" fill="#E7D5B0" stroke="#334155" strokeWidth="0.4" />
    </svg>
  );
};

// Rigid-body dropping alpine ice axe resting on TeamSection's bottom border line
const DroppedIceAxe = ({ dropX, shouldDrop, nudgeTick, audioCtxRef, onEquip }) => {
  const axeMoverRef = useRef(null);
  const shadowRef = useRef(null);
  const sparksRef = useRef(null);
  const rafRef = useRef(null);
  const nudgeTimerRef = useRef(null);
  const pointerTypeRef = useRef("");
  const [settled, setSettled] = useState(!shouldDrop);
  const [nudging, setNudging] = useState(false);

  const REST_ROT = -42;

  useLayoutEffect(() => {
    const mover = axeMoverRef.current;
    const shadow = shadowRef.current;
    const sparkGroup = sparksRef.current;
    if (!mover) return;

    if (!shouldDrop) {
      mover.style.transform = `translate3d(0px, 0px, 0) rotate(${REST_ROT}deg)`;
      if (shadow) {
        shadow.style.transform = "translate3d(-50%, 0px, 0) scaleX(1)";
        shadow.style.opacity = "0.34";
      }
      setSettled(true);
      return;
    }

    setSettled(false);
    let x = 0;
    let y = -210;
    let vx = (Math.round(dropX) % 2 === 0 ? 1 : -1) * 26;
    let vy = 40;
    let rot = -12;
    let vrot = 190;
    let bounces = 0;
    const gravity = 1950;
    const restitution = 0.34;
    let sparks = [];
    let lastTime = null;

    mover.style.transform = `translate3d(0px, ${y}px, 0) rotate(${rot}deg)`;
    if (shadow) {
      shadow.style.transform = "translate3d(-50%, 0px, 0) scaleX(0.4)";
      shadow.style.opacity = "0.08";
    }

    const spawnSparks = (impactX) => {
      for (let i = 0; i < 6; i += 1) {
        const dir = i % 2 === 0 ? -1 : 1;
        sparks.push({
          x: impactX + (Math.random() - 0.5) * 14,
          y: 0,
          vx: dir * (28 + Math.random() * 58),
          vy: -(32 + Math.random() * 64),
          life: 0,
          maxLife: 0.28 + Math.random() * 0.16,
        });
      }
    };

    const renderSparks = (dt) => {
      if (!sparkGroup) return;
      const nodes = sparkGroup.children;
      sparks = sparks
        .map((s) => ({
          ...s,
          life: s.life + dt,
          vy: s.vy + 460 * dt,
          x: s.x + s.vx * dt,
          y: Math.min(2, s.y + s.vy * dt),
        }))
        .filter((s) => s.life < s.maxLife);

      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes[i];
        const s = sparks[i];
        if (!s) {
          el.setAttribute("opacity", "0");
          continue;
        }
        const t = s.life / s.maxLife;
        el.setAttribute("cx", String(32 + s.x));
        el.setAttribute("cy", String(54 + s.y));
        el.setAttribute("opacity", String(((1 - t) * 0.85).toFixed(2)));
        el.setAttribute("r", String((1.8 * (1 - t * 0.45)).toFixed(2)));
      }
    };

    const step = (now) => {
      if (lastTime === null) lastTime = now;
      const dt = Math.max(0, Math.min(0.032, (now - lastTime) / 1000));
      lastTime = now;

      vy += gravity * dt;
      x += vx * dt;
      y += vy * dt;

      if (bounces === 0) {
        rot += vrot * dt;
      } else {
        // Spring settle smoothly toward resting angle
        const diff = REST_ROT - rot;
        vrot += diff * 88 * dt;
        vrot *= Math.pow(0.08, dt);
        rot += vrot * dt;
      }

      if (y >= 0) {
        y = 0;
        if (Math.abs(vy) > 65) {
          vy = -vy * restitution;
          vx *= 0.55;
          bounces += 1;
          if (bounces <= 2) {
            playSubtleIceFoley(audioCtxRef, "axe_drop");
            spawnSparks(x);
          }
          if (bounces === 1) {
            // Pull spin back smoothly on first bounce
            const norm = ((rot - REST_ROT + 540) % 360) - 180;
            rot = REST_ROT + norm * 0.55;
            vrot = (Math.random() > 0.5 ? 1 : -1) * 140;
          }
        } else {
          vy = 0;
          vx *= 0.8;
        }
      }

      mover.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      if (shadow) {
        const sc = Math.max(0.35, 1 + y / 300);
        const op = Math.max(0.08, 0.34 + y / 520);
        shadow.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), 0px, 0) scaleX(${sc.toFixed(2)})`;
        shadow.style.opacity = op.toFixed(2);
      }

      renderSparks(dt);

      const doneBody =
        y === 0 &&
        Math.abs(vy) < 28 &&
        Math.abs(vx) < 6 &&
        Math.abs(rot - REST_ROT) < 1.2 &&
        Math.abs(vrot) < 12;

      if (!doneBody || sparks.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        mover.style.transform = `translate3d(${x.toFixed(1)}px, 0px, 0) rotate(${REST_ROT}deg)`;
        if (shadow) {
          shadow.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), 0px, 0) scaleX(1)`;
          shadow.style.opacity = "0.34";
        }
        rafRef.current = null;
        setSettled(true);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [shouldDrop, dropX, audioCtxRef]);

  useEffect(() => {
    if (nudgeTick <= 0 || !settled) return;
    if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    setNudging(false);
    const id = requestAnimationFrame(() => {
      setNudging(true);
      nudgeTimerRef.current = window.setTimeout(() => setNudging(false), 380);
    });
    return () => cancelAnimationFrame(id);
  }, [nudgeTick, settled]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    };
  }, []);

  return (
    <div
      className="andes-ice-axe absolute z-40 pointer-events-none select-none"
      style={{
        left: `${dropX}px`,
        bottom: "-10px",
        transform: "translateX(-50%)",
        width: "80px",
        height: "72px",
      }}
    >
      {/* Dynamic soft contact shadow grounded on the border line */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="absolute left-1/2 bottom-[8px] w-16 h-[6px] rounded-full bg-[#081B33] blur-[2.5px] pointer-events-none"
      />

      {/* Tiny frost sparks burst along border line on bounce */}
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <g ref={sparksRef}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx="32" cy="54" r="1.6" fill="#E0F2FE" opacity="0" />
          ))}
        </g>
      </svg>

      {/* Physics mover + interactive pickup hit target */}
      <div
        ref={axeMoverRef}
        className="absolute left-1/2 bottom-[4px] -ml-9 w-[72px] h-[72px] pointer-events-auto"
        style={{
          transformOrigin: "36px 36px",
        }}
      >
        <button
          type="button"
          aria-label="Alpine ice axe"
          onPointerDown={(e) => {
            pointerTypeRef.current = e.pointerType || "mouse";
          }}
          onClick={(e) => {
            e.stopPropagation();
            const isTouch =
              pointerTypeRef.current === "touch" ||
              (!pointerTypeRef.current &&
                typeof window !== "undefined" &&
                window.matchMedia?.("(pointer: coarse) and (not (any-pointer: fine))").matches);
            pointerTypeRef.current = "";
            onEquip(e, isTouch);
          }}
          className={`w-[72px] h-[72px] flex items-center justify-center bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 rounded-full ${
            settled ? "cursor-grab active:cursor-grabbing hover:scale-105 transition-transform" : "cursor-default"
          } ${nudging ? "andes-axe-nudge" : ""}`}
        >
          <AlpineIceAxeSvg className="w-[72px] h-[72px] drop-shadow-[0_3px_6px_rgba(8,27,51,0.22)]" />
        </button>
      </div>
    </div>
  );
};

function buildFrostGeometry(seed) {
  const rng = mulberry32(seed);
  const dendrites = [];

  // Recursive feathery hoarfrost fern branches creeping inward from corners and edges
  const spawnBranch = (x0, y0, angle, length, depth, width) => {
    if (depth <= 0 || length < 0.022) return;
    const x1 = x0 + Math.cos(angle) * length;
    const y1 = y0 + Math.sin(angle) * length;
    dendrites.push({ x0, y0, x1, y1, width, alpha: 0.25 + depth * 0.14 });

    const subCount = depth >= 3 ? 2 : 1;
    for (let i = 0; i < subCount; i += 1) {
      const t = 0.42 + rng() * 0.45;
      const bx = x0 + (x1 - x0) * t;
      const by = y0 + (y1 - y0) * t;
      const side = i % 2 === 0 ? 1 : -1;
      spawnBranch(
        bx,
        by,
        angle + side * (0.48 + rng() * 0.32),
        length * (0.5 + rng() * 0.16),
        depth - 1,
        width * 0.72
      );
    }
    spawnBranch(
      x1,
      y1,
      angle + (rng() - 0.5) * 0.28,
      length * (0.64 + rng() * 0.14),
      depth - 1,
      width * 0.78
    );
  };

  // Seed corners
  spawnBranch(0.0, 0.0, 0.72 + (rng() - 0.5) * 0.25, 0.18, 4, 1.3);
  spawnBranch(1.0, 0.0, Math.PI - 0.72 + (rng() - 0.5) * 0.25, 0.17, 4, 1.25);
  spawnBranch(0.0, 1.0, -0.78 + (rng() - 0.5) * 0.25, 0.16, 4, 1.25);
  spawnBranch(1.0, 1.0, -Math.PI + 0.78 + (rng() - 0.5) * 0.25, 0.17, 4, 1.3);
  // Subtle edge stems
  spawnBranch(0.28 + rng() * 0.44, 0.0, Math.PI / 2 + (rng() - 0.5) * 0.4, 0.09, 3, 0.9);
  spawnBranch(0.0, 0.35 + rng() * 0.3, (rng() - 0.5) * 0.4, 0.085, 3, 0.85);
  spawnBranch(1.0, 0.35 + rng() * 0.3, Math.PI + (rng() - 0.5) * 0.4, 0.085, 3, 0.85);

  // Suspended air micro-bubbles trapped inside the glacier block
  const bubbles = Array.from({ length: 44 }, () => ({
    x: rng(),
    y: rng(),
    r: 0.6 + rng() * 2.1,
    alpha: 0.16 + rng() * 0.34,
  }));

  // Soft internal glacial frost veins
  const veins = Array.from({ length: 7 }, () => {
    const pts = [];
    let vx = rng();
    let vy = rng() * 0.2;
    let dir = Math.PI / 2 + (rng() - 0.5) * 1.1;
    pts.push({ x: vx, y: vy });
    for (let s = 0; s < 5; s += 1) {
      dir += (rng() - 0.5) * 0.6;
      vx += Math.cos(dir) * (0.12 + rng() * 0.1);
      vy += Math.sin(dir) * (0.14 + rng() * 0.12);
      pts.push({ x: vx, y: vy });
    }
    return { pts, alpha: 0.08 + rng() * 0.12 };
  });

  return { dendrites, bubbles, veins };
}

function generateCrackNetwork(nx, ny, seedOffset) {
  const rng = mulberry32(Math.floor(nx * 10000) + Math.floor(ny * 7777) + seedOffset * 997);
  const paths = [];
  const mainRays = 6 + Math.floor(rng() * 3);

  const trace = (sx, sy, angle, steps, segLen, width, depth) => {
    const pts = [{ x: sx, y: sy }];
    let cx = sx;
    let cy = sy;
    let curA = angle;
    for (let i = 0; i < steps; i += 1) {
      curA += (rng() - 0.5) * 0.58;
      const len = segLen * (0.68 + rng() * 0.62);
      cx += Math.cos(curA) * len;
      cy += Math.sin(curA) * len;
      pts.push({ x: cx, y: cy });
      if (depth > 0 && i > 0 && i < steps - 1 && rng() > 0.42) {
        const side = rng() > 0.5 ? 1 : -1;
        trace(
          cx,
          cy,
          curA + side * (0.55 + rng() * 0.45),
          Math.max(2, steps - i),
          segLen * 0.72,
          width * 0.58,
          depth - 1
        );
      }
      if (cx < -0.1 || cx > 1.1 || cy < -0.1 || cy > 1.1) break;
    }
    paths.push({ pts, width });
  };

  for (let r = 0; r < mainRays; r += 1) {
    const baseAngle = (r / mainRays) * Math.PI * 2 + (rng() - 0.5) * 0.42;
    trace(nx, ny, baseAngle, 5 + Math.floor(rng() * 3), 0.14, 1.85, 1);
  }

  // Concentric fractured stress ring segments around impact point
  const ringR = 0.065 + rng() * 0.055;
  const ringPts = [];
  const segs = 11;
  for (let s = 0; s <= segs; s += 1) {
    const a = (s / segs) * Math.PI * 2 + (rng() - 0.5) * 0.15;
    const rad = ringR * (0.78 + rng() * 0.45);
    ringPts.push({ x: nx + Math.cos(a) * rad, y: ny + Math.sin(a) * rad });
  }
  paths.push({ pts: ringPts, width: 0.9 });

  return { cx: nx, cy: ny, paths };
}

function drawSurfaceIce(canvas, { frostLevel, freezeWave, cracks, geo, glare }) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const clampedProgress = freezeWave ? Math.max(0, Math.min(1, freezeWave.progress)) : 0;

  if (frostLevel <= 0 && clampedProgress <= 0) return;

  ctx.save();
  // During the radial freeze sweep, clip smoothly to expanding crystalline wave
  if (freezeWave && clampedProgress < 1) {
    const ox = freezeWave.x * w;
    const oy = freezeWave.y * h;
    const maxR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
    const r = Math.max(0.5, maxR * clampedProgress);
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.clip();
  }

  // Soft translucent glacier optical tint
  if (frostLevel >= 1) {
    const bodyGrad = ctx.createLinearGradient(0, 0, w, h);
    bodyGrad.addColorStop(0, "rgba(214, 240, 255, 0.28)");
    bodyGrad.addColorStop(0.48, "rgba(128, 206, 248, 0.14)");
    bodyGrad.addColorStop(1, "rgba(226, 245, 255, 0.34)");
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle internal frost veins
    geo.veins.forEach((v) => {
      ctx.beginPath();
      v.pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x * w, p.y * h);
        else ctx.lineTo(p.x * w, p.y * h);
      });
      ctx.strokeStyle = `rgba(240, 250, 255, ${v.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    // Suspended air micro-bubbles inside clear ice
    geo.bubbles.forEach((b) => {
      ctx.beginPath();
      ctx.arc(b.x * w, b.y * h, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(12, 74, 110, ${b.alpha * 0.45})`;
      ctx.lineWidth = 0.4;
      ctx.stroke();
    });

    // Pointer-reactive specular glare sweep across the polished ice face
    const gx = (glare?.x ?? 0.32) * w;
    const gy = (glare?.y ?? 0.24) * h;
    const specGrad = ctx.createLinearGradient(
      gx - w * 0.55,
      gy - h * 0.45,
      gx + w * 0.55,
      gy + h * 0.45
    );
    specGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    specGrad.addColorStop(0.42, "rgba(255, 255, 255, 0.28)");
    specGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.06)");
    specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = specGrad;
    ctx.fillRect(0, 0, w, h);
  }

  // Recursive feathery hoarfrost dendrites around edges & corners
  const dendriteAlphaScale = frostLevel >= 1 ? 1 : frostLevel * 0.72;
  ctx.lineCap = "round";
  geo.dendrites.forEach((d) => {
    ctx.beginPath();
    ctx.moveTo(d.x0 * w, d.y0 * h);
    ctx.lineTo(d.x1 * w, d.y1 * h);
    ctx.strokeStyle = `rgba(244, 251, 255, ${d.alpha * dendriteAlphaScale})`;
    ctx.lineWidth = d.width;
    ctx.stroke();
  });

  // Precision dual-depth refractive ice cracks radiating from exact click points
  cracks.forEach((net) => {
    const ix = net.cx * w;
    const iy = net.cy * h;
    const coreGrad = ctx.createRadialGradient(ix, iy, 0, ix, iy, 16);
    coreGrad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    coreGrad.addColorStop(0.45, "rgba(218, 242, 255, 0.36)");
    coreGrad.addColorStop(1, "rgba(218, 242, 255, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, 16, 0, Math.PI * 2);
    ctx.fill();

    // Pass 1: dark subsurface refraction offset
    net.paths.forEach(({ pts, width }) => {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x * w + 1.0, p.y * h + 1.1);
        else ctx.lineTo(p.x * w + 1.0, p.y * h + 1.1);
      });
      ctx.strokeStyle = "rgba(6, 36, 66, 0.56)";
      ctx.lineWidth = width + 0.6;
      ctx.lineJoin = "miter";
      ctx.stroke();
    });

    // Pass 2: razor-sharp internal bright reflection edge
    net.paths.forEach(({ pts, width }) => {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x * w, p.y * h);
        else ctx.lineTo(p.x * w, p.y * h);
      });
      ctx.strokeStyle = "rgba(244, 251, 255, 0.96)";
      ctx.lineWidth = Math.max(0.7, width * 0.78);
      ctx.lineJoin = "miter";
      ctx.stroke();
    });
  });

  // Crisp double-beveled glass rim when fully frozen
  if (frostLevel >= 1) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }

  ctx.restore();

  // Leading crystalline ring glint while freezing
  if (freezeWave && clampedProgress > 0 && clampedProgress < 1) {
    const ox = freezeWave.x * w;
    const oy = freezeWave.y * h;
    const maxR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
    const r = Math.max(0.5, maxR * clampedProgress);
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - clampedProgress) * 0.9})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
}

const PAD = 64; // Overflow margin around portrait for shard physics canvas

const TeamIceCard = ({
  member,
  audioCtxRef,
  axeEquipped,
  isTouchEquip,
  resetEpoch,
  highlighted = false,
  cardClassName = "w-[72vw] max-w-[288px] sm:w-[264px] lg:w-[274px] shrink-0 snap-start",
  dragSuppressRef,
  cardWrapRef,
  onFrozenChange,
  onBareFrozenTap,
  onAxeSwing,
}) => {
  const cardRef = useRef(null);
  const surfaceCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const freezeRafRef = useRef(null);
  const fxRafRef = useRef(null);
  const particlesRef = useRef([]);
  const lastFxTimeRef = useRef(0);
  const thawTimerRef = useRef(null);
  const shiverTimerRef = useRef(null);
  const shiverRafRef = useRef(null);
  const touchStrikeTimerRef = useRef(null);
  const glareRef = useRef({ x: 0.32, y: 0.24 });

  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState("normal"); // 'normal' | 'freezing' | 'frozen'
  const [cracks, setCracks] = useState([]);
  const [shivering, setShivering] = useState(false);
  const [thawMistKey, setThawMistKey] = useState(0);
  const [touchStrike, setTouchStrike] = useState(null); // { x, y, tick }

  const geo = useMemo(() => buildFrostGeometry(member.seed), [member.seed]);

  const frostLevel =
    phase === "frozen" || phase === "freezing" ? 1 : taps === 3 ? 0.32 : taps === 4 ? 0.62 : 0;

  const paintSurface = useCallback(
    (wave = null) => {
      drawSurfaceIce(surfaceCanvasRef.current, {
        frostLevel,
        freezeWave: wave,
        cracks,
        geo,
        glare: glareRef.current,
      });
    },
    [frostLevel, cracks, geo]
  );

  // Trigger brief shiver class WITHOUT changing DOM key (keeps canvas intact!)
  const triggerShiver = useCallback(() => {
    if (shiverTimerRef.current) window.clearTimeout(shiverTimerRef.current);
    if (shiverRafRef.current) cancelAnimationFrame(shiverRafRef.current);
    setShivering(false);
    shiverRafRef.current = requestAnimationFrame(() => {
      shiverRafRef.current = null;
      setShivering(true);
      shiverTimerRef.current = window.setTimeout(() => {
        setShivering(false);
        shiverTimerRef.current = null;
      }, 230);
    });
  }, []);

  useEffect(() => {
    if (phase !== "freezing") {
      paintSurface(null);
    }
  }, [phase, paintSurface]);

  // Resize listener ONLY — never cancels active freeze/fx animation frames!
  useEffect(() => {
    const onResize = () => paintSurface(null);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [paintSurface]);

  // Dedicated unmount-only cleanup
  useEffect(() => {
    return () => {
      if (freezeRafRef.current) cancelAnimationFrame(freezeRafRef.current);
      if (fxRafRef.current) cancelAnimationFrame(fxRafRef.current);
      if (shiverRafRef.current) cancelAnimationFrame(shiverRafRef.current);
      if (thawTimerRef.current) window.clearTimeout(thawTimerRef.current);
      if (shiverTimerRef.current) window.clearTimeout(shiverTimerRef.current);
      if (touchStrikeTimerRef.current) window.clearTimeout(touchStrikeTimerRef.current);
    };
  }, []);

  // Reset card cleanly when user scrolls away from the Team section
  useEffect(() => {
    if (resetEpoch <= 0) return;
    if (freezeRafRef.current) {
      cancelAnimationFrame(freezeRafRef.current);
      freezeRafRef.current = null;
    }
    setPhase("normal");
    setTaps(0);
    setCracks([]);
    setShivering(false);
    setTouchStrike(null);
    drawSurfaceIce(surfaceCanvasRef.current, {
      frostLevel: 0,
      freezeWave: null,
      cracks: [],
      geo,
      glare: glareRef.current,
    });
  }, [resetEpoch, geo]);

  // 60fps HiDPI physics loop for shards, crack chips & diamond dust
  const ensureFxLoop = useCallback(() => {
    if (fxRafRef.current) return;
    lastFxTimeRef.current = null;

    const step = (now) => {
      const canvas = fxCanvasRef.current;
      if (!canvas) {
        fxRafRef.current = null;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        fxRafRef.current = null;
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      if (lastFxTimeRef.current === null) lastFxTimeRef.current = now;
      const dt = Math.max(0, Math.min(0.032, (now - lastFxTimeRef.current) / 1000));
      lastFxTimeRef.current = now;

      const alive = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.vy += p.gravity * dt;
        p.vx *= 1 - p.drag * dt;
        p.vy *= 1 - p.drag * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        const t = p.life / p.maxLife;
        const alpha = (1 - t * t) * p.alpha;

        if (p.kind === "shard") {
          const tumbleX = Math.max(0.18, Math.abs(Math.cos(p.phase + p.life * p.tumbleSpeed)));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(tumbleX, 1);

          ctx.beginPath();
          p.verts.forEach((v, idx) => {
            if (idx === 0) ctx.moveTo(v.x, v.y);
            else ctx.lineTo(v.x, v.y);
          });
          ctx.closePath();

          const g = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
          g.addColorStop(0, `rgba(248, 253, 255, ${alpha * 0.92})`);
          g.addColorStop(0.45, `rgba(176, 226, 252, ${alpha * 0.62})`);
          g.addColorStop(1, `rgba(110, 192, 240, ${alpha * 0.42})`);
          ctx.fillStyle = g;
          ctx.fill();

          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          const glint = Math.pow(tumbleX, 6);
          if (glint > 0.4) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * glint * 0.65})`;
            ctx.fill();
          }
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "#E8F7FF";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        alive.push(p);
      }

      particlesRef.current = alive;
      if (alive.length > 0) {
        fxRafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        fxRafRef.current = null;
      }
    };

    fxRafRef.current = requestAnimationFrame(step);
  }, []);

  const spawnCrackChips = (nx, ny) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ox = PAD + nx * rect.width;
    const oy = PAD + ny * rect.height;

    for (let i = 0; i < 14; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      const sz = 2.5 + Math.random() * 4.5;
      particlesRef.current.push({
        kind: "shard",
        x: ox,
        y: oy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        gravity: 780,
        drag: 1.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI,
        tumbleSpeed: 6 + Math.random() * 8,
        size: sz,
        verts: [
          { x: -sz, y: -sz * 0.4 },
          { x: sz * 0.3, y: -sz },
          { x: sz, y: sz * 0.5 },
          { x: -sz * 0.2, y: sz * 0.8 },
        ],
        alpha: 0.9,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.28,
      });
    }
    ensureFxLoop();
  };

  const spawnShatterPhysics = (nx, ny) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const w = rect.width;
    const h = rect.height;
    const ix = nx * w;
    const iy = ny * h;

    // 42 sharp irregular crystal glass shards across the portrait surface
    const cols = 6;
    const rows = 7;
    const cellW = w / cols;
    const cellH = h / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cx = (c + 0.5 + (Math.random() - 0.5) * 0.45) * cellW;
        const cy = (r + 0.5 + (Math.random() - 0.5) * 0.45) * cellH;
        const dx = cx - ix;
        const dy = cy - iy;
        const dist = Math.hypot(dx, dy) || 1;
        const nxDir = dx / dist;
        const nyDir = dy / dist;
        const impulse = 140 + Math.random() * 240 + (1 - Math.min(1, dist / Math.max(w, h))) * 160;
        const size = Math.min(cellW, cellH) * (0.48 + Math.random() * 0.42);
        const vertCount = 3 + Math.floor(Math.random() * 3);
        const verts = Array.from({ length: vertCount }, (_, vi) => {
          const va = (vi / vertCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
          const vr = size * (0.55 + Math.random() * 0.55);
          return { x: Math.cos(va) * vr, y: Math.sin(va) * vr };
        });

        particlesRef.current.push({
          kind: "shard",
          x: PAD + cx,
          y: PAD + cy,
          vx: nxDir * impulse + (Math.random() - 0.5) * 90,
          vy: nyDir * impulse - 95 - Math.random() * 90,
          gravity: 960,
          drag: 0.75,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 11,
          phase: Math.random() * Math.PI * 2,
          tumbleSpeed: 4 + Math.random() * 9,
          size,
          verts,
          alpha: 0.94,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.42,
        });
      }
    }

    // 55 glittering diamond-dust frost specks
    for (let i = 0; i < 55; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 260;
      particlesRef.current.push({
        kind: "dust",
        x: PAD + Math.random() * w,
        y: PAD + Math.random() * h,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        gravity: 220,
        drag: 2.2,
        rot: 0,
        vrot: 0,
        phase: 0,
        tumbleSpeed: 0,
        size: 0.8 + Math.random() * 1.9,
        verts: [],
        alpha: 0.85,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.55,
      });
    }

    ensureFxLoop();
  };

  const triggerFreezeWave = (nx, ny) => {
    setPhase("freezing");
    if (freezeRafRef.current) cancelAnimationFrame(freezeRafRef.current);
    let start = null;
    const duration = 420;

    const frame = (now) => {
      if (start === null) start = now;
      const rawT = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - rawT, 3);
      try {
        drawSurfaceIce(surfaceCanvasRef.current, {
          frostLevel: 1,
          freezeWave: { x: nx, y: ny, progress: eased },
          cracks: [],
          geo,
          glare: glareRef.current,
        });
      } catch {
        // never let a canvas glitch freeze the state machine
      }
      if (rawT < 1) {
        freezeRafRef.current = requestAnimationFrame(frame);
      } else {
        freezeRafRef.current = null;
        try {
          drawSurfaceIce(surfaceCanvasRef.current, {
            frostLevel: 1,
            freezeWave: null,
            cracks: [],
            geo,
            glare: glareRef.current,
          });
        } catch {
          // ignore canvas errors
        }
        setPhase("frozen");
        onFrozenChange(member.name, true, cardRef.current);
      }
    };
    freezeRafRef.current = requestAnimationFrame(frame);
  };

  const handleClick = (e) => {
    if (dragSuppressRef?.current) return;
    const rect = cardRef.current?.getBoundingClientRect();
    const nx = rect ? Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width)) : 0.5;
    const ny = rect ? Math.min(0.95, Math.max(0.05, (e.clientY - rect.top) / rect.height)) : 0.5;

    if (phase === "freezing") return;

    if (phase === "normal") {
      if (axeEquipped) return;
      const next = taps + 1;
      if (next >= 5) {
        setTaps(0);
        setCracks([]);
        triggerShiver();
        playSubtleIceFoley(audioCtxRef, "freeze");
        triggerFreezeWave(nx, ny);
      } else {
        setTaps(next);
        if (next >= 3) triggerShiver();
      }
      return;
    }

    // Frozen portrait tapped bare-handed: solid crystal knock, does NOT crack
    if (!axeEquipped) {
      playSubtleIceFoley(audioCtxRef, "ice_knock");
      triggerShiver();
      onBareFrozenTap();
      return;
    }

    // Frozen portrait struck with the equipped alpine ice axe
    e.stopPropagation?.();
    onAxeSwing();
    if (isTouchEquip) {
      if (touchStrikeTimerRef.current) window.clearTimeout(touchStrikeTimerRef.current);
      setTouchStrike({ x: nx * 100, y: ny * 100, tick: Date.now() });
      touchStrikeTimerRef.current = window.setTimeout(() => {
        setTouchStrike(null);
        touchStrikeTimerRef.current = null;
      }, 290);
    }

    if (cracks.length < 2) {
      playSubtleIceFoley(audioCtxRef, "crack");
      triggerShiver();
      setCracks((prev) => [...prev, generateCrackNetwork(nx, ny, prev.length + member.seed)]);
      spawnCrackChips(nx, ny);
      return;
    }

    // 3rd axe strike: full 60fps 42-shard physics shatter & cold mist thaw
    playSubtleIceFoley(audioCtxRef, "shatter");
    spawnShatterPhysics(nx, ny);
    setPhase("normal");
    setCracks([]);
    setTaps(0);
    triggerShiver();
    setThawMistKey((k) => k + 1);
    if (thawTimerRef.current) window.clearTimeout(thawTimerRef.current);
    thawTimerRef.current = window.setTimeout(() => setThawMistKey(0), 820);
    onFrozenChange(member.name, false, null);
  };

  const handlePointerMove = (e) => {
    if (phase !== "frozen" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    glareRef.current = {
      x: (e.clientX - rect.left) / Math.max(rect.width, 1),
      y: (e.clientY - rect.top) / Math.max(rect.height, 1),
    };
    paintSurface(null);
  };

  const isFrozenVisual = phase === "frozen" || phase === "freezing";
  const imgFilter = isFrozenVisual
    ? "saturate(0.26) contrast(1.14) brightness(1.06) hue-rotate(182deg)"
    : taps === 4
    ? "saturate(0.66) brightness(1.03) hue-rotate(18deg)"
    : taps === 3
    ? "saturate(0.84) brightness(1.01)"
    : undefined;

  const handleCopyShareLink = (e) => {
    e.stopPropagation();
    const shareUrl = `https://andes.co.in/about/${member.slug}`;
    try {
      window.history.replaceState(null, "", `/about/${member.slug}`);
    } catch {
      // ignore history errors
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    trackEvent("Team Link Copied", {
      person_slug: member.slug,
      person_name: member.name,
      person_role: member.title,
      team_group: SOFTWARE_INTERNS.some((i) => i.slug === member.slug) ? "interns" : "leadership",
    });
    toast.success(`Copied link for ${member.name}`, { autoClose: 1800 });
  };

  return (
    <div ref={cardWrapRef} className={`group ${cardClassName}`}>
      <div className="relative mb-4">
        <div
          ref={cardRef}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const rect = cardRef.current?.getBoundingClientRect();
              handleClick({
                clientX: rect ? rect.left + rect.width / 2 : 0,
                clientY: rect ? rect.top + rect.height / 2 : 0,
              });
            }
          }}
          aria-label={member.name}
          className={`aspect-[4/4.5] rounded-3xl overflow-hidden bg-[#EAE5DB] relative border select-none transition-all duration-500 ${
            axeEquipped && !isTouchEquip ? "cursor-none" : "cursor-pointer"
          } ${shivering ? "andes-ice-shiver" : ""} ${
            isFrozenVisual
              ? "border-white/75 ring-1 ring-sky-200/70 shadow-[0_18px_40px_-14px_rgba(14,116,144,0.38)]"
              : highlighted
              ? "border-[#0A6FD8]/60 ring-2 ring-[#0A6FD8] ring-offset-2 ring-offset-[#F6F4EF] shadow-[0_20px_42px_-16px_rgba(10,111,216,0.45)]"
              : "border-[#E5E1D8]"
          }`}
        >
          {member.src ? (
            <img
              src={member.src}
              alt={member.name}
              draggable={false}
              className={`w-full h-full object-cover transition-all duration-500 ${
                member.imgClassName || "object-top"
              } ${
                isFrozenVisual
                  ? member.slug === "tanishq"
                    ? "scale-[1.15]"
                    : "scale-[1.025]"
                  : member.imgHoverClassName || "group-hover:scale-[1.03]"
              }`}
              style={{ filter: imgFilter }}
            />
          ) : (
            <div
              className={`w-full h-full relative flex flex-col items-center justify-center overflow-hidden transition-all duration-500 ${
                isFrozenVisual ? "scale-[1.025]" : "group-hover:scale-[1.02]"
              }`}
              style={{
                background: `radial-gradient(circle at 50% 24%, ${
                  member.accentFrom || "#123257"
                } 0%, ${member.accentTo || "#07172C"} 82%)`,
                filter: imgFilter,
              }}
            >
              <svg
                viewBox="0 0 200 225"
                fill="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none"
              >
                <circle cx="100" cy="78" r="34" fill="#FFFFFF" />
                <path
                  d="M28 225C28 168 59 132 100 132C141 132 172 168 172 225Z"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="relative z-10 font-display text-5xl font-extrabold tracking-[-0.04em] text-white/90 select-none">
                {member.initials}
              </span>
              <span className="absolute bottom-4 left-4 z-10 text-[11px] font-medium text-white/80 bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full">
                Photo coming soon
              </span>
            </div>
          )}

          {/* Organic fractal hoarfrost grain masked radially around rim */}
          {frostLevel > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: frostLevel >= 1 ? 0.68 : frostLevel * 0.6,
                filter: "url(#andes-frost-grain)",
                background: "rgba(230, 245, 255, 0.9)",
                WebkitMaskImage:
                  "radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.45) 68%, rgba(0,0,0,1) 100%)",
                maskImage:
                  "radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.45) 68%, rgba(0,0,0,1) 100%)",
              }}
            />
          )}

          {/* Crisp HiDPI surface ice, dendrites, bubbles, specular glare & refractive cracks */}
          <canvas
            ref={surfaceCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
          />

          {/* Evaporating cold condensation mist on shatter */}
          {thawMistKey > 0 && (
            <div
              key={`mist-${thawMistKey}`}
              aria-hidden="true"
              className="pointer-events-none andes-thaw-mist absolute inset-0 bg-gradient-to-t from-sky-100/55 via-white/35 to-transparent"
            />
          )}

          {/* Mobile/touch inline axe chop visual at exact tap coordinates */}
          {touchStrike && (
            <div
              key={touchStrike.tick}
              aria-hidden="true"
              className="pointer-events-none absolute z-30 andes-touch-strike"
              style={{
                left: `${touchStrike.x}%`,
                top: `${touchStrike.y}%`,
                width: "52px",
                height: "52px",
                transformOrigin: "38px 38px",
              }}
            >
              <AlpineIceAxeSvg className="w-[52px] h-[52px] drop-shadow-[0_4px_8px_rgba(8,27,51,0.3)]" />
            </div>
          )}
        </div>

        {/* Full-bleed overflow HiDPI physics canvas for glass shards & diamond dust */}
        <canvas
          ref={fxCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-16 z-30"
          style={{ width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)` }}
        />
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3
            onDoubleClick={handleCopyShareLink}
            className="font-display text-base sm:text-lg font-bold text-[#081B33] leading-snug truncate select-none"
          >
            <a
              href={member.slug ? `/about/${member.slug}` : '#team'}
              className="hover:text-[#0859B0] transition-colors"
            >
              {member.name}
            </a>
          </h3>
          <p className="text-xs sm:text-sm text-[#526071] mt-0.5 truncate">{member.title}</p>
        </div>
        {(member.linkedin || member.x) && (
          <div className="flex items-center gap-1.5 shrink-0">
            {member.linkedin && (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`${member.name} on LinkedIn`}
                title={`${member.name} on LinkedIn`}
                className="w-8 h-8 rounded-full bg-white border border-[#E5E1D8] text-[#526071] hover:text-[#0A66C2] hover:border-[#0A66C2]/40 flex items-center justify-center shrink-0 transition-colors"
              >
                <FaLinkedinIn size={13} />
              </a>
            )}
            {member.x && (
              <a
                href={member.x}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`${member.name} on X`}
                title={`${member.name} on X`}
                className="w-8 h-8 rounded-full bg-white border border-[#E5E1D8] text-[#526071] hover:text-[#081B33] hover:border-[#081B33]/40 flex items-center justify-center shrink-0 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-[12px] h-[12px] fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const TeamSection = ({ highlightedSlug = null, focusSection = null }) => {
  const sectionRef = useRef(null);
  const internsRef = useRef(null);
  const railRef = useRef(null);
  const trackRef = useRef(null);
  const cardNodesRef = useRef({});
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const dragSuppressRef = useRef(false);
  const dragSuppressTimerRef = useRef(null);
  const trackDragRef = useRef(false);
  const highlightTimerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const cursorRef = useRef(null);
  const swingTimerRef = useRef(null);
  const swingRafRef = useRef(null);
  const dismissTimerRef = useRef(null);
  const hasIntersectedRef = useRef(false);
  const pointerPosRef = useRef({ x: -200, y: -200 });
  const frozenMapRef = useRef({});
  const axeStateRef = useRef("hidden");

  const [frozenMap, setFrozenMap] = useState({});
  const [axeState, setAxeState] = useState("hidden"); // 'hidden' | 'resting' | 'equipped'
  const [axeShouldDrop, setAxeShouldDrop] = useState(true);
  const [axeDropX, setAxeDropX] = useState(200);
  const [axeNudgeTick, setAxeNudgeTick] = useState(0);
  const [isTouchEquip, setIsTouchEquip] = useState(false);
  const [pointerInSection, setPointerInSection] = useState(false);
  const [axeSwinging, setAxeSwinging] = useState(false);
  const [resetEpoch, setResetEpoch] = useState(0);
  const [spotlitSlug, setSpotlitSlug] = useState(null);
  const [scrollMetrics, setScrollMetrics] = useState({
    maxScroll: 0,
    thumbPct: 100,
    thumbOffsetPct: 0,
    atStart: true,
    atEnd: true,
    activeIndex: 0,
  });

  axeStateRef.current = axeState;

  const setAxeStateSync = useCallback((next) => {
    axeStateRef.current = next;
    setAxeState(next);
  }, []);

  const frozenCount = useMemo(
    () => Object.values(frozenMap).filter(Boolean).length,
    [frozenMap]
  );
  const anyFrozen = frozenCount > 0;
  const axeEquipped = axeState === "equipped";

  const triggerAxeSwing = useCallback(() => {
    if (swingTimerRef.current) window.clearTimeout(swingTimerRef.current);
    if (swingRafRef.current) cancelAnimationFrame(swingRafRef.current);
    setAxeSwinging(false);
    swingRafRef.current = requestAnimationFrame(() => {
      swingRafRef.current = null;
      setAxeSwinging(true);
      swingTimerRef.current = window.setTimeout(() => {
        setAxeSwinging(false);
        swingTimerRef.current = null;
      }, 205);
    });
  }, []);

  const handleFrozenChange = useCallback(
    (name, isFrozen, cardEl) => {
      const next = { ...frozenMapRef.current, [name]: isFrozen };
      frozenMapRef.current = next;
      const nextCount = Object.values(next).filter(Boolean).length;
      setFrozenMap(next);

      if (isFrozen && nextCount === 1 && axeStateRef.current === "hidden") {
        const secEl = sectionRef.current;
        if (secEl && cardEl) {
          const secRect = secEl.getBoundingClientRect();
          const cardRect = cardEl.getBoundingClientRect();
          const rawX = cardRect.left - secRect.left + cardRect.width / 2;
          const maxX = Math.max(56, secRect.width - 56);
          setAxeDropX(Math.min(maxX, Math.max(56, rawX)));
        } else if (secEl) {
          setAxeDropX(Math.max(56, secEl.getBoundingClientRect().width / 2));
        }
        if (dismissTimerRef.current) {
          window.clearTimeout(dismissTimerRef.current);
          dismissTimerRef.current = null;
        }
        setAxeShouldDrop(true);
        setAxeStateSync("resting");
      } else if (isFrozen && dismissTimerRef.current) {
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
    },
    [setAxeStateSync]
  );

  // Auto-dismiss axe cleanly once the last frozen portrait shatters
  useEffect(() => {
    if (frozenCount === 0 && axeState !== "hidden") {
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = window.setTimeout(() => {
        setAxeStateSync("hidden");
        setIsTouchEquip(false);
        setPointerInSection(false);
        dismissTimerRef.current = null;
      }, 220);
      return;
    }
    if (frozenCount > 0 && dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, [frozenCount, axeState, setAxeStateSync]);

  const handleEquipAxe = useCallback(
    (e, isTouch) => {
      playSubtleIceFoley(audioCtxRef, "axe_equip");
      trackEvent("Easter Egg Triggered", { egg: "about_ice_axe", action: "equipped", is_touch: Boolean(isTouch) });
      setIsTouchEquip(isTouch);
      setAxeStateSync("equipped");
      if (!isTouch) {
        pointerPosRef.current = { x: e.clientX, y: e.clientY };
        setPointerInSection(true);
        requestAnimationFrame(() => {
          if (cursorRef.current) {
            cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
          }
        });
      }
    },
    [setAxeStateSync]
  );

  const handleBareFrozenTap = useCallback(() => {
    if (axeState === "resting") {
      setAxeNudgeTick((t) => t + 1);
    }
  }, [axeState]);

  // Escape key returns equipped axe to the bottom border line
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && axeState === "equipped") {
        setAxeStateSync(anyFrozen ? "resting" : "hidden");
        setAxeShouldDrop(false);
        setIsTouchEquip(false);
        setPointerInSection(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [axeState, anyFrozen, setAxeStateSync]);

  // Window pointer tracking with generous margin around TeamSection so bottom-line pickup never flickers
  useEffect(() => {
    if (!axeEquipped || isTouchEquip) return;
    const onMove = (e) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      const sec = sectionRef.current;
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      const inside =
        e.clientX >= r.left - 16 &&
        e.clientX <= r.right + 16 &&
        e.clientY >= r.top - 28 &&
        e.clientY <= r.bottom + 28;
      setPointerInSection((prev) => (prev === inside ? prev : inside));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [axeEquipped, isTouchEquip]);

  // Visibility / window blur safety so axe cursor never lingers off-window
  useEffect(() => {
    const onHide = () => {
      setPointerInSection(false);
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("blur", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("blur", onHide);
    };
  }, []);

  // Reset cleanly when the user scrolls completely away from the Team section
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          hasIntersectedRef.current = true;
        } else if (hasIntersectedRef.current && (anyFrozen || axeState !== "hidden")) {
          if (dismissTimerRef.current) {
            window.clearTimeout(dismissTimerRef.current);
            dismissTimerRef.current = null;
          }
          frozenMapRef.current = {};
          setFrozenMap({});
          setAxeStateSync("hidden");
          setIsTouchEquip(false);
          setPointerInSection(false);
          setResetEpoch((n) => n + 1);
        }
      },
      { threshold: 0, rootMargin: "120px 0px 120px 0px" }
    );
    obs.observe(sec);
    return () => obs.disconnect();
  }, [anyFrozen, axeState, setAxeStateSync]);

  // Horizontal rail metrics sync (scrollbar thumb + Prev/Next enable state)
  const updateScrollMetrics = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const thumbPct =
      maxScroll <= 2 ? 100 : Math.max(22, (el.clientWidth / el.scrollWidth) * 100);
    const progress = maxScroll <= 2 ? 0 : Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    const thumbOffsetPct = progress * (100 - thumbPct);
    const activeIndex = Math.min(
      TEAM_MEMBERS.length - 1,
      Math.round(progress * (TEAM_MEMBERS.length - 1))
    );
    setScrollMetrics({
      maxScroll,
      thumbPct,
      thumbOffsetPct,
      atStart: el.scrollLeft <= 2,
      atEnd: maxScroll <= 2 || el.scrollLeft >= maxScroll - 2,
      activeIndex,
    });
  }, []);

  useEffect(() => {
    updateScrollMetrics();
    window.addEventListener("resize", updateScrollMetrics);
    return () => window.removeEventListener("resize", updateScrollMetrics);
  }, [updateScrollMetrics]);

  // Smooth Prev / Next scroll controls
  const scrollRailBy = (dir) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
    trackEvent("Team Carousel Scrolled", { direction: dir > 0 ? "next" : "prev" });
  };

  const scrollToMember = useCallback((slug) => {
    const rail = railRef.current;
    const node = cardNodesRef.current[slug];
    if (!rail || !node) return;
    const targetLeft =
      node.offsetLeft - Math.max(0, (rail.clientWidth - node.clientWidth) / 2);
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, []);

  // Desktop click-and-drag scrolling on the rail (ignores small clicks so 5-tap freeze still works)
  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current.active || !railRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      if (!dragRef.current.moved && Math.abs(dx) > 8) {
        dragRef.current.moved = true;
      }
      if (dragRef.current.moved) {
        railRef.current.scrollLeft = dragRef.current.startScroll - dx;
      }
    };
    const onUp = () => {
      if (!dragRef.current.active) return;
      const didMove = dragRef.current.moved;
      dragRef.current.active = false;
      dragRef.current.moved = false;
      if (didMove) {
        dragSuppressRef.current = true;
        if (dragSuppressTimerRef.current) window.clearTimeout(dragSuppressTimerRef.current);
        dragSuppressTimerRef.current = window.setTimeout(() => {
          dragSuppressRef.current = false;
          dragSuppressTimerRef.current = null;
        }, 90);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const handleRailPointerDown = (e) => {
    if (axeEquipped || e.pointerType !== "mouse" || e.button !== 0) return;
    if (e.target.closest("a, button")) return;
    if (!railRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: railRef.current.scrollLeft,
      moved: false,
    };
  };

  // Interactive scrollbar track click & drag
  const jumpRailFromTrackClientX = useCallback((clientX) => {
    const rail = railRef.current;
    const track = trackRef.current;
    if (!rail || !track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    rail.scrollLeft = ratio * maxScroll;
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!trackDragRef.current) return;
      jumpRailFromTrackClientX(e.clientX);
    };
    const onUp = () => {
      trackDragRef.current = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [jumpRailFromTrackClientX]);

  // Deep-link spotlight when visiting /about/<slug> or /about?person=<slug>
  useEffect(() => {
    if (!highlightedSlug) return;
    const isLeadership = TEAM_MEMBERS.some((m) => m.slug === highlightedSlug);
    const isIntern = SOFTWARE_INTERNS.some((m) => m.slug === highlightedSlug);
    if (!isLeadership && !isIntern) return;
    const timer = window.setTimeout(() => {
      if (isIntern) {
        cardNodesRef.current[highlightedSlug]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      } else {
        sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        scrollToMember(highlightedSlug);
      }
      setSpotlitSlug(highlightedSlug);
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = window.setTimeout(() => {
        setSpotlitSlug(null);
        highlightTimerRef.current = null;
      }, 2800);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [highlightedSlug, scrollToMember]);

  // Deep-link scroll when visiting /about/interns
  useEffect(() => {
    if (highlightedSlug || focusSection !== "interns") return;
    const timer = window.setTimeout(() => {
      internsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [focusSection, highlightedSlug]);

  // Unmount cleanup
  useEffect(() => {
    return () => {
      if (swingTimerRef.current) window.clearTimeout(swingTimerRef.current);
      if (swingRafRef.current) cancelAnimationFrame(swingRafRef.current);
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
      if (dragSuppressTimerRef.current) window.clearTimeout(dragSuppressTimerRef.current);
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleSectionClick = () => {
    if (axeEquipped && !isTouchEquip) {
      triggerAxeSwing();
    }
  };

  return (
    <section
      ref={sectionRef}
      onClick={handleSectionClick}
      className={`relative py-16 sm:py-24 bg-[#F6F4EF] border-b border-[#E5E1D8] font-sans ${
        axeEquipped && !isTouchEquip ? "andes-axe-cursor-active" : ""
      }`}
    >
      {/* Shared fractal hoarfrost grain filter (non-clipped for reliable cross-browser url(#...) lookup) */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
      >
        <defs>
          <filter id="andes-frost-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.045 0.045"
              numOctaves="5"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.84  0 0 0 0 0.95  0 0 0 0 1  0 0 0 0.62 -0.18"
            />
          </filter>
        </defs>
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
              The people behind Andes.
            </h2>
            <p className="text-sm sm:text-base text-[#526071]">
              Our leadership team in Pune running daily store operations, logistics, experience, and engineering.
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollRailBy(-1)}
              disabled={scrollMetrics.atStart}
              aria-label="Scroll team left"
              className="w-9 h-9 rounded-full bg-white border border-[#E5E1D8] text-[#081B33] hover:border-[#081B33]/40 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6FD8]/40"
            >
              <FaChevronLeft size={11} />
            </button>
            <button
              type="button"
              onClick={() => scrollRailBy(1)}
              disabled={scrollMetrics.atEnd}
              aria-label="Scroll team right"
              className="w-9 h-9 rounded-full bg-white border border-[#E5E1D8] text-[#081B33] hover:border-[#081B33]/40 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6FD8]/40"
            >
              <FaChevronRight size={11} />
            </button>
          </div>
        </div>

        {/* Horizontal showcase rail with vertical padding so 60fps shard physics never clip */}
        <div className="relative">
          <div
            ref={railRef}
            onScroll={updateScrollMetrics}
            onPointerDown={handleRailPointerDown}
            className={`overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pt-10 pb-14 -mt-10 -mb-14 px-1 -mx-1 ${
              axeEquipped ? "" : "cursor-grab active:cursor-grabbing"
            }`}
          >
            <div className="flex gap-5 sm:gap-7 pb-1">
              {TEAM_MEMBERS.map((member) => (
                <TeamIceCard
                  key={member.slug}
                  member={member}
                  audioCtxRef={audioCtxRef}
                  axeEquipped={axeEquipped}
                  isTouchEquip={isTouchEquip}
                  resetEpoch={resetEpoch}
                  highlighted={spotlitSlug === member.slug}
                  dragSuppressRef={dragSuppressRef}
                  cardWrapRef={(el) => {
                    if (el) cardNodesRef.current[member.slug] = el;
                  }}
                  onFrozenChange={handleFrozenChange}
                  onBareFrozenTap={handleBareFrozenTap}
                  onAxeSwing={triggerAxeSwing}
                />
              ))}
            </div>
          </div>

          {!scrollMetrics.atEnd && (
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute top-0 bottom-0 right-0 w-14 bg-gradient-to-l from-[#F6F4EF] to-transparent z-10"
            />
          )}
        </div>

        {/* Minimal draggable horizontal scrollbar */}
        {scrollMetrics.maxScroll > 2 && (
          <div className="relative z-10 mt-7">
            <div
              ref={trackRef}
              role="slider"
              aria-label="Team showcase scrollbar"
              aria-valuemin={1}
              aria-valuemax={TEAM_MEMBERS.length}
              aria-valuenow={scrollMetrics.activeIndex + 1}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") scrollRailBy(1);
                if (e.key === "ArrowLeft") scrollRailBy(-1);
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                trackDragRef.current = true;
                jumpRailFromTrackClientX(e.clientX);
              }}
              className="w-full h-5 flex items-center cursor-pointer select-none touch-none"
            >
              <div className="relative w-full h-1.5 rounded-full bg-[#E5E1D8] overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-[#081B33] transition-[width] duration-150"
                  style={{
                    width: `${scrollMetrics.thumbPct}%`,
                    left: `${scrollMetrics.thumbOffsetPct}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Software Interns tier */}
        <div
          ref={internsRef}
          id="interns"
          className="relative z-20 mt-14 sm:mt-16 pt-12 sm:pt-14 border-t border-[#E5E1D8]"
        >
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A6FD8]">
              Engineering
            </p>
            <h3
              onDoubleClick={() => {
                const shareUrl = "https://andes.co.in/about/interns";
                try {
                  window.history.replaceState(null, "", "/about/interns");
                } catch {
                  // ignore history errors
                }
                if (navigator.clipboard?.writeText) {
                  navigator.clipboard.writeText(shareUrl).catch(() => {});
                }
                trackEvent("Team Link Copied", { team_group: "interns", scope: "section" });
                toast.success("Copied link for Software Interns", { autoClose: 1800 });
              }}
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tracking-[-0.03em] select-none cursor-pointer"
            >
              Software Interns
            </h3>
            <p className="text-sm sm:text-base text-[#526071]">
              Building web, mobile, and store operations systems alongside our leadership team.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 sm:gap-7 mt-8 sm:mt-10">
            {SOFTWARE_INTERNS.map((member) => (
              <TeamIceCard
                key={member.slug}
                member={member}
                audioCtxRef={audioCtxRef}
                axeEquipped={axeEquipped}
                isTouchEquip={isTouchEquip}
                resetEpoch={resetEpoch}
                highlighted={spotlitSlug === member.slug}
                cardClassName="w-full max-w-[288px] sm:w-[264px] lg:w-[274px]"
                dragSuppressRef={dragSuppressRef}
                cardWrapRef={(el) => {
                  if (el) cardNodesRef.current[member.slug] = el;
                }}
                onFrozenChange={handleFrozenChange}
                onBareFrozenTap={handleBareFrozenTap}
                onAxeSwing={triggerAxeSwing}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Dropping physics alpine ice axe resting on the bottom divider line */}
      {axeState === "resting" && (
        <DroppedIceAxe
          dropX={axeDropX}
          shouldDrop={axeShouldDrop}
          nudgeTick={axeNudgeTick}
          audioCtxRef={audioCtxRef}
          onEquip={handleEquipAxe}
        />
      )}

      {/* Equipped desktop ice-axe cursor (pick tip anchored pixel-exact on pointer hotspot) */}
      {axeEquipped && !isTouchEquip && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className={`fixed top-0 left-0 pointer-events-none z-[140] will-change-transform transition-opacity duration-100 ${
            pointerInSection ? "opacity-100" : "opacity-0"
          }`}
          style={{
            transform: `translate3d(${pointerPosRef.current.x}px, ${pointerPosRef.current.y}px, 0)`,
          }}
        >
          <div
            className={axeSwinging ? "andes-axe-swing" : ""}
            style={{
              position: "relative",
              left: "-5px",
              top: "-10px",
              width: "56px",
              height: "56px",
              transformOrigin: "42px 42px",
            }}
          >
            <AlpineIceAxeSvg className="w-14 h-14 drop-shadow-[0_4px_10px_rgba(8,27,51,0.28)]" />
          </div>
        </div>
      )}
    </section>
  );
};

export default TeamSection;
