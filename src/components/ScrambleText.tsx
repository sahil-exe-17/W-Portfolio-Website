import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

/**
 * Clean masked editorial slide-up reveal on scroll.
 */
export const ScrambleText: React.FC<ScrambleTextProps> = ({ text, className = '' }) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <span ref={ref} className={`inline-block overflow-hidden align-bottom ${className}`}>
      <span
        className="inline-block will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: visible ? 'translateY(0%)' : 'translateY(110%)',
        }}
      >
        {text}
      </span>
    </span>
  );
};
