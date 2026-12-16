import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface AsciiCell {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  lum: number;
}

const ASCII_RAMP = ' .\'`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';

function sampleImageToGrid(img: HTMLImageElement, cols: number, rows: number): Float32Array {
  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext('2d');
  const grid = new Float32Array(cols * rows);
  if (!ctx) return grid;

  // Frame the subject cleanly (focus on lower 74% where Sahil, lamppost, streetlights, and walkway sit)
  const imgRatio = img.width / img.height;
  const boxRatio = cols / rows;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    // Shift crop downward to frame Sahil & streetlights rather than empty night sky
    sy = Math.min(img.height - sh, (img.height - sh) * 0.82);
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const data = ctx.getImageData(0, 0, cols, rows).data;

  // Compute raw luminance
  const raw = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const a = data[i * 4 + 3] / 255;
    raw[i] = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a;
  }

  // Apply gamma lift + subtle edge enhancement so dark hoodie & lamppost contours stay sharp
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      const base = Math.pow(raw[idx], 0.62);
      const right = x + 1 < cols ? raw[idx + 1] : raw[idx];
      const down = y + 1 < rows ? raw[idx + cols] : raw[idx];
      const edge = Math.min(0.38, (Math.abs(raw[idx] - right) + Math.abs(raw[idx] - down)) * 2.2);
      grid[idx] = Math.min(1, Math.max(0, base + edge));
    }
  }
  return grid;
}

