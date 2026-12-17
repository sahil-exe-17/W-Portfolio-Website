import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PERSONAL_DATA, PROJECTS, ROLES } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';
import { useCursor } from '../context/CursorContext';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MinimalCardProps {
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
}

const MinimalTiltCard: React.FC<MinimalCardProps> = ({
  children,
  className = '',
  cursorLabel,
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
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    if (cursorLabel) setLabel(null);
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (cursorLabel) setLabel(cursorLabel);
        setTilt((prev) => ({ ...prev, hovered: true }));
      }}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.hovered
          ? 'transform 0.1s ease-out, border-color 0.25s ease'
          : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease',
      }}
      className={`about-card-reveal group relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--text-primary)] chamfer-card-sm ${className}`}
    >
      {/* Subtle cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovered ? 1 : 0,
          background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.06), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/**
 * Clean, quiet 3D wireframe polyhedron that responds gently to cursor movement.
 */
const MinimalWireframe: React.FC<{ active: boolean }> = ({ active }) => {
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
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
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
    let angleY = 0.2;
    let angleX = 0.35;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 180;
      const height = canvas.clientHeight || 180;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const stroke = theme === 'dark' ? '#ffffff' : '#000000';
      if (!reducedMotion) {
        angleY += 0.0055 + pointerRef.current.x * 0.012;
        angleX += 0.0025 + pointerRef.current.y * 0.008;
      }

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = verts.map(([vx, vy, vz]) => {
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;
        const scale = 2.8 / (2.8 - z2);
        return { x: cx + x1 * radius * scale, y: cy + y2 * radius * scale, z: z2 };
      });

      ctx.lineWidth = 1;
      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        ctx.strokeStyle = stroke;
        ctx.globalAlpha = Math.max(0.12, Math.min(0.65, (pa.z + pb.z + 2) / 3.5));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      ctx.globalAlpha = 1;
      if (active && !reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, [active, reducedMotion, theme]);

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
      aria-label="Minimal 3D Wireframe"
    />
  );
};

const FOCUS_TAGS = ['AI Systems', 'Computer Vision', 'Full-Stack', 'WebGL'];

const RECOGNITION = [
  { title: 'Smart India Hackathon', year: '2026' },
  { title: 'Smart India Hackathon', year: '2025' },
  { title: 'Academic Distinction', year: '2024' },
];

