import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useHoliday } from '../../context/HolidayContext';
import { SNOW_CALIBRATION_PRESETS } from '../../services/appConfigService';

const MAX_SETTLED = 160;
const MAX_PUFFS = 220;

/**
 * Pre-renders 4 crisp offscreen canvases once so the animation loop never
 * calls ctx.shadowBlur per frame (stays silky 60fps on mobile).
 */
function createSnowSprites() {
  const sprites = [];

  // 0: Soft distant powder dot
  {
    const size = 24;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    g.addColorStop(0.55, 'rgba(235, 246, 255, 0.55)');
    g.addColorStop(1, 'rgba(210, 236, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    sprites.push(c);
  }

  // 1: Mid-ground glowing snow pellet (white core + pale #BAE6FD outer halo)
  {
    const size = 32;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.35, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.62, 'rgba(186, 230, 253, 0.45)');
    g.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    sprites.push(c);
  }

  // 2: Intricate 6-pointed geometric frost crystal
  {
    const size = 48;
    const half = size / 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const glow = ctx.createRadialGradient(half, half, 0, half, half, half);
    glow.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
    glow.addColorStop(0.55, 'rgba(186, 230, 253, 0.14)');
    glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    ctx.translate(half, half);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * i);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -17);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4.5, -10.5);
      ctx.lineTo(0, -6.5);
      ctx.lineTo(4.5, -10.5);
      ctx.moveTo(-3.8, -14.8);
      ctx.lineTo(0, -11.4);
      ctx.lineTo(3.8, -14.8);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
    sprites.push(c);
  }

  // 3: Tiny golden-white festive sparkle star
  {
    const size = 36;
    const half = size / 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, 'rgba(255, 252, 235, 1)');
    g.addColorStop(0.32, 'rgba(254, 240, 138, 0.65)');
    g.addColorStop(0.68, 'rgba(224, 242, 254, 0.16)');
    g.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(half, half, half, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(half, half);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 12 : 2.6;
      const a = (Math.PI / 4) * i;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    sprites.push(c);
  }

  return sprites;
}

function makeFlake(width, height, { randomY = false, extraFlurry = false, sizeMul = 1, speedMul = 1 } = {}) {
  const z = 0.25 + Math.random() * 0.75;
  const r = Math.random();
  let spriteIdx = 0;
  if (r > 0.94) spriteIdx = 3;
  else if (r > 0.76) spriteIdx = 2;
  else if (r > 0.36) spriteIdx = 1;

  const baseSize =
    (spriteIdx === 2
      ? 11 + z * 13
      : spriteIdx === 3
      ? 10 + z * 10
      : spriteIdx === 1
      ? 6 + z * 9
      : 4 + z * 6.5) * sizeMul;

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -18 - Math.random() * 90,
    z,
    vx: (Math.random() - 0.5) * (extraFlurry ? 42 : 16) * z,
    vy: (extraFlurry ? 95 + Math.random() * 95 : 28 + Math.random() * 44) * (0.45 + z * 0.78) * speedMul,
    size: baseSize,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: (0.28 + Math.random() * 0.58) * (extraFlurry ? 1.85 : 1) * z,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * (spriteIdx === 2 ? 0.95 : 0.45),
    spriteIdx,
    alpha: (0.42 + z * 0.52) * (spriteIdx === 3 ? 0.95 : 1),
    extraFlurry,
  };
}

