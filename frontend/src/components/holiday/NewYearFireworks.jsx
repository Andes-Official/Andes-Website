import React, { useEffect, useRef, useState } from 'react';
import { useHoliday } from '../../context/HolidayContext';

const FIRST_AMBIENT_DELAY_MS = 95000;
const AMBIENT_INTERVAL_MS = 135000;
const SALVO_DURATION_MS = 4800;

const ROCKET_STYLE_PRESETS = {
  champagne_gold: [
    { xFrac: 0.24, yTarget: 120, delay: 0.0, primary: '#FDE68A', secondary: '#F59E0B' },
    { xFrac: 0.76, yTarget: 108, delay: 0.45, primary: '#FFFBEB', secondary: '#FCD34D' },
    { xFrac: 0.5, yTarget: 82, delay: 0.92, primary: '#7CC4FF', secondary: '#FEF08A' },
  ],
  sapphire_silver: [
    { xFrac: 0.24, yTarget: 120, delay: 0.0, primary: '#BAE6FD', secondary: '#3B82F6' },
    { xFrac: 0.76, yTarget: 108, delay: 0.45, primary: '#F8FAFC', secondary: '#93C5FD' },
    { xFrac: 0.5, yTarget: 82, delay: 0.92, primary: '#E2E8F0', secondary: '#38BDF8' },
  ],
  firework_carnival: [
    { xFrac: 0.24, yTarget: 120, delay: 0.0, primary: '#F472B6', secondary: '#FDE047' },
    { xFrac: 0.76, yTarget: 108, delay: 0.45, primary: '#67E8F9', secondary: '#FFFBEB' },
    { xFrac: 0.5, yTarget: 82, delay: 0.92, primary: '#FDE047', secondary: '#34D399' },
  ],
};

/**
 * Refined upper-sky fireworks salvo for New Year 2027 mode.
 * Launches rarely on desktop or immediately via `andes:new-year-fireworks`
 * (footer champagne flutes tap or 10-click party-hat logo Easter egg).
 * Idles at 0% CPU between salvos.
 */
export default function NewYearFireworks() {
  const { isNewYear, newYearFeatures } = useHoliday();
  const active =
    isNewYear && (newYearFeatures?.logoCrown !== false || newYearFeatures?.footerScene !== false);
  const nyStyle = newYearFeatures?.style || 'champagne_gold';
  const [salvoKey, setSalvoKey] = useState(0);
  const canvasRef = useRef(null);
  const runningRef = useRef(false);
  const endTimerRef = useRef(null);

  useEffect(() => {
    if (!active) {
      runningRef.current = false;
      setSalvoKey(0);
      if (endTimerRef.current) {
        window.clearTimeout(endTimerRef.current);
        endTimerRef.current = null;
      }
      return undefined;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const launchSalvo = () => {
      if (runningRef.current) return;
      runningRef.current = true;
      setSalvoKey((k) => k + 1);
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current);
      endTimerRef.current = window.setTimeout(() => {
        runningRef.current = false;
        setSalvoKey(0);
        endTimerRef.current = null;
      }, SALVO_DURATION_MS);
    };

    const onTrigger = () => launchSalvo();
    window.addEventListener('andes:new-year-fireworks', onTrigger);

    let repeatTimer = null;
    const firstTimer = window.setTimeout(() => {
      if (window.innerWidth >= 768 && !document.hidden) launchSalvo();
      repeatTimer = window.setInterval(() => {
        if (window.innerWidth >= 768 && !document.hidden) launchSalvo();
      }, AMBIENT_INTERVAL_MS);
    }, FIRST_AMBIENT_DELAY_MS);

    return () => {
      window.removeEventListener('andes:new-year-fireworks', onTrigger);
      window.clearTimeout(firstTimer);
      if (repeatTimer) window.clearInterval(repeatTimer);
      if (endTimerRef.current) {
        window.clearTimeout(endTimerRef.current);
        endTimerRef.current = null;
      }
      runningRef.current = false;
    };
  }, [active]);

  useEffect(() => {
    if (!active || salvoKey === 0) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const width = window.innerWidth;
    const height = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const presets = ROCKET_STYLE_PRESETS[nyStyle] || ROCKET_STYLE_PRESETS.champagne_gold;
    const rockets = presets.map((p) => ({
      x: width * p.xFrac,
      y: height + 10,
      targetY: p.yTarget,
      vy: -(height + 10 - p.yTarget) / 0.85,
      delay: p.delay,
      exploded: false,
      primary: p.primary,
      secondary: p.secondary,
    }));

    const sparks = [];
    const spawnBurst = (r) => {
      const count = 36;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 42 + Math.random() * 98;
        const color = i % 3 === 0 ? r.secondary : r.primary;
        sparks.push({
          x: r.x,
          y: r.y,
          px: r.x,
          py: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          life: 0,
          maxLife: 1.5 + Math.random() * 0.85,
          size: 1.5 + Math.random() * 1.4,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
    };

    let rafId = null;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < rockets.length; i++) {
        const r = rockets[i];
        if (elapsed < r.delay || r.exploded) continue;
        const prevY = r.y;
        r.y += r.vy * dt;
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r.x, prevY + 20);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY) {
          r.exploded = true;
          spawnBurst(r);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.px = s.x;
        s.py = s.y;
        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 68 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const fade = Math.max(0, 1 - s.life / s.maxLife);
        const tw = fade < 0.45 ? 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 22 + s.twinkle)) : 1;
        ctx.globalAlpha = fade * tw;

        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (elapsed < SALVO_DURATION_MS / 1000) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [active, salvoKey, nyStyle]);

  if (!active || salvoKey === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[114] pointer-events-none overflow-hidden h-[340px]"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
