import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sunrise, Sunset } from 'lucide-react';
import { WorldCity } from '../data/universeData';
import { SunTimesInfo } from '../utils/astronomy';

interface HeroChronometerProps {
  now: Date;
  homeCity: WorldCity;
  homeOffset: string;
  homeClock: {
    time: string;
    seconds: string;
    period: string;
    dateLabel: string;
    hour24: number;
  };
  julianDay: string;
  homeSun: SunTimesInfo;
  use24Hour: boolean;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  depth: number;
  phase: number;
  alpha: number;
}

interface MeteorStreak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

function formatHm(hm24: string, use24Hour: boolean): string {
  if (use24Hour) return hm24;
  const [hStr, mStr] = hm24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hm24;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr} ${period}`;
}

function hmToMinutes(hm24: string): number {
  const [h, m] = hm24.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export const HeroChronometer: React.FC<HeroChronometerProps> = ({
  now,
  homeCity,
  homeOffset,
  homeClock,
  julianDay,
  homeSun,
  use24Hour,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sweepBarRef = useRef<HTMLDivElement | null>(null);
  const sweepDotRef = useRef<HTMLDivElement | null>(null);
  const secondHandRef = useRef<SVGGElement | null>(null);
  const minuteHandRef = useRef<SVGGElement | null>(null);
  const hourHandRef = useRef<SVGGElement | null>(null);

  const pointerRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const meteorQueueRef = useRef<Array<{ x: number; y: number }>>([]);
  const [tenths, setTenths] = useState<string>('0');

  const [hoursStr, minutesStr] = homeClock.time.split(':');

  // 60fps Deep-Space Orrery Canvas + Sweeping Chronometer Sync
  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = card.clientWidth;
    let height = card.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!card || !canvas) return;
      width = card.clientWidth;
      height = card.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(card);

    const stars: BgStar[] = Array.from({ length: 130 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.5,
      depth: 0.4 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.65,
    }));

    const asteroids = Array.from({ length: 58 }, (_, idx) => ({
      angle: (idx / 58) * Math.PI * 2 + Math.random() * 0.15,
      rOffset: (Math.random() - 0.5) * 14,
      size: 0.7 + Math.random() * 0.9,
      alpha: 0.28 + Math.random() * 0.45,
    }));

    const meteors: MeteorStreak[] = [];
    let lastAutoMeteor = 0;
    let lastTenth = -1;
    let rafId = 0;

    const planets = [
      { rx: 38, ry: 16, speed: 1.55, r: 2.5, color: '#CBD5E1', phase: 0.5 },
      { rx: 62, ry: 26, speed: 1.02, r: 3.3, color: '#FDE68A', phase: 2.1 },
      { rx: 92, ry: 39, speed: 0.68, r: 4.3, color: '#38BDF8', phase: 4.0, hasMoon: true },
      { rx: 122, ry: 51, speed: 0.45, r: 3.2, color: '#FB923C', phase: 1.2 },
      { rx: 164, ry: 68, speed: 0.26, r: 6.4, color: '#FDBA74', phase: 3.1, hasBands: true },
      { rx: 206, ry: 86, speed: 0.16, r: 5.2, color: '#FEF08A', phase: 5.2, hasRings: true },
    ];

    const render = (animTime: number) => {
      const tSec = prefersReducedMotion ? 0 : animTime / 1000;

      // Sync digital sweep & analog hands
      const d = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: homeCity.timeZone,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).formatToParts(d);

      const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 12;
      const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
      const s = Number(parts.find((p) => p.type === 'second')?.value ?? 0);
      const ms = d.getMilliseconds();

      const smoothSec = prefersReducedMotion ? s : s + ms / 1000;
      const smoothMin = m + smoothSec / 60;
      const smoothHour = h + smoothMin / 60;

      if (secondHandRef.current) {
        secondHandRef.current.setAttribute('transform', `rotate(${(smoothSec * 6).toFixed(2)} 44 44)`);
      }
      if (minuteHandRef.current) {
        minuteHandRef.current.setAttribute('transform', `rotate(${(smoothMin * 6).toFixed(2)} 44 44)`);
      }
      if (hourHandRef.current) {
        hourHandRef.current.setAttribute('transform', `rotate(${(smoothHour * 30).toFixed(2)} 44 44)`);
      }
      if (sweepBarRef.current) {
        const pct = Math.max(0.01, smoothSec / 60);
        sweepBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
      if (sweepDotRef.current) {
        sweepDotRef.current.style.left = `${(smoothSec / 60) * 100}%`;
      }

      const tenthVal = Math.floor(ms / 100);
      if (tenthVal !== lastTenth) {
        lastTenth = tenthVal;
        setTenths(String(tenthVal));
      }

      // Draw Deep Space Backdrop
      ctx.clearRect(0, 0, width, height);
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#070E1C');
      bgGrad.addColorStop(0.55, '#0B172C');
      bgGrad.addColorStop(1, '#0F223F');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Center of tilted Solar System Orrery (positioned neatly on right stage)
      const cx = width >= 760 ? width * 0.74 : width * 0.80;
      const cy = height * 0.47;
      const orreryScale = width >= 900 ? 1.08 : width >= 640 ? 0.86 : 0.65;

      // Subtle Cosmic Nebula Glow behind Orrery
      const nebula = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260 * orreryScale);
      nebula.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
      nebula.addColorStop(0.35, 'rgba(56, 189, 248, 0.16)');
      nebula.addColorStop(0.7, 'rgba(37, 99, 235, 0.08)');
      nebula.addColorStop(1, 'rgba(11, 23, 44, 0)');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, width, height);

      // Parallax Starfield
      const pxShift = pointerRef.current.nx * 10;
      const pyShift = pointerRef.current.ny * 8;
      for (const st of stars) {
        const sx = ((st.x * width + pxShift * st.depth) % width + width) % width;
        const sy = ((st.y * height + pyShift * st.depth) % height + height) % height;
        const twinkle = 0.6 + 0.4 * Math.sin(tSec * 2.2 + st.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${st.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodic & Click-Triggered Shooting Stars
      if (!prefersReducedMotion && tSec - lastAutoMeteor > 3.6) {
        lastAutoMeteor = tSec;
        meteors.push({
          x: width * (0.45 + Math.random() * 0.45),
          y: height * (0.06 + Math.random() * 0.25),
          vx: -5.5 - Math.random() * 2.5,
          vy: 1.8 + Math.random() * 1.2,
          life: 1,
        });
      }
      while (meteorQueueRef.current.length > 0) {
        const pt = meteorQueueRef.current.shift();
        if (pt) {
          meteors.push({
            x: pt.x,
            y: pt.y,
            vx: -6.2,
            vy: 2.1,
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
        mt.life -= 0.025;
        if (mt.life <= 0) {
          meteors.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(253, 230, 138, ${mt.life * 0.9})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(mt.x - mt.vx * 3.5, mt.y - mt.vy * 3.5);
        ctx.stroke();
      }

      // Tilted Solar System Orrery
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(orreryScale, orreryScale);
      ctx.rotate(-0.18);

      // Sun Core & Corona Pulse
      const sunPulse = 1 + Math.sin(tSec * 2.5) * 0.12;
      const sunGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32 * sunPulse);
      sunGlow.addColorStop(0, '#FEF08A');
      sunGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.8)');
      sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 32 * sunPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
      ctx.fill();

      // Asteroid Belt between Mars & Jupiter
      for (const ast of asteroids) {
        const aTheta = ast.angle + tSec * 0.11;
        const ax = Math.cos(aTheta) * (142 + ast.rOffset);
        const ay = Math.sin(aTheta) * (59 + ast.rOffset * 0.42);
        ctx.fillStyle = `rgba(148, 163, 184, ${ast.alpha})`;
        ctx.fillRect(ax, ay, ast.size, ast.size);
      }

      // Orbits & Revolving Planets
      for (const pl of planets) {
        ctx.strokeStyle = 'rgba(148, 197, 255, 0.18)';
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.ellipse(0, 0, pl.rx, pl.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const theta = pl.phase + tSec * pl.speed;
        const px = Math.cos(theta) * pl.rx;
        const py = Math.sin(theta) * pl.ry;

        // Saturn Rings (behind/around)
        if (pl.hasRings) {
          ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(px, py, pl.r * 2.1, pl.r * 0.72, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Planet Glow & Body
        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, pl.r * 2.4);
        pGlow.addColorStop(0, pl.color);
        pGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, pl.r * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pl.color;
        ctx.beginPath();
        ctx.arc(px, py, pl.r, 0, Math.PI * 2);
        ctx.fill();

        // Jupiter cloud stripe detail
        if (pl.hasBands) {
          ctx.fillStyle = 'rgba(194, 65, 12, 0.5)';
          ctx.fillRect(px - pl.r * 0.8, py - 1.2, pl.r * 1.6, 1.5);
        }

        // Orbiting Moon around Earth
        if (pl.hasMoon) {
          const mTheta = tSec * 3.8;
          const mx = px + Math.cos(mTheta) * 10.5;
          const my = py + Math.sin(mTheta) * 4.8;
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.ellipse(px, py, 10.5, 4.8, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      // Left-side Readability Vignette so white typography stays 100% crisp
      const scrim = ctx.createLinearGradient(0, 0, width * 0.62, 0);
      scrim.addColorStop(0, 'rgba(7, 14, 28, 0.84)');
      scrim.addColorStop(0.68, 'rgba(7, 14, 28, 0.52)');
      scrim.addColorStop(1, 'rgba(7, 14, 28, 0)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [homeCity.timeZone]);

  // Compute solar daylight progression along horizon arc
  const solarArc = useMemo(() => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: homeCity.timeZone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(now);

    const curH = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
    const curM = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const curMin = curH * 60 + curM;

    const riseMin = hmToMinutes(homeSun.sunrise);
    const setMin = hmToMinutes(homeSun.sunset);
    const span = Math.max(60, setMin - riseMin);
    const rawPct = (curMin - riseMin) / span;
    const isDay = rawPct >= 0 && rawPct <= 1;
    const clamped = Math.max(0, Math.min(1, rawPct));

    const t = clamped;
    const sunX = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 52 + t * t * 98;
    const sunY = (1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * -2 + t * t * 22;

    return { sunX, sunY, isDay };
  }, [now, homeCity.timeZone, homeSun.sunrise, homeSun.sunset]);

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      nx: (e.clientX - rect.left) / rect.width - 0.5,
      ny: (e.clientY - rect.top) / rect.height - 0.5,
    };
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    meteorQueueRef.current.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleCardMove}
      onMouseLeave={() => {
        pointerRef.current = { nx: 0, ny: 0 };
      }}
      onClick={handleCardClick}
      className="w-full relative overflow-hidden flex flex-col justify-between bg-[#070E1C] text-white border border-slate-800 rounded-xl p-7 md:p-10 min-h-[400px] md:min-h-[440px] shadow-lg"
    >
      {/* Live Deep-Space Orrery & Starfield Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      <div className="relative z-10 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-4">
          <span className="font-mono font-medium text-sky-300">
            {homeCity.city}, {homeCity.country}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-300">
            {homeCity.abbr} ({homeOffset})
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-400">Click sky to launch meteor</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-white tracking-tight leading-[1.12] text-balance">
          Precision World Time, Sky Events & Cosmic Calendars
        </h1>

        {/* Animated Frosted Glass Chronometer Cells + Sweeping Dial */}
        <div className="my-7 py-6 border-y border-white/15">
          <div className="flex items-center justify-between gap-6">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="px-3 py-2 rounded-lg bg-slate-900/75 border border-sky-200/20 backdrop-blur-xs">
                  <span className="text-4xl sm:text-5xl md:text-6xl font-mono font-semibold tabular-nums tracking-tight text-white">
                    {hoursStr}
                  </span>
                </div>
                <span className="text-3xl sm:text-4xl font-mono text-sky-300/75 animate-pulse">
                  :
                </span>
                <div className="px-3 py-2 rounded-lg bg-slate-900/75 border border-sky-200/20 backdrop-blur-xs">
                  <span
                    key={minutesStr}
                    className="inline-block text-4xl sm:text-5xl md:text-6xl font-mono font-semibold tabular-nums tracking-tight text-white animate-digit-tick"
                  >
                    {minutesStr}
                  </span>
                </div>
                <span className="text-3xl sm:text-4xl font-mono text-sky-300/75">:</span>
                <div className="px-3 py-2 rounded-lg bg-sky-500/15 border border-sky-300/30 backdrop-blur-xs">
                  <span
                    key={homeClock.seconds}
                    className="inline-block text-3xl sm:text-4xl md:text-5xl font-mono font-semibold tabular-nums text-sky-300 animate-digit-tick"
                  >
                    {homeClock.seconds}
                  </span>
                </div>

                <div className="flex flex-col justify-center ml-1.5">
                  {homeClock.period && (
                    <span className="text-sm sm:text-base font-mono font-semibold text-amber-300 leading-none">
                      {homeClock.period}
                    </span>
                  )}
                  <span className="text-xs font-mono tabular-nums text-slate-400 mt-1">
                    .{tenths}s
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-300 mt-4">
                {homeClock.dateLabel} · Julian Day{' '}
                <span className="font-mono tabular-nums text-sky-200">{julianDay}</span>
              </p>

              {/* Glowing 60-Second Precision Sweep Bar */}
              <div className="mt-4 w-full max-w-sm relative">
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    ref={sweepBarRef}
                    className="h-full w-full bg-gradient-to-r from-sky-400 via-blue-400 to-amber-300 origin-left"
                    style={{ transform: 'scaleX(0.5)' }}
                  />
                </div>
                <div
                  ref={sweepDotRef}
                  className="w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.9)] absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                  style={{ left: '50%' }}
                />
              </div>
            </div>

            {/* Precision Luminous Analog Dial */}
            <div className="hidden sm:flex shrink-0 items-center justify-center">
              <svg
                width="104"
                height="104"
                viewBox="0 0 88 88"
                className="overflow-visible"
                role="img"
                aria-label={`Live sweeping analog dial for ${homeCity.city}`}
              >
                <circle
                  cx="44"
                  cy="44"
                  r="40"
                  fill="rgba(7, 14, 28, 0.72)"
                  stroke="rgba(186, 230, 253, 0.35)"
                  strokeWidth="1.2"
                />
                {Array.from({ length: 12 }).map((_, idx) => (
                  <line
                    key={idx}
                    x1="44"
                    y1="7"
                    x2="44"
                    y2="11"
                    stroke="rgba(226, 232, 240, 0.65)"
                    strokeWidth="1.3"
                    transform={`rotate(${idx * 30} 44 44)`}
                  />
                ))}
                <g ref={hourHandRef}>
                  <line
                    x1="44"
                    y1="44"
                    x2="44"
                    y2="25"
                    stroke="#F8FAFC"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
                <g ref={minuteHandRef}>
                  <line
                    x1="44"
                    y1="44"
                    x2="44"
                    y2="16"
                    stroke="#CBD5E1"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </g>
                <g ref={secondHandRef}>
                  <line
                    x1="44"
                    y1="52"
                    x2="44"
                    y2="12"
                    stroke="#FBBF24"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </g>
                <circle cx="44" cy="44" r="2.8" fill="#FBBF24" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Sunrise/Sunset with Live Solar Arc + Primary Action */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Sunrise className="w-4 h-4 text-amber-400" />
            Rise {formatHm(homeSun.sunrise, use24Hour)}
          </span>

          <svg
            width="104"
            height="28"
            viewBox="0 0 104 28"
            className="hidden sm:block"
            aria-hidden="true"
          >
            <line x1="2" y1="22" x2="102" y2="22" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1" />
            <path
              d="M 6 22 Q 52 -2 98 22"
              fill="none"
              stroke="rgba(251, 191, 36, 0.55)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {solarArc.isDay ? (
              <>
                <circle cx={solarArc.sunX} cy={solarArc.sunY} r="6" fill="#FBBF24" fillOpacity="0.28" />
                <circle cx={solarArc.sunX} cy={solarArc.sunY} r="3" fill="#FDE047" stroke="#0F172A" strokeWidth="1" />
              </>
            ) : (
              <circle cx="52" cy="22" r="2.8" fill="#94A3B8" />
            )}
          </svg>

          <span className="inline-flex items-center gap-1.5">
            <Sunset className="w-4 h-4 text-amber-400" />
            Set {formatHm(homeSun.sunset, use24Hour)}
          </span>
        </div>

        <a
          href="#converter"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Open Timezone Converter
        </a>
      </div>
    </div>
  );
};
