import React, { useMemo, useState } from 'react';
import { NEURAL_FRAMEWORKS, NEURAL_LANGUAGES } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';
import { useCursor } from '../context/CursorContext';

export const NeuralSignalBus: React.FC = () => {
  const [activeLang, setActiveLang] = useState<string | null>(null);
  const { setLabel } = useCursor();

  const activeTargets = useMemo(() => {
    if (!activeLang) return new Set<string>();
    const found = NEURAL_LANGUAGES.find((l) => l.id === activeLang);
    return new Set(found ? found.targets : []);
  }, [activeLang]);

  // Normalized SVG viewBox 1000 x 520
  const leftNodes = useMemo(
    () =>
      NEURAL_LANGUAGES.map((lang, idx) => ({
        ...lang,
        x: 160,
        y: 55 + idx * ((520 - 110) / (NEURAL_LANGUAGES.length - 1)),
      })),
    []
  );

  const rightNodes = useMemo(
    () =>
      NEURAL_FRAMEWORKS.map((fw, idx) => ({
        ...fw,
        x: 840,
        y: 36 + idx * ((520 - 72) / (NEURAL_FRAMEWORKS.length - 1)),
      })),
    []
  );

  const hubX = 500;
  const hubY = 260;

  return (
    <section className="py-16 md:py-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto">
      <div className="pb-8 mb-10 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
            ARCHITECTURE · SIGNAL BUS
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
            <ScrambleText text="TECH STACK MATRIX" />
          </h2>
        </div>
        <span className="font-mono-tech text-xs text-[var(--text-muted)]">
          HOVER ANY LANGUAGE NODE TO TRACE SYNAPTIC PATHS
        </span>
      </div>

      {/* Desktop Interactive Neural Signal Bus */}
      <div className="hidden lg:block relative border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
        <div className="relative w-full h-[520px]">
          {/* SVG Bezier Synaptic Connections */}
          <svg
            viewBox="0 0 1000 520"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            <defs>
              <style>{`
                @keyframes pulseFlow {
                  from { stroke-dashoffset: 48; }
                  to { stroke-dashoffset: 0; }
                }
                .synapse-active {
                  stroke-dasharray: 8 6;
                  animation: pulseFlow 0.75s linear infinite;
                }
                .synapse-idle {
                  stroke-dasharray: 4 6;
                  animation: pulseFlow 3.5s linear infinite;
                }
              `}</style>
            </defs>

            {/* Left -> Hub Bezier Curves */}
            {leftNodes.map((node) => {
              const isHot = activeLang === node.id;
              const d = `M ${node.x + 70} ${node.y} C ${hubX - 140} ${node.y}, ${hubX - 110} ${hubY}, ${hubX - 54} ${hubY}`;
              return (
                <g key={node.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isHot ? 'var(--text-primary)' : 'var(--border-hairline)'}
                    strokeWidth={isHot ? 1.8 : 1}
                    opacity={activeLang && !isHot ? 0.25 : 1}
                  />
                  {isHot && (
                    <path
                      d={d}
                      fill="none"
                      stroke="var(--text-primary)"
                      strokeWidth="2.2"
                      className="synapse-active"
                    />
                  )}
                </g>
              );
            })}

            {/* Hub -> Right Bezier Curves */}
            {rightNodes.map((node) => {
              const isHot = activeTargets.has(node.id);
              const d = `M ${hubX + 54} ${hubY} C ${hubX + 110} ${hubY}, ${hubX + 140} ${node.y}, ${node.x - 75} ${node.y}`;
              return (
                <g key={node.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isHot ? 'var(--text-primary)' : 'var(--border-hairline)'}
                    strokeWidth={isHot ? 1.8 : 1}
                    opacity={activeLang && !isHot ? 0.22 : 0.85}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--text-primary)"
                    strokeWidth={isHot ? 2.2 : 0.8}
                    className={isHot ? 'synapse-active' : 'synapse-idle'}
                    opacity={isHot ? 1 : activeLang ? 0.1 : 0.25}
                  />
                </g>
              );
            })}
          </svg>

          {/* Left Column: Languages */}
          <div className="neural-bus-trigger absolute inset-y-0 left-0 w-[230px] flex flex-col justify-between py-6 z-10">
            {NEURAL_LANGUAGES.map((lang) => {
              const isHot = activeLang === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onMouseEnter={() => {
                    setActiveLang(lang.id);
                    setLabel('TRACE');
                  }}
                  onMouseLeave={() => {
                    setActiveLang(null);
                    setLabel(null);
                  }}
                  onFocus={() => setActiveLang(lang.id)}
                  onBlur={() => setActiveLang(null)}
                  className={`neural-left-node w-full px-4 py-2.5 border text-left flex items-center justify-between transition-all ${
                    isHot
                      ? 'bg-[var(--invert-bg)] text-[var(--invert-text)] border-[var(--invert-bg)] translate-x-1.5'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
                  }`}
                >
                  <span className="text-xs font-semibold tracking-[0.12em] uppercase">
                    {lang.name}
                  </span>
                  <span className="font-mono-tech text-[10px] opacity-60">
                    {lang.targets.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center: Rotating SAHIL Core Hub */}
          <div className="neural-hub-node absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full border border-dashed border-[var(--text-muted)] ${
                  activeLang ? 'animate-[vinylSpin_4s_linear_infinite]' : 'animate-[vinylSpin_14s_linear_infinite]'
                }`}
              />
              <div className="w-20 h-20 rounded-full border border-[var(--text-primary)] bg-[var(--bg-canvas)] flex flex-col items-center justify-center">
                <span className="font-display font-bold text-xs tracking-[0.2em] text-[var(--text-primary)]">
                  SAHIL
                </span>
                <span className="font-mono-tech text-[8px] tracking-[0.16em] text-[var(--text-muted)] mt-0.5">
                  CORE BUS
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Frameworks & Engines */}
          <div className="absolute inset-y-0 right-0 w-[235px] flex flex-col justify-between py-2.5 z-10">
            {NEURAL_FRAMEWORKS.map((fw) => {
              const isHot = activeTargets.has(fw.id);
              return (
                <div
                  key={fw.id}
                  className={`neural-right-node px-3.5 py-1.5 border text-right flex items-center justify-between transition-all ${
                    isHot
                      ? 'bg-[var(--invert-bg)] text-[var(--invert-text)] border-[var(--invert-bg)] -translate-x-1.5'
                      : activeLang
                      ? 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-hairline)] opacity-50'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isHot ? 'bg-[var(--invert-text)]' : 'bg-[var(--text-muted)]'
                    }`}
                  />
                  <span className="text-[11px] font-medium tracking-[0.1em] uppercase">
                    {fw.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Responsive Stack */}
      <div className="lg:hidden space-y-6 border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
        <div className="space-y-3">
          <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
            LANGUAGES (TAP TO HIGHLIGHT)
          </div>
          <div className="flex flex-wrap gap-2">
            {NEURAL_LANGUAGES.map((lang) => {
              const isHot = activeLang === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setActiveLang((prev) => (prev === lang.id ? null : lang.id))}
                  className={`px-3 py-1.5 border text-xs font-medium uppercase tracking-[0.1em] ${
                    isHot
                      ? 'bg-[var(--invert-bg)] text-[var(--invert-text)] border-[var(--invert-bg)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {lang.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
          <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
            FRAMEWORKS & ENGINES
          </div>
          <div className="flex flex-wrap gap-2">
            {NEURAL_FRAMEWORKS.map((fw) => {
              const isHot = activeTargets.has(fw.id);
              return (
                <span
                  key={fw.id}
                  className={`px-3 py-1.5 border text-xs font-medium uppercase tracking-[0.08em] ${
                    isHot
                      ? 'bg-[var(--invert-bg)] text-[var(--invert-text)] border-[var(--invert-bg)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {fw.name}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
