import React, { useEffect, useRef, useState } from 'react';
import { emitSnowPuff, useHoliday } from '../../context/HolidayContext';

const TOTAL_DURATION_S = 7.4;
const RISE_END_S = 1.1;
const CHARGE_START_S = 2.9;
const EXPLODE_AT_S = 3.5;
const FADE_START_S = 6.5;
const HINT_SHOW_S = 1.6;

const LAT_SEGMENTS = 14;
const LON_SEGMENTS = 24;
const TILT_X = (18 * Math.PI) / 180;
const COS_TILT = Math.cos(TILT_X);
const SIN_TILT = Math.sin(TILT_X);

const FIREWORK_WAVES = [
  { delay: 0.0, xFrac: 0.5, yFrac: 0.43, primary: '#FDE68A', secondary: '#FFFDF5', count: 52, speed: 1.15 },
  { delay: 0.28, xFrac: 0.26, yFrac: 0.28, primary: '#7CC4FF', secondary: '#FEF08A', count: 38, speed: 0.92 },
  { delay: 0.52, xFrac: 0.74, yFrac: 0.26, primary: '#FBCFE8', secondary: '#FDE68A', count: 38, speed: 0.95 },
  { delay: 0.92, xFrac: 0.19, yFrac: 0.56, primary: '#F59E0B', secondary: '#FFFBEB', count: 34, speed: 0.85 },
  { delay: 1.18, xFrac: 0.81, yFrac: 0.52, primary: '#FFFDF5', secondary: '#7DD3FC', count: 34, speed: 0.88 },
  { delay: 1.6, xFrac: 0.36, yFrac: 0.2, primary: '#FDE68A', secondary: '#FDA4AF', count: 40, speed: 0.96 },
  { delay: 1.92, xFrac: 0.64, yFrac: 0.22, primary: '#93C5FD', secondary: '#FEF08A', count: 40, speed: 0.98 },
];

function easeOutBack(t) {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function rotatePoint(p, rotY) {
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const y1 = p.y;
  const y2 = y1 * COS_TILT - z1 * SIN_TILT;
  const z2 = y1 * SIN_TILT + z1 * COS_TILT;
  return { x: x1, y: y2, z: z2 };
}

function buildFacets() {
  const facets = [];
  for (let i = 0; i < LAT_SEGMENTS; i++) {
    const phi0 = (Math.PI * i) / LAT_SEGMENTS - Math.PI / 2;
    const phi1 = (Math.PI * (i + 1)) / LAT_SEGMENTS - Math.PI / 2;
    for (let j = 0; j < LON_SEGMENTS; j++) {
      const th0 = (Math.PI * 2 * j) / LON_SEGMENTS;
      const th1 = (Math.PI * 2 * (j + 1)) / LON_SEGMENTS;
      const v0 = { x: Math.cos(phi0) * Math.cos(th0), y: Math.sin(phi0), z: Math.cos(phi0) * Math.sin(th0) };
      const v1 = { x: Math.cos(phi0) * Math.cos(th1), y: Math.sin(phi0), z: Math.cos(phi0) * Math.sin(th1) };
      const v2 = { x: Math.cos(phi1) * Math.cos(th1), y: Math.sin(phi1), z: Math.cos(phi1) * Math.sin(th1) };
      const v3 = { x: Math.cos(phi1) * Math.cos(th0), y: Math.sin(phi1), z: Math.cos(phi1) * Math.sin(th0) };
      const cx = (v0.x + v1.x + v2.x + v3.x) * 0.25;
      const cy = (v0.y + v1.y + v2.y + v3.y) * 0.25;
      const cz = (v0.z + v1.z + v2.z + v3.z) * 0.25;
      const cl = Math.hypot(cx, cy, cz) || 1;
      const nx = cx / cl;
      const ny = cy / cl;
      const nz = cz / cl;
      const band = (i + j) % 5 === 0 ? 'sapphire' : (i + j) % 3 === 0 ? 'pearl' : 'gold';
      facets.push({
        verts: [v0, v1, v2, v3],
        center: { x: cx, y: cy, z: cz },
        normal: { x: nx, y: ny, z: nz },
        band,
        // Scatter vector seeded once for shatter explosion
        dir: {
          x: nx + (Math.random() - 0.5) * 0.55,
          y: ny + (Math.random() - 0.5) * 0.55,
          z: nz + (Math.random() - 0.5) * 0.55,
        },
        speed: 190 + Math.random() * 290,
        spinX: (Math.random() - 0.5) * 8,
        spinY: (Math.random() - 0.5) * 8,
        sparkPhase: Math.random() * Math.PI * 2,
      });
    }
  }
  return facets;
}

function buildOrbiters(count = 44) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      angle: (Math.PI * 2 * i) / count + Math.random() * 0.2,
      speed: (0.75 + Math.random() * 0.65) * (i % 3 === 0 ? -1 : 1),
      radiusMul: 1.24 + Math.random() * 0.52,
      tilt: (Math.random() - 0.5) * 1.15,
      size: 1.3 + Math.random() * 2.2,
      color: i % 5 === 0 ? '#7CC4FF' : i % 3 === 0 ? '#FFFDF5' : '#FDE68A',
      twinkle: Math.random() * Math.PI * 2,
    });
  }
  return out;
}

