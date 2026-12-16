import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { PERSONAL_DATA } from '../data/portfolioData';
import { useCursor } from '../context/CursorContext';

export const OrbitalFooter: React.FC = () => {
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [copied, setCopied] = useState(false);
  const { setLabel } = useCursor();

  useEffect(() => {
    const onScroll = () => {
      setOrbitAngle(window.scrollY * 0.14);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_DATA.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] pt-16 pb-10 overflow-hidden">
      <div className="px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto space-y-14">
        {/* Top Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
              CONNECT · PUNE, INDIA
            </span>
            <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
              Open to AI systems engineering, computer vision research, and high-craft full-stack
              collaborations.
            </p>
            <button
              type="button"
              onClick={handleCopyEmail}
              onMouseEnter={() => setLabel('COPY')}
              onMouseLeave={() => setLabel(null)}
              className="mt-2 px-4 py-2.5 border border-[var(--border-hairline)] bg-[var(--bg-card)] font-mono-tech text-xs tracking-[0.1em] inline-flex items-center gap-2.5 hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'COPIED TO CLIPBOARD' : PERSONAL_DATA.email}
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)] block">
              VERIFIED CHANNELS
            </span>
            <div className="flex flex-col gap-2">
              <a
                href={PERSONAL_DATA.github}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setLabel('OPEN ↗')}
                onMouseLeave={() => setLabel(null)}
                className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 w-fit"
              >
                GitHub (@sahil-exe-17)
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={PERSONAL_DATA.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setLabel('OPEN ↗')}
                onMouseLeave={() => setLabel(null)}
                className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 w-fit"
              >
                LinkedIn (Sahil Lale)
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={PERSONAL_DATA.legacyPortfolio}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setLabel('OPEN ↗')}
                onMouseLeave={() => setLabel(null)}
                className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 w-fit"
              >
                Legacy Archive (sahil-tech.netlify.app)
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 flex md:justify-end">
            <button
              type="button"
              onClick={scrollToTop}
              onMouseEnter={() => setLabel('TOP ↑')}
              onMouseLeave={() => setLabel(null)}
              className="px-4 py-3 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-mono-tech tracking-[0.16em] uppercase inline-flex items-center gap-2 hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
            >
              GLIDE TO TOP
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Monumental SAHIL.EXE Display Typography with Parallax Orbiting Satellite Dot */}
        <div className="relative py-6 border-t border-b border-[var(--border-hairline)] select-none overflow-hidden">
          <div className="relative flex items-center justify-center">
            <span
              className="footer-kinetic-title font-display font-bold tracking-[-0.05em] leading-[0.85] text-[clamp(3.6rem,15.5vw,14rem)] uppercase bg-gradient-to-b from-[var(--text-primary)] via-[var(--text-secondary)] to-[var(--text-muted)] bg-clip-text text-transparent"
            >
              SAHIL.EXE
            </span>

            {/* Parallax Orbiting Satellite Dot */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ transform: `rotate(${orbitAngle}deg)` }}
            >
              <div className="w-[72%] h-[1px] relative">
                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[var(--text-primary)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--text-muted)]">
          <span>SAHIL LALE · PUNE, MAHARASHTRA, INDIA</span>
          <span>MONOCHROME EDITORIAL SYSTEM</span>
        </div>
      </div>
    </footer>
  );
};