function buildEditorialMonogramGrid(cols: number, rows: number): Float32Array {
  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext('2d');
  const grid = new Float32Array(cols * rows);
  if (!ctx) return grid;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, cols, rows);

  ctx.strokeStyle = '#555555';
  ctx.lineWidth = 1.2;
  for (let r = 0.18; r <= 0.46; r += 0.1) {
    ctx.beginPath();
    ctx.arc(cols * 0.5, rows * 0.5, Math.min(cols, rows) * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.floor(rows * 0.24)}px "Space Grotesk", sans-serif`;
  ctx.fillText('SAHIL', cols * 0.5, rows * 0.43);
  ctx.font = `700 ${Math.floor(rows * 0.14)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#b3b3b3';
  ctx.fillText('EXE · 17', cols * 0.5, rows * 0.62);

  const data = ctx.getImageData(0, 0, cols, rows).data;
  for (let i = 0; i < cols * rows; i++) {
    grid[i] = data[i * 4] / 255;
  }
  return grid;
}

export const HalftonePortrait: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const { ref: containerRef, isVisible } = useInViewPause<HTMLDivElement>();
  const reducedMotion = useReducedMotion();

  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const shockwavesRef = useRef<{ x: number; y: number; radius: number; maxRadius: number }[]>([]);
  const rebuildRef = useRef<(() => void) | null>(null);

  // Auto-load /sahil.jpg when provided in public/
  useEffect(() => {
    const probe = new Image();
    probe.onload = () => {
      loadedImgRef.current = probe;
      rebuildRef.current?.();
    };
    probe.onerror = () => {
      loadedImgRef.current = null;
    };
    probe.src = '/sahil.jpg';
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;
    let cells: AsciiCell[] = [];
    let rafId = 0;
    const startTime = performance.now();

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(280, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cellW = 6.8;
      const cellH = 8.8;
      const cols = Math.floor(width / cellW);
      const rows = Math.floor(height / cellH);

      const lumGrid = loadedImgRef.current
        ? sampleImageToGrid(loadedImgRef.current, cols, rows)
        : buildEditorialMonogramGrid(cols, rows);

      cells = [];
      const offsetX = (width - (cols - 1) * cellW) / 2;
      const offsetY = (height - (rows - 1) * cellH) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lum = lumGrid[r * cols + c];
          if (lum < 0.06) continue;
          const charIdx = Math.min(
            ASCII_RAMP.length - 1,
            Math.max(1, Math.floor(lum * (ASCII_RAMP.length - 1)))
          );
          const bx = offsetX + c * cellW;
          const by = offsetY + r * cellH;
          cells.push({
            bx,
            by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            char: ASCII_RAMP[charIdx],
            lum,
          });
        }
      }
    };

    rebuildRef.current = setup;
    setup();
    const resizeObserver = new ResizeObserver(setup);
    resizeObserver.observe(canvas);

    const SWEEP_MS = 2200;
    const HOLD_MS = 2800;
    const RESET_MS = 600;
    const TOTAL_CYCLE = SWEEP_MS + HOLD_MS + RESET_MS;

    let lastRender = 0;

    const render = (now: number) => {
      if (!isVisible) return;
      const hasMotion = mouseRef.current.active || shockwavesRef.current.length > 0;
      if (!hasMotion && now - lastRender < 32) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastRender = now;

      const elapsed = (now - startTime) % TOTAL_CYCLE;
      let scanY = height;
      let scanAlpha = 0;
      let globalReveal = 1;

      if (reducedMotion) {
        scanY = height + 20;
      } else if (elapsed < SWEEP_MS) {
        scanY = (elapsed / SWEEP_MS) * height;
        scanAlpha = 0.9;
      } else if (elapsed < SWEEP_MS + HOLD_MS) {
        scanY = height + 10;
      } else {
        const p = (elapsed - SWEEP_MS - HOLD_MS) / RESET_MS;
        scanY = 0;
        globalReveal = 1 - p * 0.75;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.font = '600 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const mainColor = theme === 'dark' ? '#FFFFFF' : '#000000';
      const mutedColor = theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const isMouseActive = mouseRef.current.active;
      const repelRadius = 72;

      const waves = shockwavesRef.current;
      for (let w = waves.length - 1; w >= 0; w--) {
        waves[w].radius += 9.5;
        if (waves[w].radius > waves[w].maxRadius) {
          waves.splice(w, 1);
        }
      }

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        if (isMouseActive && !reducedMotion) {
          const dx = cell.x - mx;
          const dy = cell.y - my;
          const distSq = dx * dx + dy * dy;
          if (distSq < repelRadius * repelRadius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = ((repelRadius - dist) / repelRadius) * 2.5;
            cell.vx += (dx / dist) * force;
            cell.vy += (dy / dist) * force;
          }
        }

        if (!reducedMotion && waves.length > 0) {
          for (let w = 0; w < waves.length; w++) {
            const sw = waves[w];
            const dx = cell.x - sw.x;
            const dy = cell.y - sw.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (Math.abs(dist - sw.radius) < 24 && dist > 0.5) {
              const push = (1 - sw.radius / sw.maxRadius) * 6.5;
              cell.vx += (dx / dist) * push;
              cell.vy += (dy / dist) * push;
            }
          }
        }

        cell.vx += (cell.bx - cell.x) * 0.12;
        cell.vy += (cell.by - cell.y) * 0.12;
        cell.vx *= 0.78;
        cell.vy *= 0.78;
        cell.x += cell.vx;
        cell.y += cell.vy;

        const revealed = reducedMotion || cell.by <= scanY;
        if (!revealed) {
          ctx.fillStyle = mutedColor;
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = mainColor;
          ctx.globalAlpha = globalReveal * (0.35 + cell.lum * 0.65);
        }
        ctx.fillText(cell.char, cell.x, cell.y);
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion && scanAlpha > 0 && scanY >= 0 && scanY <= height) {
        const beamGrad = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 2);
        const beamBase = theme === 'dark' ? '255,255,255' : '0,0,0';
        beamGrad.addColorStop(0, `rgba(${beamBase}, 0)`);
        beamGrad.addColorStop(0.85, `rgba(${beamBase}, 0.25)`);
        beamGrad.addColorStop(1, `rgba(${beamBase}, 0.95)`);

        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, scanY - 22, width, 24);

        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(width, scanY);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [theme, isVisible, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative border border-[var(--border-hairline)] bg-[var(--bg-card)] overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
          PORTRAIT · ASCII MATRIX
        </span>
        <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[var(--text-secondary)]">
          SCAN ACTIVE
        </span>
      </div>

      <div className="relative w-full aspect-[4/4.6]">
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            mouseRef.current = {
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              active: true,
            };
          }}
          onPointerLeave={() => {
            mouseRef.current.active = false;
          }}
          onClick={(e) => {
            if (reducedMotion) return;
            const rect = e.currentTarget.getBoundingClientRect();
            shockwavesRef.current.push({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              radius: 4,
              maxRadius: Math.max(rect.width, rect.height) * 0.95,
            });
          }}
          className="w-full h-full block touch-none"
          aria-label="Interactive ASCII portrait matrix"
        />

        <span className="pointer-events-none absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-[var(--text-muted)]" />
        <span className="pointer-events-none absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-[var(--text-muted)]" />
        <span className="pointer-events-none absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-[var(--text-muted)]" />
        <span className="pointer-events-none absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-[var(--text-muted)]" />
      </div>
    </div>
  );
};
