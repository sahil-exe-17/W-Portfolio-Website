import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  Disc3,
  ListMusic,
} from 'lucide-react';
import { QUEUE_TRACKS, QueueTrack } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';

function CoverArtMatrix({ pattern }: { pattern: QueueTrack['artPattern'] }) {
  const grids: Record<QueueTrack['artPattern'], string[]> = {
    wave: [
      '░░▒▒▓▓██▓▓▒▒░░',
      '░▒▓██░░░░██▓▒░',
      '▒▓██░░██░░██▓▒',
      '▓▓█░░████░░█▓▓',
      '▒▓██░░██░░██▓▒',
      '░▒▓██░░░░██▓▒░',
      '░░▒▒▓▓██▓▓▒▒░░',
    ],
    pulse: [
      '░░░░░░██░░░░░░',
      '░░░░░████░░░░░',
      '░░██████████░░',
      '░░░░░████░░░░░',
      '░░░░░████░░░░░',
      '░░░░░████░░░░░',
      '░░░░░░██░░░░░░',
    ],
    grid: [
      '██▓▓▒▒░░▒▒▓▓██',
      '▓██▓▒▒░░▒▒▓██▓',
      '▒▓██▓░░░░▓██▓▒',
      '░░▒▓██████▓▒░░',
      '▒▓██▓░░░░▓██▓▒',
      '▓██▓▒▒░░▒▒▓██▓',
      '██▓▓▒▒░░▒▒▓▓██',
    ],
    ring: [
      '░░▒▒░░░░░░▒▒░░',
      '░▒▓▓▒░░░░▒▓▓▒░',
      '▒▓██▓▒░░▒▓██▓▒',
      '▓▓██▓▓░░▓▓██▓▓',
      '░▒▓▓▒░██░▒▓▓▒░',
      '░░▒▒░████░▒▒░░',
      '░░░░░░██░░░░░░',
    ],
  };

  return (
    <div
      className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col items-center justify-center overflow-hidden select-none"
      aria-hidden="true"
    >
      {grids[pattern].map((row, idx) => (
        <div
          key={idx}
          className="font-mono-tech text-[9px] leading-[10.5px] tracking-[-0.04em] text-[var(--text-primary)] whitespace-pre"
        >
          {row}
        </div>
      ))}
    </div>
  );
}

