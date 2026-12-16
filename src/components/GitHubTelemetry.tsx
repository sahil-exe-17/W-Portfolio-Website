import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, GitBranch } from 'lucide-react';
import { PERSONAL_DATA } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useCursor } from '../context/CursorContext';
import { ScrambleText } from './ScrambleText';

interface RepoInfo {
  name: string;
  description: string | null;
  pushed_at: string;
  language: string | null;
  html_url: string;
}

interface TelemetryState {
  publicRepos: number;
  followers: number;
  latestRepo: {
    name: string;
    description: string;
    relativeTime: string;
    url: string;
  };
  languages: { name: string; pct: number }[];
  source: 'live' | 'fallback';
}

const FALLBACK_TELEMETRY: TelemetryState = {
  publicRepos: 18,
  followers: 12,
  latestRepo: {
    name: 'Prudence-ai',
    description: 'Automated architectural & civil blueprint compliance engine (SIH 2026)',
    relativeTime: 'recently pushed',
    url: 'https://github.com/sahil-exe-17/Prudence-ai',
  },
  languages: [
    { name: 'TypeScript', pct: 42 },
    { name: 'Python', pct: 34 },
    { name: 'JavaScript', pct: 14 },
    { name: 'C++', pct: 10 },
  ],
  source: 'fallback',
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export const GitHubTelemetry: React.FC = () => {
  const [telemetry, setTelemetry] = useState<TelemetryState>(FALLBACK_TELEMETRY);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrubRef = useRef<{ x: number; active: boolean }>({ x: 0.5, active: false });
  const { theme } = useTheme();
  const { ref: sectionRef, isVisible } = useInViewPause<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const { setLabel } = useCursor();

  useEffect(() => {
    let cancelled = false;

    async function fetchGitHub() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch('https://api.github.com/users/sahil-exe-17'),
          fetch('https://api.github.com/users/sahil-exe-17/repos?sort=pushed&per_page=30'),
        ]);
        if (!userRes.ok || !reposRes.ok) return;

        const userData = (await userRes.json()) as {
          public_repos?: number;
          followers?: number;
        };
        const reposData = (await reposRes.json()) as RepoInfo[];
        if (cancelled || !Array.isArray(reposData) || reposData.length === 0) return;

        const latest = reposData[0];
        const langCounts: Record<string, number> = {};
        let total = 0;

        for (const r of reposData) {
          if (r.language) {
            langCounts[r.language] = (langCounts[r.language] || 0) + 1;
            total++;
          }
        }

        const sortedLangs = Object.entries(langCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, count]) => ({
            name,
            pct: Math.max(5, Math.round((count / Math.max(1, total)) * 100)),
          }));

        setTelemetry({
          publicRepos: userData.public_repos ?? FALLBACK_TELEMETRY.publicRepos,
          followers: userData.followers ?? FALLBACK_TELEMETRY.followers,
          latestRepo: {
            name: latest.name,
            description: latest.description || 'Active repository commit',
            relativeTime: formatRelativeTime(latest.pushed_at),
            url: latest.html_url,
          },
          languages: sortedLangs.length > 0 ? sortedLangs : FALLBACK_TELEMETRY.languages,
          source: 'live',
        });
      } catch {
        // Graceful fallback already set
      }
    }

    fetchGitHub();
    return () => {
      cancelled = true;
    };
  }, []);

  // Joy Division Unknown Pleasures-style Contribution Ridge Wave
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;
    let rafId = 0;
    let phase = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(180, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      if (!isVisible) return;
      if (!reducedMotion) {
        phase += 0.018;
      }

      ctx.clearRect(0, 0, width, height);

      const bgColor = theme === 'dark' ? '#080808' : '#FAFAFA';
      const strokeColor = theme === 'dark' ? '#FFFFFF' : '#000000';
      const mutedStroke = theme === 'dark' ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.28)';

      const ridges = 22;
      const points = 72;
      const topPad = 24;
      const bottomPad = 14;
      const stepY = (height - topPad - bottomPad) / (ridges - 1);

      for (let r = 0; r < ridges; r++) {
        const baseY = topPad + r * stepY;

        ctx.beginPath();
        ctx.moveTo(0, baseY);

        for (let p = 0; p <= points; p++) {
          const x = (p / points) * width;
          const normX = p / points;
          // Gaussian envelope centered slightly right-of-center + tactile pointer lift
          const centerTarget = scrubRef.current.active ? scrubRef.current.x : 0.5;
          const distFromCenter = Math.abs(normX - centerTarget);
          const envelope = Math.exp(-Math.pow(distFromCenter * 3.4, 2));

          // Multi-frequency deterministic ridge terrain
          const wave1 = Math.sin(normX * 14 + r * 0.9 + phase) * 14;
          const wave2 = Math.cos(normX * 27 - r * 1.3 - phase * 0.6) * 8;
          const spike = Math.max(0, Math.sin(normX * 42 + r * 2.1)) * 12;

          const lift = envelope * (Math.abs(wave1 + wave2) + spike);
          const y = baseY - lift;

          ctx.lineTo(x, y);
        }

        // Occlude ridges behind by filling down to base
        ctx.lineTo(width, baseY + 30);
        ctx.lineTo(0, baseY + 30);
        ctx.closePath();
        ctx.fillStyle = bgColor;
        ctx.fill();

        // Stroke ridge crest
        ctx.beginPath();
        for (let p = 0; p <= points; p++) {
          const x = (p / points) * width;
          const normX = p / points;
          const centerTarget = scrubRef.current.active ? scrubRef.current.x : 0.5;
          const distFromCenter = Math.abs(normX - centerTarget);
          const envelope = Math.exp(-Math.pow(distFromCenter * 3.4, 2));
          const wave1 = Math.sin(normX * 14 + r * 0.9 + phase) * 14;
          const wave2 = Math.cos(normX * 27 - r * 1.3 - phase * 0.6) * 8;
          const spike = Math.max(0, Math.sin(normX * 42 + r * 2.1)) * 12;
          const lift = envelope * (Math.abs(wave1 + wave2) + spike);
          const y = baseY - lift;
          if (p === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = r % 3 === 0 ? strokeColor : mutedStroke;
        ctx.lineWidth = r % 3 === 0 ? 1.2 : 0.85;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [theme, isVisible, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto"
    >
      <div className="pb-8 mb-10 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
            GITHUB TELEMETRY · @{PERSONAL_DATA.handle}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
            <ScrambleText text="CONTRIBUTION TERRAIN" />
          </h2>
        </div>

        <a
          href={PERSONAL_DATA.github}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setLabel('GITHUB ↗')}
          onMouseLeave={() => setLabel(null)}
          className="px-4 py-2 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
        >
          PROFILE ({telemetry.publicRepos} REPOS)
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)]">
        {/* Recently Updated Bar */}
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <GitBranch className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] shrink-0">
              RECENTLY UPDATED:
            </span>
            <a
              href={telemetry.latestRepo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[var(--text-primary)] hover:underline truncate"
            >
              {telemetry.latestRepo.name}
            </a>
            <span className="hidden sm:inline text-xs text-[var(--text-muted)] truncate">
              — {telemetry.latestRepo.description}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {telemetry.latestRepo.relativeTime}
            </span>
            <span className="px-2 py-0.5 border border-[var(--border-hairline)] font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              {telemetry.source === 'live' ? 'LIVE API' : 'CACHED'}
            </span>
          </div>
        </div>

        {/* Contribution Ridge Wave Canvas */}
        <div
          className="relative w-full h-56 sm:h-64 overflow-hidden"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            scrubRef.current = {
              x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
              active: true,
            };
          }}
          onPointerLeave={() => {
            scrubRef.current.active = false;
          }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label="Monochrome contribution ridge wave terrain"
          />
          <span className="pointer-events-none absolute top-3 left-4 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
            PULSAR RIDGE · HOVER TO SCRUB TERRAIN
          </span>
        </div>

        {/* Top Languages Segmented Monochrome Bar */}
        <div className="p-5 border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
              TOP LANGUAGES DISTRIBUTION
            </span>
            <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {telemetry.publicRepos} PUBLIC REPOSITORIES
            </span>
          </div>

          <div className="w-full h-3 flex border border-[var(--border-hairline)] overflow-hidden">
            {telemetry.languages.map((lang, idx) => {
              const opacities = [1, 0.68, 0.42, 0.22];
              return (
                <div
                  key={lang.name}
                  style={{
                    width: `${lang.pct}%`,
                    backgroundColor: 'var(--text-primary)',
                    opacity: opacities[idx % opacities.length],
                  }}
                  title={`${lang.name}: ${lang.pct}%`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
            {telemetry.languages.map((lang, idx) => {
              const opacities = [1, 0.68, 0.42, 0.22];
              return (
                <div key={lang.name} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 inline-block border border-[var(--border-hairline)]"
                    style={{
                      backgroundColor: 'var(--text-primary)',
                      opacity: opacities[idx % opacities.length],
                    }}
                  />
                  <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                    {lang.name}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {lang.pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
