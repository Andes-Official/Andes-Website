import React, { useEffect, useRef } from 'react';
import { useHoliday } from '../../context/HolidayContext';
import { NY_CALIBRATION_PRESETS } from '../../services/appConfigService';

const MAX_BURSTS = 220;

/**
 * Pre-renders 5 crisp offscreen canvases once for luxury champagne-gold & pearl
 * New Year particles so the loop never calls ctx.shadowBlur per frame (60fps on mobile).
 */
const NY_SPRITE_PALETTES = {
  champagne_gold: {
    bokehMid: 'rgba(253, 230, 138, 0.52)',
    bokehOuter: 'rgba(217, 170, 56, 0.16)',
    starGlow: 'rgba(253, 224, 71, 0.45)',
    starCore: '#FDE68A',
    r1: ['#B4831D', '#FDE68A', '#FEF9C3', '#CA8A04'],
    r2: ['#E8DCC0', '#FFFDF7', '#F3E8CC'],
    r3: ['#0A6FD8', '#7DD3FC', '#0284C7'],
    bubbleStroke: '#EAB308',
    bubbleFill: 'rgba(255, 251, 235, 0.55)',
    mist: 'rgba(253, 246, 227, 0.36)',
  },
  sapphire_silver: {
    bokehMid: 'rgba(147, 197, 253, 0.52)',
    bokehOuter: 'rgba(59, 130, 246, 0.16)',
    starGlow: 'rgba(186, 230, 253, 0.5)',
    starCore: '#BAE6FD',
    r1: ['#94A3B8', '#F8FAFC', '#CBD5E1', '#64748B'],
    r2: ['#BFDBFE', '#EFF6FF', '#93C5FD'],
    r3: ['#1D4ED8', '#60A5FA', '#1E40AF'],
    bubbleStroke: '#93C5FD',
    bubbleFill: 'rgba(240, 249, 255, 0.6)',
    mist: 'rgba(224, 242, 254, 0.38)',
  },
  firework_carnival: {
    bokehMid: 'rgba(253, 224, 71, 0.5)',
    bokehOuter: 'rgba(244, 114, 182, 0.16)',
    starGlow: 'rgba(253, 224, 71, 0.48)',
    starCore: '#FDE047',
    r1: ['#CA8A04', '#FDE047', '#FEF9C3', '#F59E0B'],
    r2: ['#DB2777', '#F472B6', '#FBCFE8'],
    r3: ['#0891B2', '#67E8F9', '#34D399'],
    bubbleStroke: '#F472B6',
    bubbleFill: 'rgba(253, 242, 248, 0.5)',
    mist: 'rgba(253, 242, 248, 0.34)',
  },
};

function createNewYearSprites(styleKey = 'champagne_gold') {
  const pal = NY_SPRITE_PALETTES[styleKey] || NY_SPRITE_PALETTES.champagne_gold;
  const sprites = [];

  // 0: Soft glowing bokeh orb
  {
    const size = 28;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 253, 248, 0.96)');
    g.addColorStop(0.38, pal.bokehMid);
    g.addColorStop(0.75, pal.bokehOuter);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    sprites.push(c);
  }

  // 1: Delicate 4-point crisp diamond glint star
  {
    const size = 40;
    const half = size / 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, 'rgba(255, 253, 248, 0.95)');
    g.addColorStop(0.32, pal.starGlow);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    ctx.translate(half, half);
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 15 : 2.8;
      const a = (Math.PI / 4) * i;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.starCore;
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    sprites.push(c);
  }

  // 2: Primary metallic foil ribbon
  {
    const size = 24;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(4, 6, 20, 18);
    g.addColorStop(0, pal.r1[0]);
    g.addColorStop(0.42, pal.r1[1]);
    g.addColorStop(0.68, pal.r1[2]);
    g.addColorStop(1, pal.r1[3]);
    ctx.fillStyle = g;
    ctx.fillRect(3, 8, 18, 7);
    sprites.push(c);
  }

  // 3: Secondary foil ribbon
  {
    const size = 22;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(3, 6, 19, 16);
    g.addColorStop(0, pal.r2[0]);
    g.addColorStop(0.5, pal.r2[1]);
    g.addColorStop(1, pal.r2[2]);
    ctx.fillStyle = g;
    ctx.fillRect(4, 7, 14, 7);
    sprites.push(c);
  }

  // 4: Accent foil ribbon
  {
    const size = 22;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(3, 6, 19, 16);
    g.addColorStop(0, pal.r3[0]);
    g.addColorStop(0.55, pal.r3[1]);
    g.addColorStop(1, pal.r3[2]);
    ctx.fillStyle = g;
    ctx.fillRect(4, 7, 14, 7);
    sprites.push(c);
  }

  return sprites;
}

