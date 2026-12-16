import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { PROJECTS, ProjectCategory } from '../data/portfolioData';
import { ChamferedProjectCard } from './ChamferedProjectCard';
import { ScrambleText } from './ScrambleText';
import { useCursor } from '../context/CursorContext';

interface BentoProjectsSectionProps {
  activeFilter: ProjectCategory | 'all';
  onClearFilter: () => void;
}

export const BentoProjectsSection: React.FC<BentoProjectsSectionProps> = ({
  activeFilter,
  onClearFilter,
}) => {
  const { setLabel } = useCursor();

  const filtered =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeFilter);

  return (
    <section
      id="projects"
      className="py-16 md:py-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[var(--border-hairline)]">
        <div className="space-y-2">
          <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
            SELECTED SYSTEMS · 01 — 10
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
            <ScrambleText text="VERIFIED WORKS" />
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={onClearFilter}
              className="px-3 py-1.5 border border-[var(--border-hairline)] bg-[var(--invert-bg)] text-[var(--invert-text)] font-mono-tech text-[11px] tracking-[0.14em] uppercase inline-flex items-center gap-1.5"
            >
              FILTER: --{activeFilter}
              <X className="w-3 h-3" />
            </button>
          )}
          <Link
            to="/works"
            onMouseEnter={() => setLabel('ARCHIVE')}
            onMouseLeave={() => setLabel(null)}
            className="px-4 py-2 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
          >
            INDEX VIEW
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Asymmetric Bento Grid when showing all 10 */}
      {activeFilter === 'all' ? (
        <div className="space-y-6">
          {/* Row 1: 59% / 39% */}
          <div className="grid grid-cols-1 lg:grid-cols-[59fr_39fr] gap-6">
            <ChamferedProjectCard project={PROJECTS[0]} className="h-full" />
            <ChamferedProjectCard project={PROJECTS[1]} className="h-full" />
          </div>

          {/* Row 2: 39% / 59% */}
          <div className="grid grid-cols-1 lg:grid-cols-[39fr_59fr] gap-6">
            <ChamferedProjectCard project={PROJECTS[2]} className="h-full" />
            <ChamferedProjectCard project={PROJECTS[3]} className="h-full" />
          </div>

          {/* Row 3: 3-column */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ChamferedProjectCard project={PROJECTS[4]} className="h-full" />
            <ChamferedProjectCard project={PROJECTS[5]} className="h-full" />
            <ChamferedProjectCard project={PROJECTS[6]} className="h-full" />
          </div>

          {/* Row 4: 3-column */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ChamferedProjectCard project={PROJECTS[7]} className="h-full" />
            <ChamferedProjectCard project={PROJECTS[8]} className="h-full" />
            <ChamferedProjectCard project={PROJECTS[9]} className="h-full" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <ChamferedProjectCard key={project.id} project={project} className="h-full" />
          ))}
        </div>
      )}
    </section>
  );
};
