import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PERSONAL_DATA } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';

interface LinksMatrixSectionProps {
  onNotify: (msg: string) => void;
}

export const LinksMatrixSection: React.FC<LinksMatrixSectionProps> = ({ onNotify }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(PERSONAL_DATA.email);
      setCopied(true);
      onNotify(`Copied ${PERSONAL_DATA.email}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(PERSONAL_DATA.email);
    }
  };

  const channels = [
    {
      index: '01',
      name: 'GITHUB',
      handle: 'github.com/sahil-exe-17',
      tag: 'REPOSITORIES & SOURCE',
      href: PERSONAL_DATA.github,
      external: true,
    },
    {
      index: '02',
      name: 'LINKEDIN',
      handle: 'linkedin.com/in/sahil-lale-199072355',
      tag: 'EXPERIENCE & NETWORK',
      href: PERSONAL_DATA.linkedin,
      external: true,
    },
    {
      index: '03',
      name: 'DIRECT EMAIL',
      handle: PERSONAL_DATA.email,
      tag: copied ? 'COPIED TO CLIPBOARD' : 'CLICK TO COPY ADDRESS',
      href: `mailto:${PERSONAL_DATA.email}`,
      onClick: handleCopyEmail,
      isCopy: true,
    },
    {
      index: '04',
      name: 'LEGACY ARCHIVE',
      handle: 'sahil-tech.netlify.app',
      tag: 'PREVIOUS EDITION',
      href: PERSONAL_DATA.legacyPortfolio,
      external: true,
    },
  ];

  return (
    <section className="py-16 md:py-24 px-5 sm:px-8 lg:px-12 max-w-[1440px] mx-auto">
      <div className="pb-8 mb-10 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
            DIRECT CHANNELS · SIGNAL MATRIX
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] uppercase text-[var(--text-primary)]">
            <ScrambleText text="CONNECT & LINKS" />
          </h2>
        </div>
        <span className="font-mono-tech text-xs text-[var(--text-muted)]">
          PUNE, MAHARASHTRA · INDIA
        </span>
      </div>

      <div className="links-matrix-trigger border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
        {channels.map((ch) => (
          <a
            key={ch.index}
            href={ch.href}
            target={ch.external ? '_blank' : undefined}
            rel={ch.external ? 'noopener noreferrer' : undefined}
            onClick={ch.onClick}
            className="link-row-reveal group relative block overflow-hidden bg-[var(--bg-card)] transition-colors duration-300"
          >
            {/* Kinetic Curtain Sweep on Hover */}
            <div
              className="pointer-events-none absolute inset-0 bg-[var(--invert-bg)] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              aria-hidden="true"
            />

            <div className="relative z-10 px-5 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group-hover:text-[var(--invert-text)] transition-colors duration-200">
              <div className="flex items-baseline gap-5 sm:gap-8">
                <span className="font-mono-tech text-xs text-[var(--text-muted)] group-hover:text-[var(--invert-text)] group-hover:opacity-70">
                  {ch.index}
                </span>
                <div>
                  <div className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.02em] uppercase transition-transform duration-300 group-hover:translate-x-2">
                    {ch.name}
                  </div>
                  <div className="font-mono-tech text-xs text-[var(--text-muted)] group-hover:text-[var(--invert-text)] group-hover:opacity-75 mt-1">
                    {ch.handle}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase px-2.5 py-1 border border-[var(--border-hairline)] group-hover:border-current">
                  {ch.tag}
                </span>
                <span className="w-9 h-9 border border-[var(--border-hairline)] group-hover:border-current flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                  {ch.isCopy ? (
                    copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
