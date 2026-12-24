import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaLinkedinIn } from "react-icons/fa";
import Aryan from "../assets/AryanGupta.png";
import Gaurav from "../assets/Gaurav_Bind.jpeg";
import Pranay from "../assets/Pranaysingh.jpeg";
import prathamesh from "../assets/prathmesh.jpeg";

const LEADERSHIP = [
  {
    seed: 101,
    src: Aryan,
    name: "Aryan Gupta",
    title: "Chief Executive Officer",
    linkedin: "https://www.linkedin.com/in/aryangupta164/",
  },
  {
    seed: 202,
    src: Gaurav,
    name: "Gaurav Bind",
    title: "Chief Technology Officer",
    linkedin: "https://www.linkedin.com/in/gauravbind/",
  },
  {
    seed: 303,
    src: prathamesh,
    name: "Prathamesh Birajdar",
    title: "Chief Operating Officer",
    linkedin: "https://www.linkedin.com/in/prathmesh-birajdar-96a763249/",
  },
  {
    seed: 404,
    src: Pranay,
    name: "Pranay Singh",
    title: "Chief Financial Officer",
    linkedin: "https://www.linkedin.com/in/pranay-singh-aa381a249/",
  },
];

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

// Whisper-quiet (~1% volume) crystalline ice foley via Web Audio API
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

  if (frostLevel <= 0 && (!freezeWave || freezeWave.progress <= 0)) return;

  ctx.save();
  // During the radial freeze sweep, clip smoothly to expanding crystalline wave
  if (freezeWave && freezeWave.progress < 1) {
    const ox = freezeWave.x * w;
    const oy = freezeWave.y * h;
    const maxR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
    const r = maxR * freezeWave.progress;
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
    const specGrad = ctx.createLinearGradient(gx - w * 0.55, gy - h * 0.45, gx + w * 0.55, gy + h * 0.45);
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
    // Crushed white impact core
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
  if (freezeWave && freezeWave.progress > 0 && freezeWave.progress < 1) {
    const ox = freezeWave.x * w;
    const oy = freezeWave.y * h;
    const maxR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
    const r = maxR * freezeWave.progress;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - freezeWave.progress) * 0.9})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
}

const PAD = 64; // Overflow margin around portrait for shard physics canvas

