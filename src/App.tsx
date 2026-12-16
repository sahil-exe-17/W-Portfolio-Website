import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeProvider } from './context/ThemeContext';
import { CursorProvider } from './context/CursorContext';
import { HeaderNav } from './components/HeaderNav';
import { HeroSection } from './components/HeroSection';
import { VelocityMarquee } from './components/VelocityMarquee';
import { AboutMeSection } from './components/AboutMeSection';
import { BentoProjectsSection } from './components/BentoProjectsSection';
import { NeuralSignalBus } from './components/NeuralSignalBus';
import { LinksMatrixSection } from './components/LinksMatrixSection';
import { OrbitalFooter } from './components/OrbitalFooter';
import { CommandPalette } from './components/CommandPalette';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { BootSequence } from './components/BootSequence';
import { WorksPage } from './pages/WorksPage';
import { ProjectCategory } from './data/portfolioData';
import { useReducedMotion } from './hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const HomePage: React.FC<{
  onOpenCommandPalette: () => void;
  activeFilter: ProjectCategory | 'all';
  onClearFilter: () => void;
  onNotify: (msg: string) => void;
}> = ({ onOpenCommandPalette, activeFilter, onClearFilter, onNotify }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      });

      // Hero Split-Name Scroll Scrub
      gsap.to('.hero-split-left', {
        x: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-split-left',
          start: 'top 25%',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
      gsap.to('.hero-split-right', {
        x: 36,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-split-right',
          start: 'top 25%',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // About HUD 3D Card Reveals
      gsap.from('.about-card-reveal', {
        y: 56,
        rotateX: 12,
        scale: 0.92,
        opacity: 0,
        transformPerspective: 1100,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.about-section-trigger',
          start: 'top 84%',
          once: true,
        },
      });

      // Bento 3D Perspective Card Reveals
      gsap.utils.toArray<HTMLElement>('.bento-card-reveal').forEach((card, i) => {
        gsap.from(card, {
          y: 64,
          rotateX: 10,
          scale: 0.94,
          opacity: 0,
          transformPerspective: 1000,
          duration: 0.85,
          delay: (i % 3) * 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        });
      });

      // Neural Bus Staggered Node Choreography
      gsap.from('.neural-left-node', {
        x: -44,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.neural-bus-trigger',
          start: 'top 82%',
          once: true,
        },
      });
      gsap.from('.neural-right-node', {
        x: 44,
        opacity: 0,
        duration: 0.65,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.neural-bus-trigger',
          start: 'top 82%',
          once: true,
        },
      });
      gsap.from('.neural-hub-node', {
        scale: 0.55,
        rotation: -60,
        opacity: 0,
        duration: 0.85,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.neural-bus-trigger',
          start: 'top 82%',
          once: true,
        },
      });

      // Links Matrix Staggered Wipe-In
      gsap.from('.link-row-reveal', {
        x: -48,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.links-matrix-trigger',
          start: 'top 86%',
          once: true,
        },
      });

      // Footer Monumental Scale Scrub
      gsap.fromTo(
        '.footer-kinetic-title',
        { scale: 0.78, letterSpacing: '0.06em', opacity: 0.35 },
        {
          scale: 1,
          letterSpacing: '-0.05em',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.footer-kinetic-title',
            start: 'top 98%',
            end: 'top 62%',
            scrub: 0.7,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={containerRef}>
      <HeroSection onOpenCommandPalette={onOpenCommandPalette} />
      <VelocityMarquee />
      <AboutMeSection />
      <BentoProjectsSection activeFilter={activeFilter} onClearFilter={onClearFilter} />
      <NeuralSignalBus />
      <LinksMatrixSection onNotify={onNotify} />
    </div>
  );
};

const AppShell: React.FC = () => {
  const [booted, setBooted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ProjectCategory | 'all'>('all');
  const [toast, setToast] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Lenis Smooth Scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  }, []);

  const handleFilterProjects = useCallback(
    (category: ProjectCategory | 'all') => {
      setActiveFilter(category);
      if (location.pathname !== '/') {
        navigate('/');
      }
      setTimeout(() => {
        const el = document.getElementById('projects');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    },
    [location.pathname, navigate]
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
      {!booted && <BootSequence onComplete={() => setBooted(true)} />}
      <ScrollProgressBar />
      <div className="grain-overlay" aria-hidden="true" />
      <HeaderNav onOpenCommandPalette={() => setPaletteOpen(true)} />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              onOpenCommandPalette={() => setPaletteOpen(true)}
              activeFilter={activeFilter}
              onClearFilter={() => setActiveFilter('all')}
              onNotify={showToast}
            />
          }
        />
        <Route path="/works" element={<WorksPage />} />
      </Routes>

      <OrbitalFooter />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onFilterProjects={handleFilterProjects}
        onNotify={showToast}
      />

      {/* Monochrome Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[9998] px-4 py-2.5 border border-[var(--border-hairline)] bg-[var(--invert-bg)] text-[var(--invert-text)] font-mono-tech text-xs tracking-[0.12em] uppercase shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <CursorProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </CursorProvider>
    </ThemeProvider>
  );
}

export default App;
