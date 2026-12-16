import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Command } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PERSONAL_DATA, ROLES } from '../data/portfolioData';
import { HalftonePortrait } from './HalftonePortrait';
import { AudioEngineWidget } from './AudioEngineWidget';
import { Gyro3D } from './Gyro3D';
import { useCursor } from '../context/CursorContext';

interface HeroSectionProps {
  onOpenCommandPalette: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenCommandPalette }) => {
  const [roleIndex, setRoleIndex] = useState(0);
  const { setLabel } = useCursor();

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative pt-24 pb-12 md:pt-28 md:pb-16 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: ASCII Matrix Portrait */}
        <div className="lg:col-span-5 hero-reveal">
          <div className="beat-dance-portrait">
            <HalftonePortrait />
          </div>
        </div>

        {/* Right Column: Monumental Split-Weight Typography + Spec Strip + 3D Gyro */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8 hero-reveal">
          {/* Top Location & Coordinates */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div className="flex items-center gap-3">
              <span className="inline-block w-2 h-2 bg-[var(--text-primary)]" />
              <span className="text-xs font-medium tracking-[0.22em] uppercase text-[var(--text-primary)]">
                {PERSONAL_DATA.location}
              </span>
            </div>
            <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--text-muted)]">
              {PERSONAL_DATA.coordinates}
            </span>
          </div>

          {/* Giant Split-Weight Display Name */}
          <div className="space-y-2 select-none">
            <h1 className="beat-dance-hero font-display font-bold tracking-[-0.04em] leading-[0.86] text-[clamp(4.2rem,11.5vw,9.2rem)] uppercase">
              <span className="hero-split-left block text-[var(--text-primary)] will-change-transform">
                {PERSONAL_DATA.firstName}
              </span>
              <span className="hero-split-right block text-stroke-sweep will-change-transform">
                {PERSONAL_DATA.lastName}
              </span>
            </h1>

            {/* Rotating Role Subtitle */}
            <div className="pt-3 flex items-center gap-3 h-8 overflow-hidden">
              <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--text-muted)]">
                ROLE ·
              </span>
              <span
                key={roleIndex}
                className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-[var(--text-secondary)] transition-opacity duration-300"
              >
                {ROLES[roleIndex]}
              </span>
            </div>
          </div>

          {/* Clean 3-Row Spec Strip */}
          <div className="border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
              <span className="sm:col-span-3 font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                EDUCATION
              </span>
              <span className="sm:col-span-9 text-sm text-[var(--text-secondary)]">
                {PERSONAL_DATA.education}
              </span>
            </div>

            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
              <span className="sm:col-span-3 font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                FOCUS
              </span>
              <span className="sm:col-span-9 text-sm text-[var(--text-secondary)]">
                {PERSONAL_DATA.focus}
              </span>
            </div>

            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
              <span className="sm:col-span-3 font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                HACKATHONS
              </span>
              <span className="sm:col-span-9 text-sm text-[var(--text-secondary)]">
                {PERSONAL_DATA.hackathons}
              </span>
            </div>
          </div>

          {/* Bottom Row: Interactive Actions + 3D Wireframe Gyro */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/works"
                onMouseEnter={() => setLabel('EXPLORE')}
                onMouseLeave={() => setLabel(null)}
                className="px-5 py-3 bg-[var(--invert-bg)] text-[var(--invert-text)] text-xs font-semibold tracking-[0.18em] uppercase inline-flex items-center gap-2 hover:opacity-85 transition-opacity"
              >
                ALL WORKS (10)
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={onOpenCommandPalette}
                onMouseEnter={() => setLabel('CMD')}
                onMouseLeave={() => setLabel(null)}
                className="px-4 py-3 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-mono-tech tracking-[0.12em] uppercase inline-flex items-center gap-2 hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
              >
                <Command className="w-3.5 h-3.5" />
                CTRL + K
              </button>

              <a
                href={PERSONAL_DATA.github}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setLabel('OPEN ↗')}
                onMouseLeave={() => setLabel(null)}
                className="px-4 py-3 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
              >
                GITHUB
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <Gyro3D />
          </div>
        </div>
      </div>

      {/* Full-Width Monumental Multi-Platform Sonic Deck */}
      <div className="mt-10 hero-reveal">
        <AudioEngineWidget />
      </div>
    </section>
  );
};
