import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface BootSequenceProps {
  onComplete: () => void;
}

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [splitting, setSplitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setDone(true);
      onComplete();
      return;
    }

    const duration = 1150;
    const start = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          setSplitting(true);
          setTimeout(() => {
            setDone(true);
            onComplete();
          }, 720);
        }, 160);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, onComplete]);

  if (done) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] pointer-events-auto overflow-hidden select-none"
      aria-label="Loading portfolio"
    >
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-black border-b border-white/20 transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] will-change-transform ${
          splitting ? '-translate-y-full' : 'translate-y-0'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-black border-t border-white/20 transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] will-change-transform ${
          splitting ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      <div
        className={`relative z-10 w-full h-full flex flex-col justify-between p-6 sm:p-10 text-white transition-opacity duration-300 ${
          splitting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.2em] uppercase text-neutral-400">
          <span>PUNE · 18.5204° N · 73.8567° E</span>
          <button
            type="button"
            onClick={() => {
              setSplitting(true);
              setTimeout(() => {
                setDone(true);
                onComplete();
              }, 350);
            }}
            className="px-2.5 py-1 border border-neutral-700 hover:bg-white hover:text-black transition-colors"
          >
            SKIP →
          </button>
        </div>

        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="font-display font-bold tracking-[-0.06em] leading-none text-[clamp(4rem,16vw,11rem)] text-white tabular-nums">
            {String(progress).padStart(3, '0')}
            <span className="text-neutral-600 text-[0.42em] align-top ml-1">%</span>
          </div>
          <div className="w-64 sm:w-96 h-[1.5px] bg-neutral-800 overflow-hidden">
            <div
              className="h-full bg-white will-change-transform"
              style={{ transform: `scaleX(${progress / 100})`, transformOrigin: 'left' }}
            />
          </div>
          <div className="font-display text-base sm:text-xl font-bold tracking-[0.3em] uppercase text-white pt-1">
            SAHIL LALE
          </div>
        </div>

        <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] uppercase text-neutral-500">
          <span>MONOCHROME EDITORIAL SYSTEM</span>
          <span>SYS · 2026</span>
        </div>
      </div>
    </div>
  );
};