function makeFallingParticle(width, height, { randomY = false, sizeMul = 1, speedMul = 1 } = {}) {
  const z = 0.25 + Math.random() * 0.75;
  const r = Math.random();
  let spriteIdx = 2; // gold ribbon
  if (r > 0.88) spriteIdx = 4; // sparse sapphire accent (12%)
  else if (r > 0.64) spriteIdx = 1; // 4-point star
  else if (r > 0.42) spriteIdx = 3; // pearl ivory ribbon
  else if (r > 0.24) spriteIdx = 0; // bokeh orb

  const baseSize =
    (spriteIdx === 1
      ? 11 + z * 11
      : spriteIdx === 0
      ? 7 + z * 10
      : 8 + z * 8.5) * sizeMul;

  return {
    kind: 'fall',
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -18 - Math.random() * 80,
    z,
    vx: (Math.random() - 0.5) * 14 * z,
    vy: (spriteIdx === 0 ? 18 + Math.random() * 20 : 26 + Math.random() * 34) * (0.5 + z * 0.65) * speedMul,
    size: baseSize,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: (0.28 + Math.random() * 0.55) * z,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * (spriteIdx >= 2 ? 1.8 : 0.6),
    tilt: Math.random() * Math.PI * 2,
    tiltSpeed: (1.2 + Math.random() * 2.2) * (Math.random() > 0.5 ? 1 : -1),
    spriteIdx,
    alpha: spriteIdx === 1 ? 0.55 + z * 0.4 : 0.36 + z * 0.48,
  };
}

function makeBubbleParticle(width, height, { randomY = false, sizeMul = 1, speedMul = 1 } = {}) {
  const z = 0.25 + Math.random() * 0.65;
  return {
    kind: 'bubble',
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 10 + Math.random() * 50,
    z,
    vy: -(16 + Math.random() * 22) * (0.5 + z * 0.7) * speedMul,
    r: (1.5 + z * 2.8) * sizeMul,
    swayPhase: Math.random() * Math.PI * 2,
    alpha: 0.22 + z * 0.32,
  };
}