export const AboutMeSection: React.FC = () => {
  const { ref: inViewRef, isVisible } = useInViewPause<HTMLElement>('120px');
  const { setLabel } = useCursor();
  const reducedMotion = useReducedMotion();

  const [roleIdx, setRoleIdx] = useState(0);
  const [cgpa, setCgpa] = useState(8.9);
  const [projectCount, setProjectCount] = useState(PROJECTS.length);
  const [istTime, setIstTime] = useState('');
  const countTriggerRef = useRef<HTMLDivElement | null>(null);
  const hasCountedRef = useRef(false);

  // Subtle role cycle
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % ROLES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  // Live IST clock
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
        setIstTime('IST');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Accurate roll-up animation when the section enters the viewport
  useEffect(() => {
    if (reducedMotion || hasCountedRef.current) return;
    const el = countTriggerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasCountedRef.current) return;
        hasCountedRef.current = true;
        observer.disconnect();

        const start = performance.now();
        const duration = 950;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setCgpa(Number((8.9 * eased).toFixed(1)));
          setProjectCount(Math.round(PROJECTS.length * eased));
          if (t < 1) {
            raf = requestAnimationFrame(tick);
          } else {
            setCgpa(8.9);
            setProjectCount(PROJECTS.length);
          }
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  return (
    <section
      id="about"
      ref={inViewRef}
      className="about-section-trigger py-16 md:py-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto"
    >
      {/* Clean Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[var(--border-hairline)]">
        <div className="space-y-2">
          <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
            PROFILE · 00
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
            <ScrambleText text="ABOUT" />
          </h2>
        </div>

        <span className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
          {PERSONAL_DATA.location} · {istTime}
        </span>
      </div>

      {/* Minimalist Architectural Grid */}
      <div ref={countTriggerRef} className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
        {/* Card 1: Identity + Quiet 3D Wireframe (7 cols) */}
        <MinimalTiltCard cursorLabel="PROFILE" className="md:col-span-6 lg:col-span-7 min-h-[270px]">
          <div className="p-6 sm:p-8 h-full flex flex-col sm:flex-row items-stretch justify-between gap-6">
            <div className="flex flex-col justify-between gap-6 flex-1">
              <div className="space-y-2">
                <span className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                  @{PERSONAL_DATA.handle}
                </span>
                <h3 className="font-display text-3xl sm:text-4xl tracking-[-0.03em] uppercase text-[var(--text-primary)]">
                  {PERSONAL_DATA.name}
                </h3>
                <p
                  key={roleIdx}
                  className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[var(--text-secondary)] animate-lyric-line"
                >
                  {ROLES[roleIdx]}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {FOCUS_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tech text-[11px] tracking-[0.1em] uppercase text-[var(--text-secondary)] group-hover:border-[var(--text-muted)] transition-colors"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full sm:w-44 h-40 sm:h-auto shrink-0">
              <MinimalWireframe active={isVisible} />
            </div>
          </div>
        </MinimalTiltCard>

        {/* Card 2: Academic CGPA (5 cols) */}
        <MinimalTiltCard cursorLabel="8.9 CGPA" className="md:col-span-6 lg:col-span-5 min-h-[270px]">
          <div className="p-6 sm:p-8 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
              <span>EDUCATION</span>
              <span>2023 — PRESENT</span>
            </div>

            <div className="my-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-6xl sm:text-7xl tracking-[-0.04em] text-[var(--text-primary)]">
                  {cgpa.toFixed(1)}
                </span>
                <span className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[var(--text-muted)]">
                  / 10 CGPA
                </span>
              </div>
              <div className="mt-4 h-[2px] w-full bg-[var(--border-hairline)] overflow-hidden">
                <div
                  className="h-full bg-[var(--text-primary)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: `${(cgpa / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)] font-mono-tech text-[11px] tracking-[0.14em] uppercase">
              <span className="text-[var(--text-primary)]">MIT-WPU, PUNE</span>
              <span className="text-[var(--text-muted)]">INTEGRATED B.TECH CSE</span>
            </div>
          </div>
        </MinimalTiltCard>

        {/* Card 3: Location (4 cols) */}
        <MinimalTiltCard cursorLabel="PUNE" className="md:col-span-2 lg:col-span-4 min-h-[190px]">
          <div className="p-6 h-full flex flex-col justify-between">
            <span className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
              BASE
            </span>
            <div className="space-y-1 my-2">
              <div className="font-display text-2xl tracking-[-0.02em] uppercase text-[var(--text-primary)]">
                {PERSONAL_DATA.location}
              </div>
              <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--text-muted)]">
                {PERSONAL_DATA.coordinates}
              </div>
            </div>
            <div className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--text-secondary)]">
              UTC+5:30 · {istTime}
            </div>
          </div>
        </MinimalTiltCard>

        {/* Card 4: Recognition (4 cols) */}
        <MinimalTiltCard cursorLabel="HONORS" className="md:col-span-2 lg:col-span-4 min-h-[190px]">
          <div className="p-6 h-full flex flex-col justify-between">
            <span className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
              RECOGNITION
            </span>
            <div className="divide-y divide-[var(--border-hairline)] my-2">
              {RECOGNITION.map((item) => (
                <div
                  key={`${item.title}-${item.year}`}
                  className="py-2 flex items-center justify-between text-xs transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  <span className="text-[var(--text-primary)] font-medium">{item.title}</span>
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {item.year}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </MinimalTiltCard>

        {/* Card 5: Shipped Systems (4 cols) */}
        <MinimalTiltCard cursorLabel="WORKS" className="md:col-span-2 lg:col-span-4 min-h-[190px]">
          <a
            href="#projects"
            onMouseEnter={() => setLabel('PROJECTS')}
            onMouseLeave={() => setLabel(null)}
            className="p-6 h-full flex flex-col justify-between"
          >
            <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
              <span>SHIPPED</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
            <div className="flex items-baseline gap-2 my-2">
              <span className="font-display text-5xl tracking-[-0.04em] text-[var(--text-primary)]">
                {projectCount}+
              </span>
              <span className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                SYSTEMS
              </span>
            </div>
            <div className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              CV · GOVTECH · FINTECH · FULL-STACK
            </div>
          </a>
        </MinimalTiltCard>
      </div>
    </section>
  );
};