export const AudioEngineWidget: React.FC = () => {
  const [tracks] = useState<QueueTrack[]>(QUEUE_TRACKS);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showFloatingMini, setShowFloatingMini] = useState(false);
  const [lyricIndex, setLyricIndex] = useState(-1);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const vizCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lyricCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const beatRingRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);
  const avgBassRef = useRef(0.15);
  const beatPulseRef = useRef(0);
  const shockwavesRef = useRef<Array<{ r: number; maxR: number; alpha: number }>>([]);

  const { theme } = useTheme();
  const { ref: containerRef, isVisible } = useInViewPause<HTMLDivElement>();

  const currentTrack = tracks[trackIndex] || null;

  const ensureAudioContext = () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current && AudioCtx) {
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
    }
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    if (htmlAudioRef.current && !mediaSourceRef.current && audioCtxRef.current && analyserRef.current) {
      mediaSourceRef.current = audioCtxRef.current.createMediaElementSource(htmlAudioRef.current);
      mediaSourceRef.current.connect(analyserRef.current);
    }
  };

  // Load current track into audio element
  useEffect(() => {
    if (!currentTrack || !htmlAudioRef.current) return;
    htmlAudioRef.current.src = currentTrack.audioSrc;
    if (isPlaying) {
      ensureAudioContext();
      htmlAudioRef.current.play().catch(() => {});
    }
  }, [trackIndex, tracks]);

  // Play/Pause sync
  useEffect(() => {
    if (!currentTrack || !htmlAudioRef.current) return;
    if (isPlaying) {
      ensureAudioContext();
      htmlAudioRef.current.play().catch(() => {});
    } else {
      htmlAudioRef.current.pause();
    }
  }, [isPlaying, currentTrack]);

  // Synchronized Animated Lyrics Timer (line-by-line, -1 before first vocal)
  useEffect(() => {
    setLyricIndex(-1);
    setPlaybackTime(0);
    if (!currentTrack || currentTrack.lyrics.length === 0) return;

    const syncLyrics = () => {
      const audio = htmlAudioRef.current;
      if (!audio) return;
      const cur = audio.currentTime || 0;
      setPlaybackTime(cur);
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);

      const lines = currentTrack.lyrics;
      let idx = -1;
      for (let i = 0; i < lines.length; i++) {
        if (cur >= lines[i].time) idx = i;
      }
      setLyricIndex(idx);
    };

    syncLyrics();
    const id = window.setInterval(syncLyrics, 120);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack]);

  // Scroll-to-play & Floating Mini-Player visibility
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setShowFloatingMini(y > 520 && tracks.length > 0);

      if (tracks.length > 0 && !userPausedRef.current && !isPlaying && y > 160) {
        setIsPlaying(true);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isPlaying, tracks.length]);

  // Toggle global beat-active class & reset GPU transforms immediately when paused/stopped
  useEffect(() => {
    const root = document.documentElement;
    const win = window as unknown as { __sahilBeat?: number };
    const resetTransforms = () => {
      win.__sahilBeat = 0;
      document
        .querySelectorAll<HTMLElement>('.beat-dance-hero, .beat-dance-portrait, .beat-dance-lyric')
        .forEach((el) => {
          el.style.transform = '';
        });
    };

    if (isPlaying && currentTrack) {
      root.classList.add('beat-active');
    } else {
      root.classList.remove('beat-active');
      beatPulseRef.current = 0;
      shockwavesRef.current = [];
      resetTransforms();
    }
    return () => {
      root.classList.remove('beat-active');
      resetTransforms();
    };
  }, [isPlaying, currentTrack]);

  // Zero-lag 60fps Canvas Visualizer (Oscilloscope + 32-Bar FFT + Direct GPU Beat Engine + Lyric Shockwaves)
  useEffect(() => {
    const freqData = new Uint8Array(64);
    const timeData = new Uint8Array(128);
    let idlePhase = 0;
    let lastShockTime = 0;
    const win = window as unknown as { __sahilBeat?: number };

    // Cache beat-reactive DOM nodes once (zero :root style recalc)
    const heroEl = document.querySelector<HTMLElement>('.beat-dance-hero');
    const portraitEl = document.querySelector<HTMLElement>('.beat-dance-portrait');
    let lyricEl = document.querySelector<HTMLElement>('.beat-dance-lyric');

    const loop = (now: number) => {
      const analyser = analyserRef.current;
      const activeAnalyser = Boolean(analyser && isPlaying && currentTrack);

      let bassEnergy = 0;

      if (activeAnalyser && analyser) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        for (let i = 0; i < 5; i++) bassEnergy += freqData[i] || 0;
        bassEnergy /= 5 * 255;

        // Real-time transient kick/beat detector
        avgBassRef.current = avgBassRef.current * 0.92 + bassEnergy * 0.08;
        if (bassEnergy > avgBassRef.current * 1.15 && bassEnergy > 0.28) {
          beatPulseRef.current = 1;
          if (now - lastShockTime > 180) {
            shockwavesRef.current.push({ r: 8, maxR: 260, alpha: 0.75 });
            lastShockTime = now;
          }
        } else {
          beatPulseRef.current *= 0.84;
        }

        const beat = beatPulseRef.current;
        win.__sahilBeat = beat;

        // Direct GPU-composited transforms (no layout/style recalc across page)
        if (heroEl) {
          const s = 1 + beat * 0.028;
          const y = -(bassEnergy * 3.5);
          heroEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
        }
        if (portraitEl) {
          const s = 1 + beat * 0.02;
          portraitEl.style.transform = `scale(${s.toFixed(4)})`;
        }
        if (!lyricEl || !lyricEl.isConnected) {
          lyricEl = document.querySelector<HTMLElement>('.beat-dance-lyric');
        }
        if (lyricEl) {
          const s = 1 + beat * 0.075;
          lyricEl.style.transform = `scale(${s.toFixed(4)})`;
        }
      } else {
        beatPulseRef.current = 0;
        win.__sahilBeat = 0;
      }

      if (isVisible) {
        idlePhase += 0.045;

        if (beatRingRef.current) {
          beatRingRef.current.style.transform = `scale(${1 + beatPulseRef.current * 0.28})`;
          beatRingRef.current.style.opacity = String(0.14 + beatPulseRef.current * 0.65);
        }

        // Lyric Shockwave Canvas
        const lCanvas = lyricCanvasRef.current;
        if (lCanvas) {
          const lCtx = lCanvas.getContext('2d');
          if (lCtx) {
            const lRect = lCanvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const lw = Math.max(200, Math.floor(lRect.width));
            const lh = Math.max(100, Math.floor(lRect.height));
            if (lCanvas.width !== Math.floor(lw * dpr) || lCanvas.height !== Math.floor(lh * dpr)) {
              lCanvas.width = Math.floor(lw * dpr);
              lCanvas.height = Math.floor(lh * dpr);
            }
            lCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            lCtx.clearRect(0, 0, lw, lh);

            if (activeAnalyser) {
              const strokeCol = theme === 'dark' ? '#FFFFFF' : '#000000';
              const cx = lw / 2;
              const cy = lh / 2;

              // Update & draw expanding beat shockwave rings
              shockwavesRef.current = shockwavesRef.current.filter((sw) => sw.alpha > 0.03);
              for (const sw of shockwavesRef.current) {
                sw.r += 5.2 + beatPulseRef.current * 3;
                sw.alpha *= 0.91;
                lCtx.strokeStyle = strokeCol;
                lCtx.globalAlpha = sw.alpha * 0.45;
                lCtx.lineWidth = 1.4;
                lCtx.beginPath();
                lCtx.ellipse(cx, cy, sw.r * 1.45, sw.r * 0.52, 0, 0, Math.PI * 2);
                lCtx.stroke();
              }

              // Subtle reactive radial rays on kick hits
              if (beatPulseRef.current > 0.12) {
                lCtx.strokeStyle = strokeCol;
                lCtx.globalAlpha = beatPulseRef.current * 0.22;
                lCtx.lineWidth = 1;
                const rays = 16;
                for (let r = 0; r < rays; r++) {
                  const angle = (r / rays) * Math.PI * 2 + now * 0.0005;
                  const inner = 26 + beatPulseRef.current * 14;
                  const outer = inner + 24 + (freqData[r % 24] / 255) * 48;
                  lCtx.beginPath();
                  lCtx.moveTo(cx + Math.cos(angle) * inner * 1.4, cy + Math.sin(angle) * inner * 0.55);
                  lCtx.lineTo(cx + Math.cos(angle) * outer * 1.4, cy + Math.sin(angle) * outer * 0.55);
                  lCtx.stroke();
                }
              }
              lCtx.globalAlpha = 1;
            }
          }
        }

        const canvas = vizCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const w = Math.max(200, Math.floor(rect.width));
            const h = Math.max(108, Math.floor(rect.height));
            if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
              canvas.width = Math.floor(w * dpr);
              canvas.height = Math.floor(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const color = theme === 'dark' ? '#FFFFFF' : '#000000';
            const oscH = h * 0.46;

            ctx.strokeStyle = color;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            const sliceW = w / 128;
            for (let i = 0; i < 128; i++) {
              const x = i * sliceW;
              const y = activeAnalyser
                ? ((timeData[i] / 128.0) * oscH) / 2 + oscH * 0.25
                : oscH / 2 + Math.sin(idlePhase * 1.5 + i * 0.14) * 4;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            ctx.strokeStyle = theme === 'dark' ? '#242424' : '#D4D4D4';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, oscH + 4);
            ctx.lineTo(w, oscH + 4);
            ctx.stroke();

            const barAreaTop = oscH + 10;
            const barAreaH = h - barAreaTop;
            const barCount = 32;
            const gap = 3;
            const barW = (w - gap * (barCount - 1)) / barCount;

            ctx.fillStyle = color;
            for (let i = 0; i < barCount; i++) {
              const norm = activeAnalyser
                ? (freqData[i] || 0) / 255
                : 0.12 + Math.abs(Math.sin(idlePhase + i * 0.26)) * 0.14;
              const bh = Math.max(4, norm * barAreaH);
              ctx.globalAlpha = 0.28 + norm * 0.72;
              ctx.fillRect(i * (barW + gap), h - bh, barW, bh);
            }
            ctx.globalAlpha = 1;
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isVisible, isPlaying, currentTrack, theme]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const togglePlay = () => {
    if (!currentTrack) return;
    if (isPlaying) {
      userPausedRef.current = true;
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      ensureAudioContext();
      setIsPlaying(true);
    }
  };

  const handleNextTrack = () => {
    if (tracks.length === 0) return;
    setTrackIndex((p) => (p + 1) % tracks.length);
  };

  const handlePrevTrack = () => {
    if (tracks.length === 0) return;
    setTrackIndex((p) => (p - 1 + tracks.length) % tracks.length);
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!htmlAudioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    htmlAudioRef.current.currentTime = ratio * duration;
    setPlaybackTime(ratio * duration);
  };

  const activeLyric =
    currentTrack && lyricIndex >= 0 ? currentTrack.lyrics[lyricIndex] : null;

  return (
    <>
      <div
        ref={containerRef}
        className="relative border border-[var(--border-hairline)] bg-[var(--bg-card)] overflow-hidden"
      >
        <audio
          ref={htmlAudioRef}
          crossOrigin="anonymous"
          onEnded={handleNextTrack}
          className="hidden"
        />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-4 h-4 text-[var(--text-primary)]" />
            <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[var(--text-primary)]">
              SONIC ENGINE · QUEUE & LYRICS
            </span>
          </div>
          <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
            {isPlaying ? 'ACTIVE' : 'STANDBY'}
          </span>
        </div>

        {/* Main Deck Body */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Spinning Vinyl + Cover + Controls + Queue */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center">
                <div
                  ref={beatRingRef}
                  className="pointer-events-none absolute inset-0 rounded-full border border-[var(--text-primary)] will-change-transform"
                  style={{ opacity: 0.16 }}
                />

                <div
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-[var(--border-hairline)] flex items-center justify-center relative ${
                    isPlaying ? 'animate-vinyl-spin' : 'animate-vinyl-paused'
                  }`}
                  style={{
                    background:
                      theme === 'dark'
                        ? 'repeating-radial-gradient(circle, #060606 0px, #060606 3px, #1e1e1e 4px, #060606 6px)'
                        : 'repeating-radial-gradient(circle, #141414 0px, #141414 3px, #353535 4px, #141414 6px)',
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-[var(--invert-bg)] text-[var(--invert-text)] flex items-center justify-center">
                    <Disc3 className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <CoverArtMatrix pattern={currentTrack ? currentTrack.artPattern : 'wave'} />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                  {currentTrack ? currentTrack.artist : 'QUEUE STANDBY'}
                </div>
                <div className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] truncate">
                  {currentTrack ? currentTrack.title : 'Awaiting Songs'}
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={handlePrevTrack}
                    disabled={tracks.length === 0}
                    aria-label="Previous track"
                    className="p-2 border border-[var(--border-hairline)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] disabled:opacity-35 transition-colors"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    disabled={!currentTrack}
                    className="px-3.5 py-2 border border-[var(--border-hairline)] bg-[var(--invert-bg)] text-[var(--invert-text)] font-mono-tech text-[11px] tracking-[0.16em] uppercase inline-flex items-center gap-1.5 disabled:opacity-35 hover:opacity-85 transition-opacity"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isPlaying ? 'PAUSE' : 'PLAY'}
                  </button>

                  <button
                    type="button"
                    onClick={handleNextTrack}
                    disabled={tracks.length === 0}
                    aria-label="Next track"
                    className="p-2 border border-[var(--border-hairline)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] disabled:opacity-35 transition-colors"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Playable Queue List */}
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
              <div className="px-3 py-2 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ListMusic className="w-3 h-3" />
                  PLAYBACK QUEUE ({tracks.length})
                </span>
                <span>AUTO-NEXT</span>
              </div>
              {tracks.length === 0 ? (
                <div className="px-3 py-4 font-mono-tech text-[11px] text-[var(--text-muted)]">
                  Queue ready — drop your downloaded songs into the project or add audio files above.
                </div>
              ) : (
                tracks.map((track, idx) => {
                  const active = idx === trackIndex;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setTrackIndex(idx);
                        userPausedRef.current = false;
                        setIsPlaying(true);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                        active
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-text)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className="font-mono-tech text-[10px] opacity-65">
                          0{idx + 1}
                        </span>
                        <span className="font-medium truncate">{track.title}</span>
                      </span>
                      <span className="font-mono-tech text-[10px] opacity-70">
                        {active && isPlaying ? 'PLAYING' : 'QUEUED'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Line-by-Line Kinetic Lyrics Stage + Oscilloscope/FFT */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 overflow-hidden">
              {/* Beat-Reactive Shockwave Canvas */}
              <canvas
                ref={lyricCanvasRef}
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              />

              <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                <span>LIVE LYRICS · LINE BY LINE</span>
                <span>
                  {formatTime(playbackTime)} / {formatTime(duration)}
                </span>
              </div>

              {/* Single Active Line Spotlight with Kinetic Word-by-Word Reveal */}
              <div
                className="relative z-10 min-h-[112px] flex items-center justify-center text-center px-2 overflow-hidden"
                style={{ perspective: '900px' }}
              >
                {activeLyric ? (
                  <div
                    key={`${currentTrack?.id}-${lyricIndex}`}
                    className="beat-dance-lyric font-display text-xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
                  >
                    {activeLyric.text.split(' ').map((word, wIdx) => (
                      <span
                        key={`${lyricIndex}-${wIdx}-${word}`}
                        className="animate-kinetic-word"
                        style={{ animationDelay: `${wIdx * 55}ms` }}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="beat-dance-lyric font-mono-tech text-[11px] tracking-[0.22em] uppercase text-[var(--text-muted)]">
                    {isPlaying ? '· · · INSTRUMENTAL · · ·' : 'PRESS PLAY OR SCROLL TO SYNC'}
                  </div>
                )}
              </div>

              {/* Interactive Scrub Bar */}
              <div
                onClick={handleSeek}
                role="progressbar"
                aria-valuenow={Math.round(playbackTime)}
                aria-valuemin={0}
                aria-valuemax={Math.round(duration || 100)}
                className="relative z-10 h-1.5 w-full bg-[var(--border-hairline)] cursor-pointer overflow-hidden"
                title="Click to seek"
              >
                <div
                  className="h-full bg-[var(--text-primary)] transition-[width] duration-150"
                  style={{
                    width: duration > 0 ? `${Math.min(100, (playbackTime / duration) * 100)}%` : '0%',
                  }}
                />
              </div>
            </div>

            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
              <canvas
                ref={vizCanvasRef}
                className="w-full h-28 block"
                aria-label="Live oscilloscope and 32-bar FFT spectrum"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Scroll Mini-Player */}
      {showFloatingMini && currentTrack && (
        <div className="fixed bottom-5 left-5 z-50 max-w-xs sm:max-w-sm border border-[var(--border-hairline)] bg-[var(--bg-card)]/95 backdrop-blur-md px-3.5 py-2.5 shadow-2xl flex items-center gap-3">
          <Disc3
            className={`w-5 h-5 shrink-0 text-[var(--text-primary)] ${
              isPlaying ? 'animate-vinyl-spin' : ''
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
              {currentTrack.title}
            </div>
            {activeLyric && (
              <div className="font-mono-tech text-[10px] text-[var(--text-muted)] truncate">
                {activeLyric.text}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause queue' : 'Play queue'}
              className="p-1.5 border border-[var(--border-hairline)] bg-[var(--invert-bg)] text-[var(--invert-text)]"
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={handleNextTrack}
              aria-label="Next queued track"
              className="p-1.5 border border-[var(--border-hairline)] hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)]"
            >
              <SkipForward className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