export default function NewYearSparklesCanvas() {
  const { isNewYear, flurryActive, newYearFeatures, nyDailyMix } = useHoliday();
  const active = isNewYear && newYearFeatures?.confettiSparkles !== false;
  const styleKey = newYearFeatures?.style || 'champagne_gold';
  const confettiScale = Math.max(0, Math.min(1, (nyDailyMix?.confettiPct ?? 100) / 100));
  const intensityKey = newYearFeatures?.intensity || 'normal';
  const preset = NY_CALIBRATION_PRESETS[intensityKey] || NY_CALIBRATION_PRESETS.normal;
  const rawCal = newYearFeatures?.calibration || preset;
  const cal = {
    confettiCount: typeof rawCal.confettiCount === 'number' ? rawCal.confettiCount : preset.confettiCount,
    mobileConfettiCount: typeof rawCal.mobileConfettiCount === 'number' ? rawCal.mobileConfettiCount : preset.mobileConfettiCount,
    bubblesCount: typeof rawCal.bubblesCount === 'number' ? rawCal.bubblesCount : preset.bubblesCount,
    speed: typeof rawCal.speed === 'number' ? rawCal.speed : preset.speed,
    size: typeof rawCal.size === 'number' ? rawCal.size : preset.size,
    sway: typeof rawCal.sway === 'number' ? rawCal.sway : preset.sway,
    opacity: typeof rawCal.opacity === 'number' ? rawCal.opacity : preset.opacity,
  };
  const calKey = `${confettiScale.toFixed(2)}|${cal.confettiCount}|${cal.mobileConfettiCount}|${cal.bubblesCount}|${cal.speed}|${cal.size}|${cal.sway}|${cal.opacity}`;
  const canvasRef = useRef(null);
  const flurryRef = useRef(flurryActive);

  useEffect(() => {
    flurryRef.current = flurryActive;
  }, [flurryActive]);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const pal = NY_SPRITE_PALETTES[styleKey] || NY_SPRITE_PALETTES.champagne_gold;
    const sprites = createNewYearSprites(styleKey);
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const getFallCount = () => {
      const target = (width >= 768 ? cal.confettiCount : cal.mobileConfettiCount) * confettiScale;
      if (target <= 0 || confettiScale <= 0) return 0;
      const base = prefersReduced ? Math.round(target * 0.35) : Math.round(target);
      return Math.max(confettiScale > 0 && !prefersReduced ? 1 : 0, base);
    };

    const getBubbleCount = () => {
      if (prefersReduced || cal.bubblesCount <= 0 || confettiScale <= 0) return 0;
      const target = (width >= 768 ? cal.bubblesCount : cal.bubblesCount * 0.55) * confettiScale;
      return Math.round(target);
    };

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

    const particles = [];
    for (let i = 0; i < getFallCount(); i++) {
      particles.push(makeFallingParticle(width, height, { randomY: true, sizeMul: cal.size, speedMul: cal.speed }));
    }
    const bubbles = [];
    for (let i = 0; i < getBubbleCount(); i++) {
      bubbles.push(makeBubbleParticle(width, height, { randomY: true, sizeMul: cal.size, speedMul: cal.speed }));
    }
    const burstPool = [];

    const spawnBurst = (x, y, count = 14) => {
      const clamped = Math.min(count, 40);
      for (let i = 0; i < clamped; i++) {
        if (burstPool.length >= MAX_BURSTS) burstPool.shift();
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 40 + Math.random() * 140;
        const roll = Math.random();
        const spriteIdx = roll > 0.52 ? 1 : roll > 0.25 ? 2 : roll > 0.08 ? 3 : 4;
        burstPool.push({
          x: x + (Math.random() - 0.5) * 22,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (25 + Math.random() * 45),
          size: spriteIdx === 1 ? 10 + Math.random() * 9 : 7 + Math.random() * 6,
          life: 0,
          maxLife: 0.78 + Math.random() * 0.42,
          spriteIdx,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 4.2,
        });
      }
    };

    const onFestiveBurst = (e) => {
      const d = e?.detail || {};
      if (typeof d.x === 'number' && typeof d.y === 'number') {
        spawnBurst(d.x, d.y, Number(d.count) || 14);
      }
    };

    let mouseBreezeTarget = 0;
    let mouseBreeze = 0;
    const onPointerMove = (e) => {
      const norm = (e.clientX / Math.max(1, width)) * 2 - 1;
      mouseBreezeTarget = norm * 18;
    };

    const hoverCooldowns = new WeakMap();
    const onMouseOver = (e) => {
      if (prefersReduced) return;
      const target =
        e.target && typeof e.target.closest === 'function'
          ? e.target.closest('[data-snow-pile]')
          : null;
      if (!target) return;
      const now = performance.now();
      const last = hoverCooldowns.get(target) || 0;
      if (now - last < 350) return;
      hoverCooldowns.set(target, now);
      const rect = target.getBoundingClientRect();
      if (rect.width < 20 || rect.top < 0 || rect.top > height) return;
      const bx = Math.max(
        rect.left + 12,
        Math.min(rect.right - 12, e.clientX || rect.left + rect.width / 2)
      );
      spawnBurst(bx, rect.top + 1, 5 + Math.floor(Math.random() * 3));
    };

    const onResize = () => {
      resize();
      const wantFall = getFallCount();
      while (particles.length < wantFall) {
        particles.push(makeFallingParticle(width, height, { randomY: true, sizeMul: cal.size, speedMul: cal.speed }));
      }
      if (particles.length > wantFall) particles.length = wantFall;
      const wantBub = getBubbleCount();
      while (bubbles.length < wantBub) {
        bubbles.push(makeBubbleParticle(width, height, { randomY: true, sizeMul: cal.size, speedMul: cal.speed }));
      }
      if (bubbles.length > wantBub) bubbles.length = wantBub;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mouseover', onMouseOver, { passive: true });
    window.addEventListener('andes:snow-puff', onFestiveBurst);

    let rafId = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const isFlurry = flurryRef.current;
      mouseBreeze += (mouseBreezeTarget - mouseBreeze) * Math.min(1, dt * 3);
      const wind =
        (Math.sin(elapsed * 0.4) * (isFlurry ? 30 : 10) + mouseBreeze) * cal.sway;

      ctx.clearRect(0, 0, width, height);

      // Background layer: slow rising champagne effervescence micro-bubbles
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.y += b.vy * dt;
        b.x += Math.sin(elapsed * 1.1 + b.swayPhase) * 10 * cal.sway * dt;
        if (b.y < -12) {
          Object.assign(b, makeBubbleParticle(width, height, { randomY: false, sizeMul: cal.size, speedMul: cal.speed }));
          continue;
        }
        ctx.globalAlpha = Math.min(1, b.alpha * cal.opacity);
        ctx.strokeStyle = pal.bubbleStroke;
        ctx.lineWidth = 0.85;
        ctx.fillStyle = pal.bubbleFill;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Main layer: drifting metallic confetti ribbons & crisp gold starlight
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const sway = Math.sin(elapsed * 1.2 + p.swayPhase) * p.swayAmp * 30 * cal.sway;
        const speedMul = isFlurry ? 1.55 : prefersReduced ? 0.55 : 1;

        p.x += (p.vx + wind * p.z + sway) * dt;
        p.y += p.vy * speedMul * dt;
        p.rot += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.x < -28) p.x = width + 24;
        else if (p.x > width + 28) p.x = -24;

        if (p.y > height + 26) {
          Object.assign(p, makeFallingParticle(width, height, { randomY: false, sizeMul: cal.size, speedMul: cal.speed }));
          continue;
        }

        const sprite = sprites[p.spriteIdx];
        const twinkle =
          p.spriteIdx === 1 ? 0.72 + 0.28 * Math.sin(elapsed * 3.4 + p.swayPhase) : 1;
        ctx.globalAlpha = Math.min(1, p.alpha * twinkle * cal.opacity);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.spriteIdx >= 2) {
          const scaleY = 0.3 + 0.7 * Math.abs(Math.cos(p.tilt));
          ctx.scale(1, scaleY);
        }
        ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      // Interactive sparkle / confetti bursts
      for (let i = burstPool.length - 1; i >= 0; i--) {
        const b = burstPool[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          burstPool.splice(i, 1);
          continue;
        }
        b.vy += 205 * dt;
        b.vx *= 0.972;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.rotSpeed * dt;
        const alpha = 1 - b.life / b.maxLife;
        const sprite = sprites[b.spriteIdx];
        ctx.globalAlpha = alpha * 0.96;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.drawImage(sprite, -b.size / 2, -b.size / 2, b.size, b.size);
        ctx.restore();
      }

      // Warm champagne mist along bottom 14px viewport edge
      ctx.globalAlpha = 1;
      const mist = ctx.createLinearGradient(0, height - 14, 0, height);
      mist.addColorStop(0, 'rgba(255, 255, 255, 0)');
      mist.addColorStop(1, pal.mist);
      ctx.fillStyle = mist;
      ctx.fillRect(0, height - 14, width, 14);

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (!document.hidden) lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mouseover', onMouseOver);
      window.removeEventListener('andes:snow-puff', onFestiveBurst);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [active, calKey, styleKey]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[115]"
    />
  );
}
