import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCursor } from '../context/CursorContext';
import { PERSONAL_DATA } from '../data/portfolioData';

interface HeaderNavProps {
  onOpenCommandPalette: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({ onOpenCommandPalette }) => {
  const { theme, toggleTheme } = useTheme();
  const { setLabel } = useCursor();
  const location = useLocation();

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        {/* Left Identity */}
        <Link
          to="/"
          onMouseEnter={() => setLabel('HOME')}
          onMouseLeave={() => setLabel(null)}
          className="flex items-center gap-2.5 group"
        >
          <span className="w-2.5 h-2.5 bg-[var(--text-primary)] inline-block transition-transform group-hover:rotate-45" />
          <span className="font-display font-bold text-sm tracking-[0.16em] uppercase text-[var(--text-primary)]">
            {PERSONAL_DATA.name}
          </span>
        </Link>

        {/* Center/Right Navigation & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="hidden sm:flex items-center gap-1 mr-2">
            <Link
              to="/"
              onMouseEnter={() => setLabel('INDEX')}
              onMouseLeave={() => setLabel(null)}
              className={`px-3 py-1.5 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                location.pathname === '/'
                  ? 'text-[var(--text-primary)] underline underline-offset-4'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              OVERVIEW
            </Link>
            <a
              href="/#about"
              onMouseEnter={() => setLabel('ABOUT')}
              onMouseLeave={() => setLabel(null)}
              className="px-3 py-1.5 text-xs font-medium tracking-[0.16em] uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              ABOUT
            </a>
            <Link
              to="/works"
              onMouseEnter={() => setLabel('WORKS')}
              onMouseLeave={() => setLabel(null)}
              className={`px-3 py-1.5 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                location.pathname === '/works'
                  ? 'text-[var(--text-primary)] underline underline-offset-4'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              WORKS (10)
            </Link>
          </nav>

          {/* Search / Command Palette Pill */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            onMouseEnter={() => setLabel('CMD')}
            onMouseLeave={() => setLabel(null)}
            className="px-3 py-1.5 border border-[var(--border-hairline)] bg-[var(--bg-card)] flex items-center gap-2 hover:border-[var(--text-primary)] transition-colors"
            aria-label="Open Command Palette"
          >
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span className="hidden md:inline font-mono-tech text-[11px] text-[var(--text-muted)]">
              COMMAND
            </span>
            <kbd className="font-mono-tech text-[10px] px-1.5 py-0.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
              Ctrl+K
            </kbd>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            onMouseEnter={() => setLabel(theme === 'dark' ? 'LIGHT' : 'DARK')}
            onMouseLeave={() => setLabel(null)}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="p-2 border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