function drawRing3D(ctx, cx, cy, R, fov, rotY, planeTilt, alpha, strokeStyle, lineWidth) {
  const steps = 64;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  const cp = Math.cos(planeTilt);
  const sp = Math.sin(planeTilt);
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * 2 * i) / steps;
    const bx = Math.cos(a);
    const bz = Math.sin(a);
    const py = bz * sp;
    const pz = bz * cp;
    const rp = rotatePoint({ x: bx, y: py, z: pz }, rotY);
    const scale = fov / (fov + rp.z * R);
    const sx = cx + rp.x * R * scale;
    const sy = cy + rp.y * R * scale;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Full-screen 3D faceted crystal New Year 2027 globe Easter egg.
 * Triggered by tapping the interactive Andes logo 10 times during New Year mode
 * (`andes:new-year-globe`). Idles at 0% CPU until invoked.
 */
const GLOBE_STYLES = {
  champagne_gold: {
    ringA: '#FDE68A',
    ringB: '#7CC4FF',
    pillStroke: 'rgba(253, 230, 138, 0.78)',
    pillText: '#FFF7D6',
    headline: ['#FFFDF5', '#FDE68A', '#F59E0B'],
    eyebrow: '#FDE68A',
    orbiter: (i) => (i % 5 === 0 ? '#7CC4FF' : i % 3 === 0 ? '#FFFDF5' : '#FDE68A'),
    facet: (band, k, r, spec, ct) =>
      band === 'sapphire'
        ? [58 + k * 120 + r * 70 + spec * 180, 125 + k * 95 + r * 90 + spec * 130, 195 + k * 50 + r * 60 + spec * 60]
        : band === 'pearl'
        ? [150 + k * 85 + spec * 40 + ct * 40, 138 + k * 88 + spec * 40 + ct * 40, 115 + k * 95 + r * 30 + spec * 50]
        : [138 + k * 105 + spec * 40 + ct * 50, 102 + k * 108 + spec * 55 + ct * 50, 28 + k * 76 + r * 30 + spec * 120],
    shard: (b) => (b === 'sapphire' ? '#7CC4FF' : b === 'pearl' ? '#FFFDF5' : '#FDE68A'),
    waves: FIREWORK_WAVES,
  },
  sapphire_silver: {
    ringA: '#93C5FD',
    ringB: '#E2E8F0',
    pillStroke: 'rgba(147, 197, 253, 0.85)',
    pillText: '#F8FAFC',
    headline: ['#FFFFFF', '#BFDBFE', '#60A5FA'],
    eyebrow: '#BAE6FD',
    orbiter: (i) => (i % 5 === 0 ? '#60A5FA' : i % 3 === 0 ? '#FFFFFF' : '#CBD5E1'),
    facet: (band, k, r, spec, ct) =>
      band === 'sapphire'
        ? [35 + k * 90 + r * 65 + spec * 140, 100 + k * 115 + r * 85 + spec * 120, 195 + k * 55 + r * 55 + spec * 60]
        : band === 'pearl'
        ? [145 + k * 90 + spec * 40 + ct * 45, 160 + k * 85 + spec * 40 + ct * 45, 185 + k * 65 + r * 35 + spec * 50]
        : [90 + k * 110 + spec * 45 + ct * 45, 120 + k * 100 + spec * 50 + ct * 45, 165 + k * 80 + r * 40 + spec * 60],
    shard: (b) => (b === 'sapphire' ? '#60A5FA' : b === 'pearl' ? '#FFFFFF' : '#CBD5E1'),
    waves: FIREWORK_WAVES.map((w, i) => ({
      ...w,
      primary: ['#BAE6FD', '#F8FAFC', '#60A5FA', '#E2E8F0', '#93C5FD', '#7DD3FC', '#FFFFFF'][i % 7],
      secondary: ['#FFFFFF', '#93C5FD', '#CBD5E1'][i % 3],
    })),
  },
  firework_carnival: {
    ringA: '#F472B6',
    ringB: '#67E8F9',
    pillStroke: 'rgba(244, 114, 182, 0.85)',
    pillText: '#FEF08A',
    headline: ['#FDE047', '#FBCFE8', '#67E8F9'],
    eyebrow: '#F9A8D4',
    orbiter: (i) => (i % 4 === 0 ? '#67E8F9' : i % 3 === 0 ? '#F472B6' : '#FDE047'),
    facet: (band, k, r, spec, ct) =>
      band === 'sapphire'
        ? [35 + k * 80 + r * 70 + spec * 120, 155 + k * 85 + r * 80 + spec * 110, 195 + k * 55 + r * 55 + spec * 60]
        : band === 'pearl'
        ? [170 + k * 75 + spec * 40 + ct * 40, 75 + k * 90 + spec * 40 + ct * 40, 130 + k * 90 + r * 40 + spec * 50]
        : [155 + k * 90 + spec * 40 + ct * 50, 115 + k * 105 + spec * 50 + ct * 50, 30 + k * 70 + r * 40 + spec * 120],
    shard: (b) => (b === 'sapphire' ? '#67E8F9' : b === 'pearl' ? '#F472B6' : '#FDE047'),
    waves: FIREWORK_WAVES.map((w, i) => ({
      ...w,
      primary: ['#FDE047', '#F472B6', '#67E8F9', '#34D399', '#FBBF24', '#FB7185', '#7DD3FC'][i % 7],
      secondary: ['#FFFBEB', '#FDE047', '#FBCFE8'][i % 3],
    })),
  },
};

