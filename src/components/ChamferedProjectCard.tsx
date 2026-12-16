import React, { useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ProjectSchematic } from './ProjectSchematic';
import { useCursor } from '../context/CursorContext';

interface ChamferedProjectCardProps {
  project: ProjectItem;
  className?: string;
}

export const ChamferedProjectCard: React.FC<ChamferedProjectCardProps> = ({
  project,
  className = '',
}) => {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const { setLabel } = useCursor();

  const primaryUrl = project.liveUrl || project.repoUrl;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 7;
    const rx = -(ny - 0.5) * 7;
    setTilt({ rx, ry, gx: nx * 100, gy: ny * 100 });
  };

  return (
    <article
      className={`bento-card-reveal group relative bg-[var(--bg-card)] chamfer-card transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{
        transform: hovered
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setHovered(true);
        setLabel(primaryUrl ? 'OPEN ↗' : 'VIEW');
      }}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
        setLabel(null);
      }}
    >
      {/* Monochrome Specular Glare */}
      <div
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 0.09 : 0,
          background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, var(--text-primary), transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Giant Watermarked Index */}
      <span
        className="pointer-events-none absolute right-4 bottom-2 z-0 font-display font-bold text-[5.5rem] leading-none tracking-tighter text-[var(--text-primary)] opacity-[0.035] select-none transition-transform duration-300 group-hover:-translate-y-2"
        aria-hidden="true"
      >
        {project.index}
      </span>
      {/* Polygonal SVG border with animated laser stroke-dashoffset perimeter trace */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon
          points="0,0 94,0 100,8 100,100 6,100 0,92"
          fill="none"
          stroke="var(--border-hairline)"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
        <polygon
          points="0,0 94,0 100,8 100,100 6,100 0,92"
          fill="none"
          stroke="var(--text-primary)"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={hovered ? 0 : 100}
          style={{ transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>

      <div className="beat-dance-card relative z-20 p-5 sm:p-6 flex flex-col justify-between h-full gap-5">
        {/* Top Notched Header Bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              {project.index}
            </span>
            {project.badge && (
              <span className="px-2 py-0.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[var(--text-secondary)]">
                {project.badge}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={(e) => {
                  e.stopPropagation();
                  setLabel('CODE ↗');
                }}
                onMouseLeave={() => setLabel(primaryUrl ? 'OPEN ↗' : 'VIEW')}
                aria-label={`${project.title} GitHub repository`}
                className="p-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={(e) => {
                  e.stopPropagation();
                  setLabel('LIVE ↗');
                }}
                onMouseLeave={() => setLabel(primaryUrl ? 'OPEN ↗' : 'VIEW')}
                aria-label={`${project.title} live deployment`}
                className="p-1.5 border border-[var(--border-hairline)] bg-[var(--invert-bg)] text-[var(--invert-text)] hover:opacity-80 transition-opacity"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Interactive Mini-Schematic */}
        <ProjectSchematic type={project.schematic} hovered={hovered} />

        {/* Title & Description */}
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {project.title}
          </h3>
          <p className="text-xs font-medium tracking-[0.06em] uppercase text-[var(--text-muted)]">
            {project.subtitle}
          </p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.description}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-hairline)]">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-[10px] font-mono-tech tracking-[0.08em] uppercase text-[var(--text-muted)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
};
