import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const MARQUEE_ITEMS = [
  'SAHIL LALE',
  'PUNE · INDIA',
  'AI SYSTEMS',
  'COMPUTER VISION',
  'FULL-STACK ARCHITECTURE',
  'SIH 2025 & 2026',
  'MIT-WPU · 8.9 CGPA',
  'REACT 19 · TYPESCRIPT · THREE.JS',
];

export const VelocityMarquee: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    let offset = 0;
    let lastScrollY = window.scrollY;
    let velocity = 0;
    let rafId = 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      velocity = Math.max(-18, Math.min(18, delta * 0.35));
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = () => {
      // Base speed + scroll velocity boost, then decay velocity smoothly
      const speed = 0.65 + Math.abs(velocity) * 0.45;
      const dir = velocity < -0.5 ? -1 : 1;
      offset += speed * dir;
      velocity *= 0.92;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (offset >= halfWidth) offset -= halfWidth;
        if (offset < 0) offset += halfWidth;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  const renderedStrip = (
    <div className="flex items-center shrink-0">
      {MARQUEE_ITEMS.map((item, idx) => (
        <React.Fragment key={idx}>
          <span className="px-6 text-xs font-medium tracking-[0.24em] uppercase text-[var(--text-secondary)] whitespace-nowrap">
            {item}
          </span>
          <span className="text-[var(--text-muted)] text-xs select-none">·</span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="w-full border-t border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3.5 overflow-hidden select-none">
      <div ref={trackRef} className="flex w-max will-change-transform">
        {renderedStrip}
        {renderedStrip}
      </div>
    </div>
  );
};
