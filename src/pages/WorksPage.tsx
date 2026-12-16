import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PROJECTS, ProjectCategory } from '../data/portfolioData';
import { ChamferedProjectCard } from '../components/ChamferedProjectCard';
import { ScrambleText } from '../components/ScrambleText';
import { useCursor } from '../context/CursorContext';

const CATEGORIES: { key: ProjectCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'ALL (10)' },
  { key: 'cv', label: '--CV' },
  { key: 'govtech', label: '--GOVTECH' },
  { key: 'dsa', label: '--DSA' },
  { key: 'fintech', label: '--FINTECH' },
  { key: 'fullstack', label: '--FULLSTACK' },
];

export const WorksPage: React.FC = () => {
  const [category, setCategory] = useState<ProjectCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const { setLabel } = useCursor();

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catMatch = category === 'all' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <main className="pt-28 pb-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto min-h-screen">
      {/* Top Breadcrumb & Title */}
      <div className="pb-8 mb-10 border-b border-[var(--border-hairline)] space-y-6">
        <Link
          to="/"
          onMouseEnter={() => setLabel('BACK')}
          onMouseLeave={() => setLabel(null)}
          className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.16em] uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          RETURN TO OVERVIEW
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
              ARCHIVE · COMPLETE INDEX
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
              <ScrambleText text="ALL WORKS" />
            </h1>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search systems, stacks, tags..."
              className="w-full pl-10 pr-4 py-2.5 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                onMouseEnter={() => setLabel('FILTER')}
                onMouseLeave={() => setLabel(null)}
                className={`px-3.5 py-1.5 border font-mono-tech text-[11px] tracking-[0.14em] uppercase transition-colors ${
                  active
                    ? 'bg-[var(--invert-bg)] text-[var(--invert-text)] border-[var(--invert-bg)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {filteredProjects.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-12 text-center space-y-3">
          <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[var(--text-muted)]">
            NO MATCHING SYSTEMS FOUND
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="px-4 py-2 border border-[var(--border-hairline)] bg-[var(--invert-bg)] text-[var(--invert-text)] font-mono-tech text-xs tracking-[0.14em] uppercase"
          >
            RESET FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ChamferedProjectCard key={project.id} project={project} className="h-full" />
          ))}
        </div>
      )}
    </main>
  );
};