const TeamIceCard = ({ member, audioCtxRef }) => {
  const cardRef = useRef(null);
  const surfaceCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const freezeRafRef = useRef(null);
  const fxRafRef = useRef(null);
  const particlesRef = useRef([]);
  const lastFxTimeRef = useRef(0);
  const thawTimerRef = useRef(null);
  const glareRef = useRef({ x: 0.32, y: 0.24 });

  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState("normal"); // 'normal' | 'freezing' | 'frozen'
  const [cracks, setCracks] = useState([]);
  const [shiverKey, setShiverKey] = useState(0);
  const [thawMistKey, setThawMistKey] = useState(0);

  const geo = useMemo(() => buildFrostGeometry(member.seed), [member.seed]);

  const frostLevel = phase === "frozen" || phase === "freezing" ? 1 : taps === 3 ? 0.32 : taps === 4 ? 0.62 : 0;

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

  useEffect(() => {
    if (phase !== "freezing") {
      paintSurface(null);
    }
  }, [phase, paintSurface]);

  useEffect(() => {
    const onResize = () => paintSurface(null);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (freezeRafRef.current) cancelAnimationFrame(freezeRafRef.current);
      if (fxRafRef.current) cancelAnimationFrame(fxRafRef.current);
      if (thawTimerRef.current) window.clearTimeout(thawTimerRef.current);
    };
  }, [paintSurface]);

  // 60fps HiDPI physics loop for shards, crack chips & diamond dust
  const ensureFxLoop = useCallback(() => {
    if (fxRafRef.current) return;
    lastFxTimeRef.current = performance.now();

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

      const dt = Math.min(0.032, (now - lastFxTimeRef.current) / 1000);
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

          // Subtle internal bevel facet glint
          const glint = Math.pow(tumbleX, 6);
          if (glint > 0.4) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * glint * 0.65})`;
            ctx.fill();
          }
          ctx.restore();
        } else {
          // Diamond-dust glitter speck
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
    const start = performance.now();
    const duration = 420;

    const frame = (now) => {
      const rawT = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - rawT, 3);
      drawSurfaceIce(surfaceCanvasRef.current, {
        frostLevel: 1,
        freezeWave: { x: nx, y: ny, progress: eased },
        cracks: [],
        geo,
        glare: glareRef.current,
      });
      if (rawT < 1) {
        freezeRafRef.current = requestAnimationFrame(frame);
      } else {
        freezeRafRef.current = null;
        setPhase("frozen");
      }
    };
    freezeRafRef.current = requestAnimationFrame(frame);
  };

  const handleClick = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    const nx = rect ? Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width)) : 0.5;
    const ny = rect ? Math.min(0.95, Math.max(0.05, (e.clientY - rect.top) / rect.height)) : 0.5;

    if (phase === "normal") {
      const next = taps + 1;
      if (next >= 5) {
        setTaps(0);
        setCracks([]);
        setShiverKey((k) => k + 1);
        playSubtleIceFoley(audioCtxRef, "freeze");
        triggerFreezeWave(nx, ny);
      } else {
        setTaps(next);
        if (next >= 3) setShiverKey((k) => k + 1);
      }
      return;
    }

    if (phase === "freezing") return;

    // Frozen state: crack 1, crack 2, then full 60fps shatter on 3rd tap
    if (cracks.length < 2) {
      playSubtleIceFoley(audioCtxRef, "crack");
      setShiverKey((k) => k + 1);
      setCracks((prev) => [...prev, generateCrackNetwork(nx, ny, prev.length + member.seed)]);
      spawnCrackChips(nx, ny);
      return;
    }

    // SHATTER!
    playSubtleIceFoley(audioCtxRef, "shatter");
    spawnShatterPhysics(nx, ny);
    setPhase("normal");
    setCracks([]);
    setTaps(0);
    setShiverKey((k) => k + 1);
    setThawMistKey((k) => k + 1);
    if (thawTimerRef.current) window.clearTimeout(thawTimerRef.current);
    thawTimerRef.current = window.setTimeout(() => setThawMistKey(0), 820);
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

  return (
    <div className="group">
      <div className="relative mb-4">
        <div
          ref={cardRef}
          key={shiverKey > 0 ? `s-${shiverKey}` : "idle"}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleClick({ clientX: 0, clientY: 0 });
            }
          }}
          aria-label={member.name}
          className={`aspect-[4/4.5] rounded-3xl overflow-hidden bg-[#EAE5DB] relative border select-none cursor-pointer transition-all duration-500 ${
            shiverKey > 0 ? "andes-ice-shiver" : ""
          } ${
            isFrozenVisual
              ? "border-white/75 ring-1 ring-sky-200/70 shadow-[0_18px_40px_-14px_rgba(14,116,144,0.38)]"
              : "border-[#E5E1D8]"
          }`}
        >
          <img
            src={member.src}
            alt={member.name}
            draggable={false}
            className={`w-full h-full object-cover object-top transition-all duration-500 ${
              isFrozenVisual ? "scale-[1.025]" : "group-hover:scale-[1.03]"
            }`}
            style={{ filter: imgFilter }}
          />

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
          <h3 className="font-display text-base sm:text-lg font-bold text-[#081B33] leading-snug">
            {member.name}
          </h3>
          <p className="text-xs sm:text-sm text-[#526071] mt-0.5">{member.title}</p>
        </div>
        {member.linkedin && (
          <a
            href={member.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on LinkedIn`}
            title={`${member.name} on LinkedIn`}
            className="w-8 h-8 rounded-full bg-white border border-[#E5E1D8] text-[#526071] hover:text-[#0A66C2] hover:border-[#0A66C2]/40 flex items-center justify-center shrink-0 transition-colors"
          >
            <FaLinkedinIn size={13} />
          </a>
        )}
      </div>
    </div>
  );
};

const TeamSection = () => {
  const audioCtxRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <section className="py-16 sm:py-24 bg-[#F6F4EF] border-b border-[#E5E1D8] font-sans">
      {/* Shared fractal hoarfrost grain filter (renders once, zero layout cost) */}
      <svg className="sr-only" width="0" height="0" aria-hidden="true">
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
        <div className="max-w-xl mb-10 sm:mb-12 space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
            The people behind Andes.
          </h2>
          <p className="text-sm sm:text-base text-[#526071]">
            Our leadership team in Pune running daily store operations, logistics, and engineering.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {LEADERSHIP.map((member) => (
            <TeamIceCard key={member.name} member={member} audioCtxRef={audioCtxRef} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