export default function NewYearGlobeEasterEgg() {
  const { isNewYear, newYearFeatures } = useHoliday();
  const enabled = isNewYear && newYearFeatures?.logoCrown !== false;
  const nyStyle = newYearFeatures?.style || 'champagne_gold';
  const [runKey, setRunKey] = useState(0);
  const [reducedStatic, setReducedStatic] = useState(false);
  const canvasRef = useRef(null);
  const runningRef = useRef(false);
  const closeRef = useRef(() => {});

  const closeOverlay = () => {
    runningRef.current = false;
    setRunKey(0);
    setReducedStatic(false);
  };
  closeRef.current = closeOverlay;

  useEffect(() => {
    if (!enabled) {
      closeRef.current();
      return undefined;
    }
    const onTrigger = () => {
      if (runningRef.current) return;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      runningRef.current = true;
      setReducedStatic(Boolean(prefersReduced));
      setRunKey((k) => k + 1);
    };
    window.addEventListener('andes:new-year-globe', onTrigger);
    return () => {
      window.removeEventListener('andes:new-year-globe', onTrigger);
    };
  }, [enabled]);

  useEffect(() => {
    if (runKey === 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [runKey]);

  // Static accessible fallback for prefers-reduced-motion
  useEffect(() => {
    if (runKey === 0 || !reducedStatic) return undefined;
    const t = window.setTimeout(() => closeRef.current(), 3600);
    return () => window.clearTimeout(t);
  }, [runKey, reducedStatic, nyStyle]);

  // Main 60fps 3D crystal globe + fireworks explosion renderer
  useEffect(() => {
    if (runKey === 0 || reducedStatic) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const gStyle = GLOBE_STYLES[nyStyle] || GLOBE_STYLES.champagne_gold;
    const facets = buildFacets();
    const orbiters = buildOrbiters(46).map((o, i) => ({ ...o, color: gStyle.orbiter(i) }));
    const shards = [];
    const sparks = [];
    const firedWaves = new Set();
    let exploded = false;

    const spawnFirework = (cx, cy, primary, secondary, count, speedMul) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (65 + Math.random() * 195) * speedMul;
        const useSecondary = i % 3 === 0;
        const useStrobe = i % 7 === 0;
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: useSecondary ? secondary : primary,
          life: 0,
          maxLife: 1.15 + Math.random() * 0.95,
          size: useStrobe ? 2.4 + Math.random() * 1.1 : 1.5 + Math.random() * 1.4,
          twinkle: Math.random() * Math.PI * 2,
          strobe: useStrobe,
        });
      }
      // Bright inner chrysanthemum ring
      const innerCount = Math.round(count * 0.45);
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount + Math.random() * 0.2;
        const speed = (30 + Math.random() * 75) * speedMul;
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: '#FFFDF5',
          life: 0,
          maxLife: 0.8 + Math.random() * 0.45,
          size: 1.4 + Math.random() * 0.9,
          twinkle: Math.random() * Math.PI * 2,
          strobe: false,
        });
      }
    };

    let rafId = null;
    let last = performance.now();
    let elapsed = 0;
    let rotY = 0;

    // Dual lighting directions (warm champagne key + cool alpine sapphire rim)
    const keyL = { x: -0.45, y: -0.58, z: -0.68 };
    const rimL = { x: 0.65, y: 0.28, z: -0.7 };

    const frame = (now) => {
      if (!runningRef.current) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      elapsed += dt;

      if (elapsed >= TOTAL_DURATION_S) {
        closeRef.current();
        return;
      }

      const globalFade =
        elapsed < 0.28
          ? elapsed / 0.28
          : elapsed > FADE_START_S
          ? Math.max(0, 1 - (elapsed - FADE_START_S) / (TOTAL_DURATION_S - FADE_START_S))
          : 1;

      const baseR = Math.min(132, Math.max(76, Math.min(width, height) * 0.165));
      const fov = baseR * 4.2;
      const cx = width * 0.5;
      const targetCy = height * 0.44;
      const startCy = height * 0.78;

      const riseT = Math.min(1, elapsed / RISE_END_S);
      const cy = elapsed < RISE_END_S ? startCy + (targetCy - startCy) * easeOutBack(riseT) : targetCy;

      // Spin speeds up dramatically during charge phase
      let spinSpeed = 1.05;
      let chargeT = 0;
      if (elapsed >= CHARGE_START_S && elapsed < EXPLODE_AT_S) {
        chargeT = (elapsed - CHARGE_START_S) / (EXPLODE_AT_S - CHARGE_START_S);
        spinSpeed = 1.05 + easeInOutQuad(chargeT) * 11.5;
      }
      rotY += spinSpeed * dt;

      const R =
        elapsed < RISE_END_S
          ? baseR * (0.48 + 0.52 * easeOutBack(riseT))
          : elapsed >= CHARGE_START_S && elapsed < EXPLODE_AT_S
          ? baseR * (1 + chargeT * 0.14 + Math.sin(elapsed * 42) * chargeT * 0.025)
          : baseR;

      // Trigger shatter + shockwave + first burst exactly at EXPLODE_AT_S
      if (!exploded && elapsed >= EXPLODE_AT_S) {
        exploded = true;
        for (let i = 0; i < facets.length; i++) {
          const f = facets[i];
          const rc = rotatePoint(f.center, rotY);
          const scale = fov / (fov + rc.z * R);
          const rd = rotatePoint(f.dir, rotY);
          const spd = f.speed * (0.85 + Math.random() * 0.45);
          shards.push({
            x: cx + rc.x * R * scale,
            y: targetCy + rc.y * R * scale,
            vx: rd.x * spd * 1.15,
            vy: rd.y * spd * 1.15 - 38,
            size: Math.max(4, R * 0.135 * (0.7 + Math.random() * 0.6) * scale),
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 11,
            tilt: Math.random() * Math.PI * 2,
            tiltSpeed: (3 + Math.random() * 5) * (Math.random() > 0.5 ? 1 : -1),
            band: f.band,
            life: 0,
            maxLife: 1.55 + Math.random() * 1.05,
          });
        }
        emitSnowPuff(cx, targetCy, 26);
        emitSnowPuff(cx - baseR * 0.9, targetCy - 20, 14);
        emitSnowPuff(cx + baseR * 0.9, targetCy - 20, 14);
      }

      if (exploded) {
        const expElapsed = elapsed - EXPLODE_AT_S;
        for (let w = 0; w < gStyle.waves.length; w++) {
          if (firedWaves.has(w)) continue;
          const wave = gStyle.waves[w];
          if (expElapsed >= wave.delay) {
            firedWaves.add(w);
            spawnFirework(
              width * wave.xFrac,
              height * wave.yFrac,
              wave.primary,
              wave.secondary,
              wave.count,
              wave.speed
            );
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Midnight indigo radial backdrop vignette
      ctx.save();
      ctx.globalAlpha = globalFade * 0.88;
      const bg = ctx.createRadialGradient(cx, targetCy, R * 0.25, cx, targetCy, Math.max(width, height) * 0.78);
      bg.addColorStop(0, 'rgba(19, 39, 77, 0.92)');
      bg.addColorStop(0.45, 'rgba(8, 22, 46, 0.94)');
      bg.addColorStop(1, 'rgba(3, 10, 24, 0.97)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Draw globe before explosion
      if (!exploded) {
        // Soft ambient radial golden aura behind globe
        const auraR = R * (1.85 + chargeT * 0.75);
        const aura = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, auraR);
        aura.addColorStop(0, `rgba(253, 230, 138, ${0.42 + chargeT * 0.35})`);
        aura.addColorStop(0.45, `rgba(217, 170, 56, ${0.18 + chargeT * 0.18})`);
        aura.addColorStop(1, 'rgba(124, 196, 255, 0)');
        ctx.globalAlpha = globalFade;
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
        ctx.fill();

        // Charge phase radial golden rays leaking from core
        if (chargeT > 0.05) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.globalAlpha = globalFade * chargeT * 0.65;
          const rayCount = 12;
          for (let i = 0; i < rayCount; i++) {
            const a = (Math.PI * 2 * i) / rayCount + elapsed * 1.4;
            const len = R * (1.35 + chargeT * 1.45 + 0.2 * Math.sin(elapsed * 20 + i));
            const rg = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
            rg.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
            rg.addColorStop(0.55, 'rgba(253, 230, 138, 0.38)');
            rg.addColorStop(1, 'rgba(253, 230, 138, 0)');
            ctx.strokeStyle = rg;
            ctx.lineWidth = 2 + chargeT * 2.5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Split orbiting stardust behind (z > 0) and in front (z <= 0)
        const backOrbiters = [];
        const frontOrbiters = [];
        for (let i = 0; i < orbiters.length; i++) {
          const o = orbiters[i];
          const a = o.angle + elapsed * o.speed * (1 + chargeT * 2.4);
          const ox = Math.cos(a) * o.radiusMul;
          const oz = Math.sin(a) * o.radiusMul;
          const oy = Math.sin(a + o.tilt) * 0.48 * o.radiusMul;
          const scale = fov / (fov + oz * R);
          const item = {
            x: cx + ox * R * scale,
            y: cy + oy * R * scale,
            r: o.size * scale,
            color: o.color,
            alpha: (0.55 + 0.45 * Math.sin(elapsed * 4.5 + o.twinkle)) * globalFade,
          };
          if (oz > 0) backOrbiters.push(item);
          else frontOrbiters.push(item);
        }

        for (let i = 0; i < backOrbiters.length; i++) {
          const b = backOrbiters[i];
          ctx.globalAlpha = b.alpha * 0.65;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Depth-sorted 3D tilted rings behind/around globe
        drawRing3D(ctx, cx, cy, R * 1.15, fov, rotY * 0.7, 0.42, globalFade * (0.48 + chargeT * 0.3), gStyle.ringA, 1.4);
        drawRing3D(ctx, cx, cy, R * 1.07, fov, -rotY * 0.5, -0.58, globalFade * 0.36, gStyle.ringB, 1.0);

        // Project & sort 336 crystal facets back-to-front
        const drawList = [];
        for (let i = 0; i < facets.length; i++) {
          const f = facets[i];
          const rn = rotatePoint(f.normal, rotY);
          // Back-face cull for crisp solid crystal sphere
          if (rn.z > 0.12) continue;
          const pts = new Array(4);
          let avgZ = 0;
          for (let k = 0; k < 4; k++) {
            const rp = rotatePoint(f.verts[k], rotY);
            avgZ += rp.z;
            const sc = fov / (fov + rp.z * R);
            pts[k] = { x: cx + rp.x * R * sc, y: cy + rp.y * R * sc };
          }
          avgZ *= 0.25;
          const dotKey = Math.max(0, -(rn.x * keyL.x + rn.y * keyL.y + rn.z * keyL.z));
          const dotRim = Math.max(0, -(rn.x * rimL.x + rn.y * rimL.y + rn.z * rimL.z));
          const spec = Math.pow(Math.max(0, -rn.z * 0.72 + dotKey * 0.5), 10);
          const glint = 0.5 + 0.5 * Math.sin(elapsed * 5.2 + f.sparkPhase);
          drawList.push({ pts, avgZ, dotKey, dotRim, spec, glint, band: f.band });
        }
        drawList.sort((a, b) => b.avgZ - a.avgZ);

        ctx.save();
        ctx.globalAlpha = globalFade;
        for (let i = 0; i < drawList.length; i++) {
          const d = drawList[i];
          let [r, g, b] = gStyle.facet(d.band, d.dotKey, d.dotRim, d.spec, chargeT).map(Math.round);
          // Bright diamond twinkle on random front-facing facets
          if (d.glint > 0.94 && d.dotKey > 0.45) {
            r = Math.min(255, r + 60);
            g = Math.min(255, g + 60);
            b = Math.min(255, b + 55);
          }
          ctx.fillStyle = `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${0.88 + chargeT * 0.12})`;
          ctx.strokeStyle = `rgba(255, 249, 219, ${0.22 + d.spec * 0.45 + chargeT * 0.2})`;
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(d.pts[0].x, d.pts[0].y);
          ctx.lineTo(d.pts[1].x, d.pts[1].y);
          ctx.lineTo(d.pts[2].x, d.pts[2].y);
          ctx.lineTo(d.pts[3].x, d.pts[3].y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // Crisp glowing 2027 crest centered on the crystal ball
        ctx.save();
        ctx.globalAlpha = globalFade * (0.94 - chargeT * 0.25);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const pillW = Math.max(76, R * 0.88);
        const pillH = Math.max(32, R * 0.36);
        ctx.fillStyle = 'rgba(8, 22, 46, 0.66)';
        ctx.strokeStyle = gStyle.pillStroke;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = `800 ${Math.round(R * 0.24)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
        ctx.fillStyle = gStyle.pillText;
        ctx.fillText('2027', cx, cy + 1);
        ctx.restore();

        // Charge core bright white flash right before shatter
        if (chargeT > 0.35) {
          const flashT = (chargeT - 0.35) / 0.65;
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * (0.6 + flashT * 1.1));
          fg.addColorStop(0, `rgba(255, 255, 255, ${flashT * 0.92})`);
          fg.addColorStop(0.5, `rgba(253, 230, 138, ${flashT * 0.45})`);
          fg.addColorStop(1, 'rgba(253, 230, 138, 0)');
          ctx.globalAlpha = globalFade;
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(cx, cy, R * (0.6 + flashT * 1.1), 0, Math.PI * 2);
          ctx.fill();
        }

        // Front orbiting stardust
        for (let i = 0; i < frontOrbiters.length; i++) {
          const f = frontOrbiters[i];
          ctx.globalAlpha = f.alpha;
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Post-explosion golden shockwave ring + burst flash
        const expT = elapsed - EXPLODE_AT_S;
        if (expT < 0.72) {
          const p = expT / 0.72;
          const ringR = R * 0.45 + easeOutCubic(p) * Math.min(width, height) * 0.62;
          ctx.save();
          ctx.globalAlpha = globalFade * (1 - p) * 0.85;
          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = Math.max(1.5, 9 * (1 - p));
          ctx.beginPath();
          ctx.arc(cx, targetCy, ringR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#FFFDF5';
          ctx.lineWidth = Math.max(1, 3 * (1 - p));
          ctx.beginPath();
          ctx.arc(cx, targetCy, ringR * 0.76, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (expT < 0.25) {
          const fp = 1 - expT / 0.25;
          ctx.save();
          ctx.globalAlpha = fp * 0.52;
          ctx.fillStyle = '#FFFBEB';
          ctx.fillRect(0, 0, width, height);
          ctx.restore();
        }

        // Shattered 3D tumbling crystal facets
        for (let i = shards.length - 1; i >= 0; i--) {
          const s = shards[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            shards.splice(i, 1);
            continue;
          }
          s.vx *= 0.968;
          s.vy = s.vy * 0.968 + 150 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += s.rotSpeed * dt;
          s.tilt += s.tiltSpeed * dt;

          const alpha = (1 - s.life / s.maxLife) * globalFade;
          const scY = 0.25 + 0.75 * Math.abs(Math.cos(s.tilt));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.scale(1, scY);
          ctx.fillStyle = gStyle.shard(s.band);
          ctx.strokeStyle = gStyle.ringA;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * 0.72, 0);
          ctx.lineTo(0, s.size);
          ctx.lineTo(-s.size * 0.72, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Multi-wave chrysanthemum fireworks sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.px = sp.x;
          sp.py = sp.y;
          sp.vx *= 0.965;
          sp.vy = sp.vy * 0.965 + 78 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;

          const fade = Math.max(0, 1 - sp.life / sp.maxLife);
          const tw =
            sp.strobe && fade < 0.7
              ? 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 26 + sp.twinkle))
              : fade < 0.4
              ? 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 20 + sp.twinkle))
              : 1;
          ctx.globalAlpha = fade * tw * globalFade;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = sp.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.px, sp.py);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
        }
      }

      // Typography overlay painted smoothly in canvas so 60fps never forces React re-renders
      if (elapsed >= RISE_END_S - 0.1) {
        const textInT = Math.min(1, (elapsed - (RISE_END_S - 0.1)) / 0.55);
        const textAlpha = easeOutCubic(textInT) * globalFade;
        const textY = exploded ? targetCy + (easeOutCubic(Math.min(1, (elapsed - EXPLODE_AT_S) / 0.55)) * -10) : targetCy + R + 48;

        ctx.save();
        ctx.globalAlpha = textAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const headlineSize = Math.min(54, Math.max(28, width * 0.056));
        ctx.font = `700 ${Math.round(Math.max(10.5, headlineSize * 0.24))}px "DM Sans", sans-serif`;
        ctx.fillStyle = gStyle.eyebrow;
        ctx.fillText('✦  ANDES WISHES YOU  ✦', cx, textY - headlineSize * 0.78);

        ctx.font = `800 ${Math.round(headlineSize)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
        const tg = ctx.createLinearGradient(cx - 210, textY - 24, cx + 210, textY + 24);
        tg.addColorStop(0, gStyle.headline[0]);
        tg.addColorStop(0.5, gStyle.headline[1]);
        tg.addColorStop(1, gStyle.headline[2]);
        ctx.fillStyle = tg;
        ctx.fillText('Happy New Year 2027!', cx, textY);

        ctx.font = `500 ${Math.round(Math.min(18, Math.max(13, width * 0.022)))}px "DM Sans", sans-serif`;
        ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
        ctx.fillText('Fresh starts, crisp fits, and a brilliant year ahead.', cx, textY + headlineSize * 0.76);
        ctx.restore();
      }

      // Subtle dismiss hint
      if (elapsed >= HINT_SHOW_S) {
        const hintT = Math.min(1, (elapsed - HINT_SHOW_S) / 0.45);
        ctx.save();
        ctx.globalAlpha = hintT * globalFade * 0.55;
        ctx.textAlign = 'center';
        ctx.font = '500 11px "DM Sans", sans-serif';
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText('Tap anywhere to close', cx, height - 28);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [runKey, reducedStatic, nyStyle]);

  if (!enabled || runKey === 0) return null;

  if (reducedStatic) {
    return (
      <div
        role="dialog"
        aria-label="Happy New Year 2027"
        onClick={closeOverlay}
        className="fixed inset-0 z-[220] flex flex-col items-center justify-center bg-[#061325]/92 backdrop-blur-sm px-6 text-center cursor-pointer"
      >
        <div className="w-28 h-28 rounded-full border border-amber-200/70 bg-gradient-to-br from-[#FFF7D6] via-[#D4AF37] to-[#0E315F] shadow-[0_0_50px_rgba(253,230,138,0.45)] flex items-center justify-center mb-6">
          <span className="font-display font-extrabold text-2xl text-[#081B33] tracking-wider">2027</span>
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-200 mb-2">
          ✦ Andes wishes you ✦
        </p>
        <h2 className="font-display font-extrabold text-3xl sm:text-5xl bg-gradient-to-r from-[#FFFDF5] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent">
          Happy New Year 2027!
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-slate-200">
          Fresh starts, crisp fits, and a brilliant year ahead.
        </p>
        <span className="mt-8 text-[11px] text-slate-400">Tap anywhere to close</span>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Happy New Year 2027 celebration"
      onClick={closeOverlay}
      className="fixed inset-0 z-[220] backdrop-blur-[4px] cursor-pointer"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