export default function WinterSnowfallCanvas() {
  const { isWinter, isNewYear, flurryActive, features, newYearFeatures, nyDailyMix } = useHoliday();
  const nySnowScale =
    isNewYear && newYearFeatures?.snowEnabled !== false
      ? Math.max(0, Math.min(1, (nyDailyMix?.snowPct ?? 0) / 100))
      : 0;
  const snowActive = (isWinter && features?.snowfall !== false) || (isNewYear && nySnowScale > 0);
  const snowIntensity = features?.snowIntensity || 'normal';
  const preset = SNOW_CALIBRATION_PRESETS[snowIntensity] || SNOW_CALIBRATION_PRESETS.normal;
  const rawCal = features?.snowCalibration || preset;
  const cal = {
    count: typeof rawCal.count === 'number' ? rawCal.count : preset.count,
    mobileCount: typeof rawCal.mobileCount === 'number' ? rawCal.mobileCount : preset.mobileCount,
    speed: typeof rawCal.speed === 'number' ? rawCal.speed : preset.speed,
    size: typeof rawCal.size === 'number' ? rawCal.size : preset.size,
    wind: typeof rawCal.wind === 'number' ? rawCal.wind : preset.wind,
    opacity: typeof rawCal.opacity === 'number' ? rawCal.opacity : preset.opacity,
  };
  const scaleMul = isNewYear ? nySnowScale : 1;
  const calKey = `${isNewYear ? 'ny' : 'w'}|${scaleMul.toFixed(2)}|${cal.count}|${cal.mobileCount}|${cal.speed}|${cal.size}|${cal.wind}|${cal.opacity}`;
  const location = useLocation();
  const canvasRef = useRef(null);
  const flurryRef = useRef(flurryActive);
  const refreshRectsRef = useRef(() => {});

  useEffect(() => {
    flurryRef.current = flurryActive;
  }, [flurryActive]);

  useEffect(() => {
    if (!snowActive) return;
    const t = window.setTimeout(() => refreshRectsRef.current(), 120);
    return () => window.clearTimeout(t);
  }, [location.pathname, snowActive]);

  useEffect(() => {
    if (!snowActive) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const sprites = createSnowSprites();
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const getBaseCount = () => {
      const target = (width >= 768 ? cal.count : cal.mobileCount) * scaleMul;
      if (target <= 0 || scaleMul <= 0) return 0;
      const base = prefersReduced ? Math.round(target * 0.35) : Math.round(target);
      return Math.max(scaleMul > 0 && !prefersReduced ? 1 : 0, base);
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

    const flakes = [];
    const baseCount = getBaseCount();
    for (let i = 0; i < baseCount; i++) {
      flakes.push(makeFlake(width, height, { randomY: true, sizeMul: cal.size, speedMul: cal.speed }));
    }

    const settledPool = [];
    const puffPool = [];
    let ledges = [];

    const collectLedges = () => {
      const nodes = document.querySelectorAll('[data-snow-pile]');
      const next = [];
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const rect = el.getBoundingClientRect();
        if (
          rect.width < 32 ||
          rect.height < 16 ||
          rect.bottom < 0 ||
          rect.top < 8 ||
          rect.top > height - 4 ||
          rect.right < 0 ||
          rect.left > width
        ) {
          continue;
        }
        next.push({
          left: rect.left,
          right: rect.right,
          top: rect.top,
        });
      }
      ledges = next;
    };
    refreshRectsRef.current = collectLedges;
    collectLedges();

    let lastScrollY = window.scrollY;
    let scrollThrottleTimer = null;
    const scheduleCollect = () => {
      if (scrollThrottleTimer !== null) return;
      scrollThrottleTimer = window.setTimeout(() => {
        scrollThrottleTimer = null;
        collectLedges();
      }, 180);
    };

    const onScroll = () => {
      const nextScrollY = window.scrollY;
      const dy = nextScrollY - lastScrollY;
      lastScrollY = nextScrollY;
      if (dy !== 0) {
        for (let i = settledPool.length - 1; i >= 0; i--) {
          settledPool[i].y -= dy;
          if (settledPool[i].y < -10 || settledPool[i].y > height + 10) {
            settledPool.splice(i, 1);
          }
        }
      }
      scheduleCollect();
    };

    const spawnPuff = (x, y, count = 14) => {
      const clamped = Math.min(count, 40);
      for (let i = 0; i < clamped; i++) {
        if (puffPool.length >= MAX_PUFFS) puffPool.shift();
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 35 + Math.random() * 125;
        const useSparkle = Math.random() > 0.62;
        puffPool.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (20 + Math.random() * 40),
          size: useSparkle ? 9 + Math.random() * 9 : 5 + Math.random() * 7,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.36,
          spriteIdx: useSparkle ? 3 : Math.random() > 0.45 ? 1 : 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 3.5,
        });
      }
    };

    const onSnowPuff = (e) => {
      const d = e?.detail || {};
      if (typeof d.x === 'number' && typeof d.y === 'number') {
        spawnPuff(d.x, d.y, Number(d.count) || 14);
      }
    };

    let mouseBreezeTarget = 0;
    let mouseBreeze = 0;
    const onPointerMove = (e) => {
      const norm = (e.clientX / Math.max(1, width)) * 2 - 1;
      mouseBreezeTarget = norm * 22;
    };

    const hoverCooldowns = new WeakMap();
    const onMouseOver = (e) => {
      if (prefersReduced) return;
      const target = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('[data-snow-pile]')
        : null;
      if (!target) return;
      const now = performance.now();
      const last = hoverCooldowns.get(target) || 0;
      if (now - last < 350) return;
      hoverCooldowns.set(target, now);
      const rect = target.getBoundingClientRect();
      if (rect.width < 20 || rect.top < 0 || rect.top > height) return;
      const puffX = Math.max(rect.left + 12, Math.min(rect.right - 12, e.clientX || rect.left + rect.width / 2));
      spawnPuff(puffX, rect.top + 1, 6 + Math.floor(Math.random() * 3));
    };

    const onResize = () => {
      resize();
      collectLedges();
      const targetBase = getBaseCount();
      let currentBase = 0;
      for (let i = 0; i < flakes.length; i++) {
        if (!flakes[i].extraFlurry) currentBase++;
      }
      while (currentBase < targetBase) {
        flakes.push(makeFlake(width, height, { randomY: true, sizeMul: cal.size, speedMul: cal.speed }));
        currentBase++;
      }
      for (let i = flakes.length - 1; i >= 0 && currentBase > targetBase; i--) {
        if (!flakes[i].extraFlurry) {
          flakes.splice(i, 1);
          currentBase--;
        }
      }
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    if (!isNewYear) {
      window.addEventListener('mouseover', onMouseOver, { passive: true });
      window.addEventListener('andes:snow-puff', onSnowPuff);
    }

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
      const desiredBase = getBaseCount();
      const desiredFlurryExtra =
        isFlurry && !prefersReduced && desiredBase > 0 ? Math.min(90, Math.round(desiredBase * 0.9 + 18)) : 0;

      // Top up extra flurry flakes while flurry mode is active
      if (desiredFlurryExtra > 0) {
        let extraCount = 0;
        for (let i = 0; i < flakes.length; i++) {
          if (flakes[i].extraFlurry) extraCount++;
        }
        const toSpawn = Math.min(4, desiredFlurryExtra - extraCount);
        for (let i = 0; i < toSpawn; i++) {
          flakes.push(makeFlake(width, height, { randomY: false, extraFlurry: true, sizeMul: cal.size, speedMul: cal.speed }));
        }
      }

      mouseBreeze += (mouseBreezeTarget - mouseBreeze) * Math.min(1, dt * 3);
      const globalWind =
        (Math.sin(elapsed * 0.35) * (isFlurry ? 42 : 12) +
          Math.sin(elapsed * 0.9) * (isFlurry ? 18 : 5) +
          mouseBreeze * (isFlurry ? 1.5 : 1)) *
        cal.wind;

      ctx.clearRect(0, 0, width, height);

      // Update & render falling flakes
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        const sway =
          Math.sin(elapsed * (isFlurry ? 2.6 : 1.15) + f.swayPhase) *
          f.swayAmp *
          34 *
          cal.wind;
        const speedMul = isFlurry ? (f.extraFlurry ? 1.35 : 1.9) : prefersReduced ? 0.55 : 1;

        f.x += (f.vx + globalWind * f.z + sway) * dt;
        f.y += f.vy * speedMul * dt;
        f.rot += f.rotSpeed * dt;

        // Horizontal wrap
        if (f.x < -28) f.x = width + 24;
        else if (f.x > width + 28) f.x = -24;

        // Landing check on visible [data-snow-pile] top edges (winter only so NY gold hairlines stay clean)
        let landed = false;
        if (!isNewYear && !prefersReduced && f.y > 16 && ledges.length > 0 && settledPool.length < MAX_SETTLED) {
          for (let j = 0; j < ledges.length; j++) {
            const rect = ledges[j];
            if (
              f.y >= rect.top - 2 &&
              f.y <= rect.top + 5 &&
              f.x >= rect.left + 8 &&
              f.x <= rect.right - 8
            ) {
              if (Math.random() < 0.38) {
                settledPool.push({
                  x: f.x,
                  y: rect.top + 0.5,
                  r: (1.6 + f.z * 2.2) * Math.min(1.4, Math.max(0.6, cal.size)),
                  life: 0,
                  maxLife: 2.2 + Math.random() * 2.0,
                });
                landed = true;
              }
              break;
            }
          }
        }

        if (landed || f.y > height + 26) {
          if (f.extraFlurry && !isFlurry) {
            flakes.splice(i, 1);
            continue;
          }
          if (!f.extraFlurry && flakes.length > desiredBase + desiredFlurryExtra + 6) {
            flakes.splice(i, 1);
            continue;
          }
          Object.assign(
            f,
            makeFlake(width, height, { randomY: false, extraFlurry: f.extraFlurry, sizeMul: cal.size, speedMul: cal.speed })
          );
          continue;
        }

        const sprite = sprites[f.spriteIdx];
        ctx.globalAlpha = Math.min(1, f.alpha * cal.opacity);
        if (f.spriteIdx === 2 || f.spriteIdx === 3) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(sprite, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }

      // Render settled snowdots lingering on element ledges
      for (let i = settledPool.length - 1; i >= 0; i--) {
        const s = settledPool[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          settledPool.splice(i, 1);
          continue;
        }
        const t = s.life / s.maxLife;
        const swell = t < 0.14 ? t / 0.14 : 1;
        const fade = t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1;
        const r = s.r * (0.75 + 0.35 * swell);
        ctx.globalAlpha = fade * 0.92;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, r * 1.35, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = fade * 0.38;
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + r * 0.35, r * 1.15, r * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render interactive snow-puff bursts
      for (let i = puffPool.length - 1; i >= 0; i--) {
        const p = puffPool[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          puffPool.splice(i, 1);
          continue;
        }
        p.vy += 190 * dt;
        p.vx *= 0.975;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        const alpha = 1 - p.life / p.maxLife;
        const sprite = sprites[p.spriteIdx];
        ctx.globalAlpha = alpha * 0.95;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      // Soft frosted mist along the very bottom viewport edge (winter only; New Year owns its own tint)
      if (!isNewYear) {
        ctx.globalAlpha = 1;
        const mist = ctx.createLinearGradient(0, height - 14, 0, height);
        mist.addColorStop(0, 'rgba(235, 246, 255, 0)');
        mist.addColorStop(1, 'rgba(235, 246, 255, 0.42)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, height - 14, width, 14);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now();
        collectLedges();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (scrollThrottleTimer !== null) window.clearTimeout(scrollThrottleTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      if (!isNewYear) {
        window.removeEventListener('mouseover', onMouseOver);
        window.removeEventListener('andes:snow-puff', onSnowPuff);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [snowActive, calKey]);

  if (!snowActive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[115]"
    />
  );
}
