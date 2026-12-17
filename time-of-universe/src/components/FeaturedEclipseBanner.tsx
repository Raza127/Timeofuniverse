import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, Globe, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { HERO_ECLIPSE_IMAGE, SkyEvent } from '../data/universeData';
import { splitCountdown } from '../utils/astronomy';
import { SpaceSoundMode } from '../utils/spaceAudio';

interface FeaturedEclipseBannerProps {
  now: Date;
  nextEclipse: SkyEvent;
  audioPlaying: boolean;
  soundMode: SpaceSoundMode;
  onToggleSpaceAudio: () => void;
  onChangeSoundMode: (mode: SpaceSoundMode) => void;
  onJumpToSkyEvents: () => void;
}

interface CoronaParticle {
  angle: number;
  dist: number;
  speed: number;
  r: number;
  alpha: number;
  hue: 'amber' | 'sky';
}

interface SkyStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  alpha: number;
}

interface EclipseMeteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export const FeaturedEclipseBanner: React.FC<FeaturedEclipseBannerProps> = ({
  now,
  nextEclipse,
  audioPlaying,
  soundMode,
  onToggleSpaceAudio,
  onChangeSoundMode,
  onJumpToSkyEvents,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const meteorQueueRef = useRef<Array<{ x: number; y: number }>>([]);
  const audioPlayingRef = useRef(audioPlaying);
  const soundModeRef = useRef(soundMode);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [simulateTotality, setSimulateTotality] = useState(false);
  const simulateRef = useRef(simulateTotality);

  useEffect(() => {
    audioPlayingRef.current = audioPlaying;
  }, [audioPlaying]);

  useEffect(() => {
    soundModeRef.current = soundMode;
  }, [soundMode]);

  useEffect(() => {
    simulateRef.current = simulateTotality;
  }, [simulateTotality]);

  const countdown = useMemo(
    () => splitCountdown(new Date(nextEclipse.isoDate), now),
    [nextEclipse.isoDate, now]
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth;
    let height = container.clientHeight;
    // Cap canvas resolution to 1x for atmospheric glows & particles to cut GPU fill rate by 4x
    const dpr = 1;

    // Pre-rendered offscreen corona sprite cache (eliminates 19 createRadialGradient calls/frame)
    let coronaCache: HTMLCanvasElement | null = null;
    let cachedRadius = 0;
    let cachedNebula = false;

    const getCoronaSprite = (baseR: number, isNebula: boolean) => {
      const rKey = Math.max(24, Math.round(baseR));
      if (coronaCache && cachedRadius === rKey && cachedNebula === isNebula) {
        return coronaCache;
      }
      const size = Math.ceil(rKey * 7.6);
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (!octx) return null;

      const cx = size / 2;
      const cy = size / 2;
      octx.translate(cx, cy);

      const rayCount = 16;
      for (let i = 0; i < rayCount; i++) {
        const baseAngle = (i / rayCount) * Math.PI * 2;
        const rayLen = rKey * (2.5 + (i % 3) * 0.65);
        const spread = 0.065 + (i % 2) * 0.025;

        const rayGrad = octx.createRadialGradient(0, 0, rKey * 0.75, 0, 0, rayLen);
        rayGrad.addColorStop(
          0,
          isNebula ? 'rgba(125, 211, 252, 0.28)' : 'rgba(253, 224, 71, 0.28)'
        );
        rayGrad.addColorStop(
          0.45,
          isNebula ? 'rgba(56, 189, 248, 0.10)' : 'rgba(251, 191, 36, 0.10)'
        );
        rayGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');

        octx.fillStyle = rayGrad;
        octx.beginPath();
        octx.moveTo(0, 0);
        octx.arc(0, 0, rayLen, baseAngle - spread, baseAngle + spread);
        octx.closePath();
        octx.fill();
      }

      const ringGrad = octx.createRadialGradient(0, 0, rKey * 0.85, 0, 0, rKey * 1.9);
      ringGrad.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      ringGrad.addColorStop(0.35, 'rgba(245, 158, 11, 0.20)');
      ringGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      octx.fillStyle = ringGrad;
      octx.beginPath();
      octx.arc(0, 0, rKey * 1.9, 0, Math.PI * 2);
      octx.fill();

      // Diamond-ring shimmer baked into sprite
      const dAngle = -0.65;
      const dx = Math.cos(dAngle) * rKey * 0.98;
      const dy = Math.sin(dAngle) * rKey * 0.98;
      const dGlow = octx.createRadialGradient(dx, dy, 1, dx, dy, rKey * 0.55);
      dGlow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      dGlow.addColorStop(0.3, 'rgba(253, 224, 71, 0.45)');
      dGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      octx.fillStyle = dGlow;
      octx.beginPath();
      octx.arc(dx, dy, rKey * 0.55, 0, Math.PI * 2);
      octx.fill();

      coronaCache = off;
      cachedRadius = rKey;
      cachedNebula = isNebula;
      return off;
    };

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let isVisible = true;
    let rafId = 0;
    let lastFrameMs = 0;

    const stars: SkyStar[] = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.7 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
    }));

    const coronaParticles: CoronaParticle[] = Array.from({ length: 40 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 48 + Math.random() * 165,
      speed: 0.32 + Math.random() * 0.65,
      r: 1.0 + Math.random() * 1.4,
      alpha: 0.25 + Math.random() * 0.55,
      hue: Math.random() > 0.35 ? 'amber' : 'sky',
    }));

    const meteors: EclipseMeteor[] = [];
    let lastAutoMeteor = 0;
    let simPhase = 0;

    const render = (animTime: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      // Pace animation to ~30fps to eliminate lag on high-refresh or low-power devices
      if (!prefersReducedMotion && lastFrameMs !== 0 && animTime - lastFrameMs < 32) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      lastFrameMs = animTime;

      const tSec = prefersReducedMotion ? 0 : animTime / 1000;
      ctx.clearRect(0, 0, width, height);

      const sunX = width * 0.5 + pointerRef.current.nx * 14;
      const sunY = height * 0.36 + pointerRef.current.ny * 10;
      const baseR = Math.min(width, height) * 0.115;

      // Lightweight starfield
      for (const st of stars) {
        const twinkle = 0.6 + 0.4 * Math.sin(tSec * 2.0 + st.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${(st.alpha * twinkle).toFixed(2)})`;
        ctx.fillRect(st.x * width, st.y * height, st.r * 1.6, st.r * 1.6);
      }

      // Cached rotating corona sprite (1 drawImage call instead of 19 radial gradients)
      const isNebula = soundModeRef.current === 'nebula' && audioPlayingRef.current;
      const sprite = getCoronaSprite(baseR, isNebula);

      ctx.save();
      ctx.translate(sunX, sunY);

      if (sprite) {
        const pulseScale = 1 + Math.sin(tSec * 2.0) * 0.035;
        ctx.save();
        ctx.rotate(tSec * 0.06);
        ctx.scale(pulseScale, pulseScale);
        ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
        ctx.restore();
      }

      // Audio-reactive expanding corona ripples when Space Audio is playing
      if (audioPlayingRef.current && !prefersReducedMotion) {
        for (let wave = 0; wave < 3; wave++) {
          const progress = (tSec * 0.45 + wave * 0.33) % 1;
          const rippleR = baseR * (1.05 + progress * 2.6);
          const alpha = ((1 - progress) * 0.42).toFixed(2);
          ctx.strokeStyle =
            soundModeRef.current === 'nebula'
              ? `rgba(125, 211, 252, ${alpha})`
              : `rgba(253, 224, 71, ${alpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, rippleR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Outward solar wind particles (batched lightweight squares)
      for (const p of coronaParticles) {
        if (!prefersReducedMotion) {
          p.dist += p.speed;
          p.angle += 0.003;
          if (p.dist > baseR * 3.8) {
            p.dist = baseR * 0.9;
          }
        }
        const fade = Math.max(0, 1 - (p.dist - baseR * 0.9) / (baseR * 2.9));
        const px = Math.cos(p.angle) * p.dist;
        const py = Math.sin(p.angle) * p.dist;
        ctx.fillStyle =
          p.hue === 'amber'
            ? `rgba(253, 224, 71, ${(p.alpha * fade).toFixed(2)})`
            : `rgba(186, 230, 253, ${(p.alpha * fade).toFixed(2)})`;
        ctx.fillRect(px, py, p.r * 1.8, p.r * 1.8);
      }

      // Interactive Totality Transit Simulation when user clicks "Simulate Transit"
      if (simulateRef.current && !prefersReducedMotion) {
        simPhase = (simPhase + 0.016) % (Math.PI * 2);
        const offset = Math.sin(simPhase) * baseR * 1.15;
        ctx.fillStyle = 'rgba(5, 10, 20, 0.85)';
        ctx.beginPath();
        ctx.arc(offset, offset * -0.18, baseR * 0.92, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(offset, offset * -0.18, baseR * 0.92, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();

      // Automatic & Click-Triggered Shooting Stars across sky
      if (!prefersReducedMotion && tSec - lastAutoMeteor > 3.2) {
        lastAutoMeteor = tSec;
        meteors.push({
          x: width * (0.2 + Math.random() * 0.65),
          y: height * (0.06 + Math.random() * 0.28),
          vx: -11.5 - Math.random() * 4.5,
          vy: 3.8 + Math.random() * 2.2,
          life: 1,
        });
      }

      while (meteorQueueRef.current.length > 0) {
        const pt = meteorQueueRef.current.shift();
        if (pt) {
          meteors.push({
            x: pt.x,
            y: pt.y,
            vx: -12.4,
            vy: 4.1,
            life: 1,
          });
        }
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const mt = meteors[i];
        const prevX = mt.x;
        const prevY = mt.y;
        mt.x += mt.vx;
        mt.y += mt.vy;
        mt.life -= 0.05;
        if (mt.life <= 0) {
          meteors.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(253, 230, 138, ${(mt.life * 0.9).toFixed(2)})`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(mt.x - mt.vx * 2.4, mt.y - mt.vy * 2.4);
        ctx.stroke();
      }

      if (!prefersReducedMotion && isVisible) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    // Pause canvas loop automatically when banner scrolls out of the viewport
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nowVisible = entry ? entry.isIntersecting : true;
        isVisible = nowVisible;
        if (nowVisible && !prefersReducedMotion && rafId === 0) {
          lastFrameMs = 0;
          rafId = window.requestAnimationFrame(render);
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      nx: (e.clientX - rect.left) / rect.width - 0.5,
      ny: (e.clientY - rect.top) / rect.height - 0.5,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    meteorQueueRef.current.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        pointerRef.current = { nx: 0, ny: 0 };
      }}
      onClick={handleCanvasClick}
      className="relative w-full rounded-xl overflow-hidden border border-slate-800 bg-[#050B16] min-h-[420px] md:min-h-[470px] flex flex-col justify-between shadow-lg cursor-crosshair"
    >
      {/* Background Observatory Eclipse Photo */}
      {!heroImgFailed ? (
        <img
          src={HERO_ECLIPSE_IMAGE}
          alt="Total solar eclipse corona over an astronomical observatory"
          referrerPolicy="no-referrer"
          onError={() => setHeroImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-slate-400">
          <Globe className="w-16 h-16" />
        </div>
      )}

      {/* Atmospheric contrast gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#050B16]/95 via-[#050B16]/35 to-[#050B16]/45 pointer-events-none"
      />

      {/* Optimized 30fps Offscreen-Cached Corona, Solar Wind & Shooting Star Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Top Controls Row */}
      <div className="relative z-10 p-6 md:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs font-mono text-amber-200/90">
          Featured Astronomical Event
          <span className="mx-2 text-slate-400" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-200">Click sky to launch meteor</span>
        </div>

        <div
          className="flex flex-wrap items-center gap-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setSimulateTotality((prev) => !prev)}
            aria-pressed={simulateTotality}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              simulateTotality
                ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                : 'bg-[#050B16]/90 text-white border-white/20 hover:bg-slate-900'
            }`}
          >
            {simulateTotality ? (
              <Square className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            {simulateTotality ? 'Stop Transit' : 'Simulate Transit'}
          </button>

          <div className="flex items-center p-0.5 rounded-lg bg-[#050B16]/90 border border-white/15">
            {(
              [
                ['corona', 'Corona'],
                ['nebula', 'Nebula'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onChangeSoundMode(key)}
                className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  soundMode === key
                    ? 'bg-white/20 text-amber-200'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleSpaceAudio}
            aria-pressed={audioPlaying}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              audioPlaying
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-[#050B16]/90 text-white border-white/20 hover:bg-slate-900'
            }`}
          >
            {audioPlaying ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            {audioPlaying ? 'Space Audio On' : 'Space Audio'}
          </button>
        </div>
      </div>

      {/* Bottom Event Details & Live Countdown */}
      <div className="relative z-10 p-6 md:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-amber-300 mb-2">
            {nextEclipse.peakWindow}
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            {nextEclipse.visibility}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold text-white leading-tight text-balance">
            {nextEclipse.title}
          </h2>
          <p className="text-sm text-slate-200 mt-2 max-w-xl leading-relaxed">
            {nextEclipse.summary}
          </p>
        </div>

        <div
          className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 sm:gap-3 bg-[#050B16]/90 border border-white/15 rounded-xl px-4 py-3">
            {[
              { value: String(countdown.days).padStart(2, '0'), label: 'Days' },
              { value: String(countdown.hours).padStart(2, '0'), label: 'Hrs' },
              { value: String(countdown.minutes).padStart(2, '0'), label: 'Min' },
              { value: String(countdown.seconds).padStart(2, '0'), label: 'Sec' },
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && (
                  <span className="text-lg font-mono text-slate-500 -mt-3" aria-hidden="true">
                    :
                  </span>
                )}
                <div className="text-center min-w-[40px]">
                  <div className="text-xl sm:text-2xl font-mono font-semibold tabular-nums text-white leading-none">
                    {item.value}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">
                    {item.label}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>

          <button
            type="button"
            onClick={onJumpToSkyEvents}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Explore Eclipse Paths
            <ArrowDownRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
