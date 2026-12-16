import React, { useEffect, useRef } from 'react';
import { ProjectItem } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ProjectSchematicProps {
  type: ProjectItem['schematic'];
  hovered: boolean;
}

function playBstChime(freq: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
    setTimeout(() => ctx.close().catch(() => {}), 320);
  } catch {
    // Ignore autoplay restriction
  }
}

export const ProjectSchematic: React.FC<ProjectSchematicProps> = ({ type, hovered }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const { ref: wrapRef, isVisible } = useInViewPause<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const hoveredRef = useRef(hovered);
  const lastBstNode = useRef(-1);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 280;
    let h = 112;
    let rafId = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(200, Math.floor(rect.width));
      h = Math.max(96, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let lastFrame = 0;

    const render = (now: number) => {
      if (!isVisible) return;
      const isHot = hoveredRef.current;
      if (!isHot && now - lastFrame < 42) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrame = now;
      if (!reducedMotion) {
        t += isHot ? 0.055 : 0.032;
      }

      ctx.clearRect(0, 0, w, h);

      const fg = theme === 'dark' ? '#FFFFFF' : '#000000';
      const muted = theme === 'dark' ? '#525252' : '#A3A3A3';
      const border = theme === 'dark' ? '#242424' : '#D4D4D4';
      const surface = theme === 'dark' ? '#080808' : '#FAFAFA';

      ctx.font = '500 9px "JetBrains Mono", monospace';

      if (type === 'blueprint') {
        // Architectural floorplan + continuous smooth laser scanner
        ctx.strokeStyle = muted;
        ctx.lineWidth = 1;
        ctx.strokeRect(24, 14, w - 48, h - 28);
        ctx.beginPath();
        ctx.moveTo(w * 0.42, 14);
        ctx.lineTo(w * 0.42, h - 14);
        ctx.moveTo(w * 0.42, h * 0.5);
        ctx.lineTo(w - 24, h * 0.5);
        ctx.stroke();

        ctx.setLineDash([3, 3]);
        ctx.strokeRect(38, 26, w * 0.22, h - 52);
        ctx.setLineDash([]);

        const scanX = 24 + ((Math.sin(t * 0.85) * 0.5 + 0.5) * (w - 48));
        const grad = ctx.createLinearGradient(scanX - 18, 0, scanX, 0);
        const rgb = theme === 'dark' ? '255,255,255' : '0,0,0';
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(1, `rgba(${rgb}, 0.25)`);
        ctx.fillStyle = grad;
        ctx.fillRect(scanX - 18, 10, 18, h - 20);

        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(scanX, 10);
        ctx.lineTo(scanX, h - 10);
        ctx.stroke();

        ctx.fillStyle = muted;
        ctx.fillText(isHot ? 'CAD ZONING · PASS' : 'CAD SCANNER', 30, 24);
      } else if (type === 'pose') {
        // Smooth 60fps 33-landmark skeleton doing shoulder raises
        const cx = w * 0.5;
        const armY = 48 - Math.sin(t * 1.4) * 18;
        const deg = Math.round(120 + Math.sin(t * 1.4) * 35);

        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, 20, 6.5, 0, Math.PI * 2);
        ctx.moveTo(cx, 26.5);
        ctx.lineTo(cx, 60);
        ctx.moveTo(cx - 20, 35);
        ctx.lineTo(cx + 20, 35);
        ctx.moveTo(cx - 20, 35);
        ctx.lineTo(cx - 42, armY);
        ctx.moveTo(cx + 20, 35);
        ctx.lineTo(cx + 42, armY);
        ctx.moveTo(cx - 10, 60);
        ctx.lineTo(cx + 10, 60);
        ctx.moveTo(cx - 10, 60);
        ctx.lineTo(cx - 16, 94);
        ctx.moveTo(cx + 10, 60);
        ctx.lineTo(cx + 16, 94);
        ctx.stroke();

        const pts = [
          [cx, 20],
          [cx - 20, 35],
          [cx + 20, 35],
          [cx - 42, armY],
          [cx + 42, armY],
          [cx, 60],
        ];
        ctx.fillStyle = fg;
        for (const [px, py] of pts) {
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = muted;
        ctx.fillText(`33 LANDMARKS · ${deg}°`, 14, h - 10);
      } else if (type === 'vault') {
        // Smooth compiling AST code progress lines
        const bars = [0.78, 0.54, 0.88, 0.65];
        for (let i = 0; i < 4; i++) {
          const y = 18 + i * 21;
          const fillW = (w - 40) * (bars[i] + Math.sin(t * 1.6 + i) * 0.08);
          ctx.fillStyle = border;
          ctx.fillRect(20, y, w - 40, 8);
          ctx.fillStyle = i === Math.floor(t * 1.2) % 4 ? fg : muted;
          ctx.fillRect(20, y, fillW, 8);
        }
      } else if (type === 'xpeer') {
        // 5-node peer mesh with smoothly traveling data packets
        const nodes = [
          [w * 0.22, 26],
          [w * 0.78, 26],
          [w * 0.5, 56],
          [w * 0.26, 88],
          [w * 0.74, 88],
        ];
        ctx.strokeStyle = border;
        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
          const [x1, y1] = nodes[i];
          const [x2, y2] = nodes[(i + 1) % nodes.length];
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.moveTo(w * 0.5, 56);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }

        // Traveling packet dot
        const seg = Math.floor(t * 0.8) % nodes.length;
        const frac = (t * 0.8) % 1;
        const [ax, ay] = nodes[seg];
        const [bx, by] = nodes[(seg + 1) % nodes.length];
        const px = ax + (bx - ax) * frac;
        const py = ay + (by - ay) * frac;

        for (const [nx, ny] of nodes) {
          ctx.fillStyle = surface;
          ctx.strokeStyle = fg;
          ctx.beginPath();
          ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'quiz') {
        // Smooth adaptive difficulty sine-wave & progression bar
        const progress = (Math.sin(t * 0.9) * 0.5 + 0.5);
        ctx.strokeStyle = border;
        ctx.strokeRect(20, 22, w - 40, 10);
        ctx.fillStyle = fg;
        ctx.fillRect(20, 22, (w - 40) * progress, 10);

        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = 20; x <= w - 20; x += 4) {
          const norm = (x - 20) / (w - 40);
          const y = 72 + Math.sin(norm * 10 - t * 2) * (10 + progress * 10);
          if (x === 20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = muted;
        ctx.fillText(`ADAPTIVE DIFFICULTY · ${Math.round(progress * 100)}%`, 20, h - 10);
      } else if (type === 'trading') {
        // Smooth flowing algorithmic candlesticks + moving average curve
        const count = 14;
        const step = (w - 40) / count;
        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const x = 24 + i * step;
          const val = 48 + Math.sin(t * 1.3 + i * 0.55) * 24;
          const bh = 14 + Math.abs(Math.cos(i * 1.1 + t)) * 18;
          ctx.fillStyle = i % 3 === 0 ? surface : fg;
          ctx.strokeStyle = fg;
          ctx.fillRect(x, h - 16 - val, step * 0.55, bh);
          if (i % 3 === 0) ctx.strokeRect(x, h - 16 - val, step * 0.55, bh);

          const maY = h - 16 - val + 6;
          if (i === 0) ctx.moveTo(x, maY);
          else ctx.lineTo(x, maY);
        }
        ctx.stroke();
      } else if (type === 'nlp') {
        // Smooth cosine similarity spectrum bars
        const labels = ['NLP', 'ML', 'API'];
        for (let i = 0; i < 3; i++) {
          const y = 20 + i * 26;
          const score = 0.62 + (Math.sin(t * 1.2 + i * 1.4) * 0.5 + 0.5) * 0.34;
          ctx.fillStyle = muted;
          ctx.fillText(labels[i], 18, y + 9);
          ctx.fillStyle = border;
          ctx.fillRect(52, y, w - 72, 10);
          ctx.fillStyle = fg;
          ctx.fillRect(52, y, (w - 72) * score, 10);
        }
      } else if (type === 'valuation') {
        // Smooth PropTech ROI trajectory
        ctx.strokeStyle = border;
        ctx.strokeRect(20, 22, 46, 64);
        ctx.strokeRect(74, 38, 38, 48);

        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const endY = 26 + Math.sin(t * 1.3) * 8;
        ctx.moveTo(126, 82);
        ctx.quadraticCurveTo(175, 58, w - 24, endY);
        ctx.stroke();

        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(w - 24, endY, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = muted;
        ctx.fillText('ROI MODEL', 126, h - 10);
      } else if (type === 'bst') {
        // Binary Search Tree with smooth traversal pulse + audio chime
        const nodes = [
          [w * 0.5, 22, '50'],
          [w * 0.3, 54, '25'],
          [w * 0.7, 54, '75'],
          [w * 0.2, 86, '12'],
          [w * 0.4, 86, '37'],
        ] as const;

        ctx.strokeStyle = border;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(nodes[0][0], nodes[0][1]);
        ctx.lineTo(nodes[1][0], nodes[1][1]);
        ctx.moveTo(nodes[0][0], nodes[0][1]);
        ctx.lineTo(nodes[2][0], nodes[2][1]);
        ctx.moveTo(nodes[1][0], nodes[1][1]);
        ctx.lineTo(nodes[3][0], nodes[3][1]);
        ctx.moveTo(nodes[1][0], nodes[1][1]);
        ctx.lineTo(nodes[4][0], nodes[4][1]);
        ctx.stroke();

        const activeIdx = Math.floor(t * 1.1) % nodes.length;
        if (isHot && lastBstNode.current !== activeIdx) {
          lastBstNode.current = activeIdx;
          const freqs = [523.25, 659.25, 783.99, 1046.5, 880.0];
          playBstChime(freqs[activeIdx]);
        }

        nodes.forEach(([nx, ny, label], idx) => {
          const active = idx === activeIdx;
          ctx.beginPath();
          ctx.arc(nx, ny, 10, 0, Math.PI * 2);
          ctx.fillStyle = active ? fg : surface;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.stroke();

          ctx.fillStyle = active ? (theme === 'dark' ? '#000' : '#fff') : fg;
          ctx.textAlign = 'center';
          ctx.fillText(label, nx, ny + 3);
        });
        ctx.textAlign = 'left';
      } else {
        // StackFlow — smooth continuous LIFO frame glide
        const frames = ['0x04 · EVAL()', '0x03 · PUSH(42)', '0x02 · POP()', '0x01 · MAIN()'];
        const activeIdx = Math.floor(t * 1.1) % frames.length;
        frames.forEach((f, i) => {
          const y = 14 + i * 22;
          const active = i === activeIdx;
          ctx.fillStyle = active ? fg : surface;
          ctx.fillRect(20, y, w - 40, 17);
          ctx.strokeStyle = border;
          ctx.strokeRect(20, y, w - 40, 17);
          ctx.fillStyle = active ? (theme === 'dark' ? '#000' : '#fff') : muted;
          ctx.fillText(f, 28, y + 11.5);
        });
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [type, theme, isVisible, reducedMotion]);

  return (
    <div
      ref={wrapRef}
      className="relative h-28 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
