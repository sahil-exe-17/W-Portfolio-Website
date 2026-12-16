import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Full-viewport subtle monochrome kinetic warp grid & particle field
 * that ripples with pointer movement and scroll velocity.
 */
export const KineticBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: width * 0.5, y: height * 0.5, tx: width * 0.5, ty: height * 0.5 };
    let scrollVel = 0;
    let lastScroll = window.scrollY;

    const onMove = (e: MouseEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    const onScroll = () => {
      const nowY = window.scrollY;
      scrollVel = Math.max(-25, Math.min(25, (nowY - lastScroll) * 0.4));
      lastScroll = nowY;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    let t = 0;

    const draw = () => {
      t += 0.015;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      scrollVel *= 0.92;

      ctx.clearRect(0, 0, width, height);

      const strokeRgb = theme === 'dark' ? '255,255,255' : '0,0,0';
      const spacing = 72;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      ctx.fillStyle = `rgba(${strokeRgb}, ${theme === 'dark' ? 0.14 : 0.11})`;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = c * spacing;
          const by = r * spacing;

          const dx = bx - mouse.x;
          const dy = by - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influence = Math.max(0, 1 - dist / 240);

          const warpX = (dx / (dist + 1)) * influence * 18 + Math.sin(t + r * 0.4) * 2;
          const warpY =
            (dy / (dist + 1)) * influence * 18 +
            Math.cos(t + c * 0.4) * 2 +
            scrollVel * 0.45;

          const px = bx + warpX;
          const py = by + warpY;

          const size = 1 + influence * 1.4;
          ctx.fillRect(px, py, size, size);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [theme, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 w-full h-full"
      aria-hidden="true"
    />
  );
};
