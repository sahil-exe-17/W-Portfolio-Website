import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { PERSONAL_DATA, ProjectCategory } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';

interface CommandItem {
  id: string;
  cmd: string;
  description: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onFilterProjects: (category: ProjectCategory | 'all') => void;
  onNotify: (message: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onFilterProjects,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { theme, toggleTheme } = useTheme();

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: 'filter-cv',
        cmd: './filter --cv',
        description: 'Filter projects by Computer Vision (KInetiQ)',
        run: () => {
          onFilterProjects('cv');
          onNotify('Filtered works: --cv');
        },
      },
      {
        id: 'filter-govtech',
        cmd: './filter --govtech',
        description: 'Filter projects by GovTech & SIH (Prudence AI, India Intern AI)',
        run: () => {
          onFilterProjects('govtech');
          onNotify('Filtered works: --govtech');
        },
      },
      {
        id: 'filter-dsa',
        cmd: './filter --dsa',
        description: 'Filter projects by Data Structures & Audio (TreeNova, StackFlow)',
        run: () => {
          onFilterProjects('dsa');
          onNotify('Filtered works: --dsa');
        },
      },
      {
        id: 'filter-fintech',
        cmd: './filter --fintech',
        description: 'Filter projects by FinTech & PropTech (Crypto Bot, EstateIQ AI)',
        run: () => {
          onFilterProjects('fintech');
          onNotify('Filtered works: --fintech');
        },
      },
      {
        id: 'filter-all',
        cmd: './filter --all',
        description: 'Reset project filter and display all 10 verified works',
        run: () => {
          onFilterProjects('all');
          onNotify('Showing all 10 verified works');
        },
      },
      {
        id: 'theme',
        cmd: './theme',
        description: `Switch theme (current: ${theme.toUpperCase()})`,
        run: () => {
          toggleTheme();
          onNotify(`Theme switched to ${theme === 'dark' ? 'LIGHT' : 'DARK'}`);
        },
      },
      {
        id: 'github',
        cmd: './github',
        description: 'Open GitHub profile (github.com/sahil-exe-17)',
        run: () => {
          window.open(PERSONAL_DATA.github, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'linkedin',
        cmd: './linkedin',
        description: 'Open LinkedIn profile (Sahil Lale)',
        run: () => {
          window.open(PERSONAL_DATA.linkedin, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'email',
        cmd: './email',
        description: `Copy email address (${PERSONAL_DATA.email})`,
        run: async () => {
          try {
            await navigator.clipboard.writeText(PERSONAL_DATA.email);
            onNotify(`Copied ${PERSONAL_DATA.email}`);
          } catch {
            onNotify(PERSONAL_DATA.email);
          }
        },
      },
    ],
    [onFilterProjects, onNotify, theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.cmd.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        filtered[selectedIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIdx, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9995] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command (e.g. ./filter --cv, ./theme, ./email)..."
            className="w-full bg-transparent font-mono-tech text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center font-mono-tech text-xs text-[var(--text-muted)]">
              NO MATCHING COMMAND
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-4 transition-colors ${
                    active
                      ? 'bg-[var(--invert-bg)] text-[var(--invert-text)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono-tech text-xs font-medium">{item.cmd}</div>
                    <div
                      className={`text-xs truncate mt-0.5 ${
                        active ? 'opacity-80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {item.description}
                    </div>
                  </div>
                  <CornerDownLeft className="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between font-mono-tech text-[10px] text-[var(--text-muted)]">
          <span>↑↓ NAVIGATE · ↵ EXECUTE</span>
          <span>ESC CLOSE</span>
        </div>
      </div>
    </div>
  );
};
