import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Award,
  Cpu,
  Crosshair,
  GraduationCap,
  MapPin,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { PERSONAL_DATA, PROJECTS, ROLES } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';
import { useCursor } from '../context/CursorContext';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface TiltHudCardProps {
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
  overdrive?: boolean;
  chamferSmall?: boolean;
}

const TiltHudCard: React.FC<TiltHudCardProps> = ({
  children,
  className = '',
  cursorLabel = 'INSPECT',
  overdrive = false,
  chamferSmall = false,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { setLabel } = useCursor();
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const intensity = overdrive ? 14 : 9;
    const ry = (px - 0.5) * intensity * 2;
    const rx = (0.5 - py) * intensity * 2;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, hovered: true });
  };

  const handleMouseLeave = () => {
    setLabel(null);
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setLabel(cursorLabel);
        setTilt((prev) => ({ ...prev, hovered: true }));
      }}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${
              tilt.hovered ? 1.012 : 1
            }, ${tilt.hovered ? 1.012 : 1}, 1)`,
        transition: tilt.hovered
          ? 'transform 0.08s ease-out, border-color 0.25s ease'
          : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease',
      }}
      className={`about-card-reveal group relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--text-primary)] ${
        chamferSmall ? 'chamfer-card-sm' : 'chamfer-card'
      } ${className}`}
    >
      {/* Dynamic cursor spotlight glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.11), transparent 60%)`,
        }}
      />

      {/* Laser scanline sweep on hover or overdrive */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[var(--text-primary)]/10 to-transparent ${
          overdrive ? 'animate-hud-scan opacity-100' : 'opacity-0 group-hover:opacity-100 group-hover:animate-hud-scan'
        }`}
      />

      {/* Corner HUD brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-[var(--text-muted)] group-hover:border-[var(--text-primary)] transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-[var(--text-muted)] group-hover:border-[var(--text-primary)] transition-colors"
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/**
 * Real-time 3D projected wireframe icosahedron + orbital rings on Canvas.
 */
const WireframeCoreCanvas: React.FC<{ overdrive: boolean; active: boolean }> = ({
  overdrive,
  active,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts: [number, number, number][] = [
      [-1, phi, 0],
      [1, phi, 0],
      [-1, -phi, 0],
      [1, -phi, 0],
      [0, -1, phi],
      [0, 1, phi],
      [0, -1, -phi],
      [0, 1, -phi],
      [phi, 0, -1],
      [phi, 0, 1],
      [-phi, 0, -1],
      [-phi, 0, 1],
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len] as [number, number, number];
    });

    const edges: [number, number][] = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const d = Math.hypot(
          verts[i][0] - verts[j][0],
          verts[i][1] - verts[j][1],
          verts[i][2] - verts[j][2]
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }

    let raf = 0;
    let angleY = 0;
    let angleX = 0.35;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 260;
      const height = canvas.clientHeight || 220;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const stroke = theme === 'dark' ? '#ffffff' : '#000000';
      const muted = theme === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)';

      const speed = reducedMotion ? 0 : overdrive ? 0.028 : 0.009;
      angleY += speed + pointerRef.current.x * 0.015;
      angleX += speed * 0.55 + pointerRef.current.y * 0.01;

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.31;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = verts.map(([vx, vy, vz]) => {
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;
        const scale = 2.6 / (2.6 - z2);
        return {
          x: cx + x1 * radius * scale,
          y: cy + y2 * radius * scale,
          z: z2,
        };
      });

      // Outer orbital rings
      ctx.save();
      ctx.strokeStyle = muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.38, radius * 0.42, angleY * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.24, radius * 0.36, -angleX * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Wireframe edges
      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const depthAlpha = Math.max(0.18, Math.min(0.95, (pa.z + pb.z + 2) / 3.2));
        ctx.strokeStyle = stroke;
        ctx.globalAlpha = depthAlpha;
        ctx.lineWidth = overdrive ? 1.5 : 1.1;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Glowing vertices
      projected.forEach((p) => {
        ctx.globalAlpha = Math.max(0.25, Math.min(1, (p.z + 1.2) / 2));
        ctx.fillStyle = stroke;
        ctx.beginPath();
        ctx.arc(p.x, p.y, overdrive ? 3.1 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      if (active && !reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, [active, overdrive, reducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - r.left) / r.width - 0.5,
          y: (e.clientY - r.top) / r.height - 0.5,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="w-full h-full block"
      aria-label="Interactive 3D Wireframe Core"
    />
  );
};

/**
 * Live Radar Sweep Canvas for Pune coordinates.
 */
const RadarCanvas: React.FC<{ overdrive: boolean; active: boolean }> = ({ overdrive, active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let sweep = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.min(canvas.clientWidth || 160, canvas.clientHeight || 160);
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const fg = theme === 'dark' ? '#ffffff' : '#000000';
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.44;

      // Concentric rings
      ctx.strokeStyle = fg;
      [0.33, 0.66, 1].forEach((m) => {
        ctx.globalAlpha = 0.18;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r * m, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshairs
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();

      // Sweep wedge
      if (!reducedMotion) {
        sweep += overdrive ? 0.08 : 0.028;
      }
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, theme === 'dark' ? 'rgba(255,255,255,0.32)' : 'rgba(0,0,0,0.28)');
      grad.addColorStop(1, 'transparent');

      ctx.globalAlpha = 0.85;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, sweep - 0.65, sweep);
      ctx.closePath();
      ctx.fill();

      // Leading ray
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweep) * r, cy + Math.sin(sweep) * r);
      ctx.stroke();

      // Center lock-on blip
      ctx.globalAlpha = 1;
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();

      // Target blip
      const bx = cx + Math.cos(1.1) * r * 0.55;
      const by = cy + Math.sin(1.1) * r * 0.55;
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(sweep * 2));
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      if (active && !reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, [active, overdrive, reducedMotion, theme]);

  return <canvas ref={canvasRef} className="w-36 h-36 block" aria-label="Pune Radar Sweep" />;
};

const FOCUS_PILLARS = [
  { label: 'AI SYSTEMS', signal: 96, code: 'LLM / RAG / AGENTS' },
  { label: 'COMPUTER VISION', signal: 93, code: 'MEDIAPIPE / CV2' },
  { label: 'FULL-STACK', signal: 95, code: 'REACT / FASTAPI / TS' },
  { label: 'WEBGL / 3D', signal: 89, code: 'THREE.JS / GSAP' },
];

export const AboutMeSection: React.FC = () => {
  const { ref: inViewRef, isVisible } = useInViewPause<HTMLElement>('140px');
  const { setLabel } = useCursor();
  const reducedMotion = useReducedMotion();

  const [overdrive, setOverdrive] = useState(false);
  const [roleIdx, setRoleIdx] = useState(0);
  const [cgpa, setCgpa] = useState(0);
  const [projectCount, setProjectCount] = useState(0);
  const [activePillar, setActivePillar] = useState<number | null>(null);
  const [istTime, setIstTime] = useState('');
  const [hasCounted, setHasCounted] = useState(false);

  // Cycle roles rapidly
  useEffect(() => {
    if (reducedMotion) return;
    const ms = overdrive ? 950 : 2200;
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % ROLES.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [overdrive, reducedMotion]);

  // Live IST Clock
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('IST // LIVE');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Rolling odometer counters on first view
  useEffect(() => {
    if (!isVisible || hasCounted) return;
    setHasCounted(true);

    if (reducedMotion) {
      setCgpa(8.9);
      setProjectCount(PROJECTS.length);
      return;
    }

    const start = performance.now();
    const duration = 1200;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCgpa(Number((8.9 * eased).toFixed(1)));
      setProjectCount(Math.round(PROJECTS.length * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasCounted, isVisible, reducedMotion]);

  const arcRadius = 46;
  const arcCircumference = 2 * Math.PI * arcRadius;
  const arcOffset = arcCircumference * (1 - (cgpa / 10));

  return (
    <section
      id="about"
      ref={inViewRef}
      className="about-section-trigger relative py-16 md:py-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto overflow-hidden"
    >
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--text-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--text-primary) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Section Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[var(--border-hairline)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--text-primary)] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--text-primary)]" />
            </span>
            <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
              OPERATOR DOSSIER · 00 // BIOMETRIC HUD
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
            <ScrambleText text="ABOUT // OPERATOR" />
          </h2>
        </div>

        {/* Interactive Overdrive Switch */}
        <button
          type="button"
          onClick={() => setOverdrive((v) => !v)}
          onMouseEnter={() => setLabel(overdrive ? 'NORMAL' : 'OVERDRIVE')}
          onMouseLeave={() => setLabel(null)}
          className={`px-4 py-2 border border-[var(--border-hairline)] font-mono-tech text-xs tracking-[0.16em] uppercase inline-flex items-center gap-2 transition-colors ${
            overdrive
              ? 'bg-[var(--invert-bg)] text-[var(--invert-text)] border-[var(--text-primary)]'
              : 'bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)]'
          }`}
        >
          <Zap className={`w-3.5 h-3.5 ${overdrive ? 'animate-pulse' : ''}`} />
          OVERDRIVE: {overdrive ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Bento HUD Cards Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
        {/* CARD 01: 3D Wireframe Identity Core (5 cols) */}
        <TiltHudCard
          overdrive={overdrive}
          cursorLabel="CORE.3D"
          className="md:col-span-6 lg:col-span-5 min-h-[320px]"
        >
          <div className="p-6 h-full flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" />
                ID // {PERSONAL_DATA.handle}
              </span>
              <span className="font-mono-tech text-[10px] px-2 py-0.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] tracking-[0.16em] uppercase">
                ONLINE
              </span>
            </div>

            {/* Interactive 3D Wireframe Canvas */}
            <div className="relative h-44 w-full flex items-center justify-center">
              <WireframeCoreCanvas overdrive={overdrive} active={isVisible} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
                <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase px-2.5 py-0.5 bg-[var(--bg-canvas)]/80 border border-[var(--border-hairline)]">
                  {ROLES[roleIdx]}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-end justify-between gap-3">
              <div>
                <div className="font-display text-2xl sm:text-3xl tracking-[-0.03em] uppercase hover-glitch">
                  {PERSONAL_DATA.name}
                </div>
                <div className="font-mono-tech text-[11px] text-[var(--text-muted)] tracking-[0.14em] uppercase">
                  MIT-WPU · CSE
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-[var(--text-muted)] group-hover:rotate-90 transition-transform duration-500" />
            </div>
          </div>
        </TiltHudCard>

        {/* CARD 02: CGPA Arc Reactor Odometer (3 cols) */}
        <TiltHudCard
          overdrive={overdrive}
          cursorLabel="8.9 / 10"
          className="md:col-span-3 lg:col-span-3 min-h-[320px]"
        >
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                ACADEMIC
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">2023—NOW</span>
            </div>

            {/* Arc Reactor Gauge */}
            <div className="relative flex items-center justify-center my-2">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r={arcRadius}
                  fill="none"
                  stroke="var(--border-hairline)"
                  strokeWidth="4"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={arcRadius}
                  fill="none"
                  stroke="var(--text-primary)"
                  strokeWidth="5"
                  strokeDasharray={arcCircumference}
                  strokeDashoffset={arcOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-300"
                />
              </svg>
              {/* Spinning outer dashed reticle */}
              <div
                aria-hidden="true"
                className={`absolute w-40 h-40 rounded-full border border-dashed border-[var(--border-hairline)] ${
                  overdrive ? 'animate-spin-reverse' : 'animate-spin-slow'
                }`}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl tracking-[-0.04em] hover-glitch">
                  {cgpa.toFixed(1)}
                </span>
                <span className="font-mono-tech text-[9px] tracking-[0.22em] text-[var(--text-muted)] uppercase">
                  CGPA
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[var(--text-secondary)]">
              <span>INTEGRATED B.TECH</span>
              <span className="text-[var(--text-muted)]">89%</span>
            </div>
          </div>
        </TiltHudCard>

        {/* CARD 03: Live Pune Radar & Telemetry (4 cols) */}
        <TiltHudCard
          overdrive={overdrive}
          cursorLabel="LOC.LOCK"
          className="md:col-span-3 lg:col-span-4 min-h-[320px]"
        >
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                GEO // TELEMETRY
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[var(--text-primary)]">
                {istTime}
              </span>
            </div>

            <div className="flex items-center justify-center relative my-1">
              <RadarCanvas overdrive={overdrive} active={isVisible} />
              <Crosshair className="pointer-events-none absolute w-4 h-4 text-[var(--text-muted)] opacity-40" />
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
              <div>
                <div className="font-display text-lg uppercase tracking-[-0.02em]">
                  {PERSONAL_DATA.location}
                </div>
                <div className="font-mono-tech text-[10px] text-[var(--text-muted)] tracking-[0.14em]">
                  {PERSONAL_DATA.coordinates}
                </div>
              </div>
              <span className="font-mono-tech text-[10px] px-2 py-1 border border-[var(--border-hairline)] uppercase">
                UTC+5:30
              </span>
            </div>
          </div>
        </TiltHudCard>

        {/* CARD 04: Hackathon & Distinction Shockwave Crest (4 cols) */}
        <TiltHudCard
          overdrive={overdrive}
          cursorLabel="HONORS"
          chamferSmall
          className="md:col-span-3 lg:col-span-4 min-h-[220px]"
        >
          <div className="p-6 h-full flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                ARENA // HONORS
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">3×</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 my-auto">
              {[
                { tag: 'SIH', year: '2025' },
                { tag: 'SIH', year: '2026' },
                { tag: 'DIST', year: '2024' },
              ].map((item, idx) => (
                <div
                  key={`${item.tag}-${item.year}`}
                  className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 flex flex-col items-center justify-center text-center group-hover:border-[var(--text-primary)] transition-transform duration-300 hover:-translate-y-1.5"
                  style={{ transitionDelay: `${idx * 40}ms` }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border border-[var(--text-primary)]/20 opacity-0 group-hover:opacity-100 group-hover:animate-pulse-ring"
                  />
                  <span className="font-display text-lg tracking-tight">{item.tag}</span>
                  <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                    {item.year}
                  </span>
                </div>
              ))}
            </div>

            <div className="font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[var(--text-muted)] flex justify-between">
              <span>SMART INDIA HACKATHON</span>
              <span>DISTINCTION</span>
            </div>
          </div>
        </TiltHudCard>

        {/* CARD 05: Interactive Neural Focus Equalizer (5 cols) */}
        <TiltHudCard
          overdrive={overdrive}
          cursorLabel="STACK.EQ"
          chamferSmall
          className="md:col-span-3 lg:col-span-5 min-h-[220px]"
        >
          <div className="p-6 h-full flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                CORE DOMAINS
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                {activePillar !== null ? FOCUS_PILLARS[activePillar].code : 'HOVER TO PROBE'}
              </span>
            </div>

            <div className="space-y-2.5 my-auto">
              {FOCUS_PILLARS.map((pillar, i) => {
                const isActive = activePillar === i;
                return (
                  <div
                    key={pillar.label}
                    onMouseEnter={() => setActivePillar(i)}
                    onMouseLeave={() => setActivePillar(null)}
                    className="cursor-pointer"
                  >
                    <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.14em] mb-1">
                      <span
                        className={`transition-colors ${
                          isActive ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {pillar.label}
                      </span>
                      <span className="text-[var(--text-muted)]">{pillar.signal}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--text-primary)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          width: `${isActive || overdrive ? 100 : pillar.signal}%`,
                          opacity: activePillar !== null && !isActive ? 0.35 : 1,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </TiltHudCard>

        {/* CARD 06: Shipped Systems Velocity (3 cols) */}
        <TiltHudCard
          overdrive={overdrive}
          cursorLabel="DEPLOYED"
          chamferSmall
          className="md:col-span-6 lg:col-span-3 min-h-[220px]"
        >
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                VELOCITY
              </span>
              <span className="font-mono-tech text-[10px] px-1.5 py-0.5 border border-[var(--border-hairline)]">
                LIVE
              </span>
            </div>

            <div className="my-auto flex items-baseline gap-2">
              <span className="font-display text-6xl tracking-[-0.05em] hover-glitch">
                {projectCount}+
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                SYSTEMS
              </span>
            </div>

            {/* Animated Equalizer Bars */}
            <div className="flex items-end gap-1 h-8 pt-2 border-t border-[var(--border-hairline)]">
              {[42, 78, 55, 92, 68, 100, 74, 88, 60, 95, 70, 84].map((h, idx) => (
                <span
                  key={idx}
                  className="flex-1 bg-[var(--text-primary)] transition-all duration-300 group-hover:opacity-100 opacity-60"
                  style={{
                    height: `${overdrive ? ((h + idx * 17) % 80) + 20 : h}%`,
                    transitionDelay: `${idx * 20}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        </TiltHudCard>
      </div>
    </section>
  );
};
