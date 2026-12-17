import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Compass, Search, Zap } from 'lucide-react';
import { SKY_EVENTS, WORLD_CITIES, WorldCity } from '../data/universeData';

interface CosmicGlassBarProps {
  onSelectCity: (city: WorldCity) => void;
  onJumpToSection: (sectionId: string) => void;
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinklePhase: number;
}

interface TrailMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface SpaceActor {
  kind: 'shuttle' | 'astronaut' | 'probe' | 'comet';
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  prevX: number;
  prevY: number;
}

export const CosmicGlassBar: React.FC<CosmicGlassBarProps> = ({
  onSelectCity,
  onJumpToSection,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [query, setQuery] = useState('');
  const [showerBurst, setShowerBurst] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const burstQueueRef = useRef<Array<{ x: number; y: number }>>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        setIsFocused(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const quickResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const cityMatches = WORLD_CITIES.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.abbr.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .map((c) => ({
        id: `city-${c.id}`,
        label: `${c.city}, ${c.country}`,
        meta: `${c.abbr} · World Clock`,
        action: () => {
          onSelectCity(c);
          onJumpToSection('world-clock');
          setQuery('');
          setIsFocused(false);
        },
      }));

    const eventMatches = SKY_EVENTS.filter((ev) => ev.title.toLowerCase().includes(q))
      .slice(0, 3)
      .map((ev) => ({
        id: `event-${ev.id}`,
        label: ev.title,
        meta: `Sky Event · ${ev.peakWindow}`,
        action: () => {
          onJumpToSection('sky-events');
          setQuery('');
          setIsFocused(false);
        },
      }));

    const toolMatches = [
      { id: 'tool-conv', keywords: 'convert timezone est cst mst pst utc', label: 'US Timezone Converter', section: 'converter' },
      { id: 'tool-dst', keywords: 'dst daylight saving spring forward fall back', label: 'US Daylight Saving Time Countdown', section: 'us-dst' },
      { id: 'tool-holidays', keywords: 'holiday holidays memorial independence july 4 labor thanksgiving christmas federal', label: 'US Federal Holidays Countdown', section: 'us-holidays' },
      { id: 'tool-moon', keywords: 'moon lunar phase eclipse', label: 'Lunar Observatory & US Eclipse Map', section: 'sky-events' },
      { id: 'tool-calc', keywords: 'age calculator days planet orbit', label: 'Cosmic Age & Planet Calculators', section: 'calculators' },
      { id: 'tool-read', keywords: 'cosmic calendar nist atomic clock saros essay', label: 'Cosmic Journal & Explainers', section: 'explainers' },
    ]
      .filter((t) => t.keywords.includes(q) || t.label.toLowerCase().includes(q))
      .map((t) => ({
        id: t.id,
        label: t.label,
        meta: 'Interactive Tool',
        action: () => {
          onJumpToSection(t.section);
          setQuery('');
          setIsFocused(false);
        },
      }));

    return [...cityMatches, ...eventMatches, ...toolMatches].slice(0, 5);
  }, [query, onSelectCity, onJumpToSection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth;
    let height = container.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const stars: StarParticle[] = Array.from({ length: 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.08,
      alpha: 0.3 + Math.random() * 0.55,
      twinklePhase: Math.random() * Math.PI * 2,
    }));

    const actors: SpaceActor[] = [
      { kind: 'shuttle', x: width * 0.25, y: height * 0.48, vx: 0.55, vy: 0.08, phase: 0, prevX: width * 0.25, prevY: height * 0.48 },
      { kind: 'astronaut', x: width * 0.38, y: height * 0.58, vx: 0.32, vy: -0.05, phase: 1.4, prevX: width * 0.38, prevY: height * 0.58 },
      { kind: 'probe', x: width * 0.62, y: height * 0.44, vx: -0.45, vy: 0.06, phase: 2.8, prevX: width * 0.62, prevY: height * 0.44 },
      { kind: 'comet', x: width * 0.48, y: height * 0.36, vx: 0.72, vy: 0.1, phase: 4.1, prevX: width * 0.48, prevY: height * 0.36 },
    ];

    const trails: TrailMark[] = [];
    const shootingStars: ShootingStar[] = [];

    const drawFrostCorners = () => {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.lineWidth = 1;

      // Left frost & orbital hairline
      ctx.beginPath();
      ctx.moveTo(0, height * 0.66);
      ctx.lineTo(width * 0.16, height * 0.74);
      ctx.moveTo(width * 0.05, height * 0.69);
      ctx.lineTo(width * 0.09, height * 0.63);
      ctx.stroke();

      // Right frost & constellation hairline
      ctx.beginPath();
      ctx.moveTo(width, height * 0.24);
      ctx.lineTo(width * 0.76, height * 0.46);
      ctx.moveTo(width * 0.88, height * 0.12);
      ctx.lineTo(width * 0.93, height * 0.28);
      ctx.moveTo(width * 0.93, height * 0.28);
      ctx.lineTo(width * 0.98, height * 0.19);
      ctx.stroke();

      // Subtle elliptical orbit arc across the glass
      ctx.strokeStyle = 'rgba(148, 197, 255, 0.14)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(width * 0.5, height * 0.52, width * 0.36, height * 0.32, -0.04, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawPixelObservatory = (x: number, y: number, side: 'left' | 'right', t: number) => {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));

      if (side === 'left') {
        const pulse = 1 + Math.sin(t * 0.003) * 0.08;
        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 18 * pulse);
        grad.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, 18 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-7, -4, 14, 9);
        ctx.fillRect(-5, -8, 10, 4);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-2, -6, 4, 3);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-9, 5, 18, 3);
      } else {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 4.5, -0.28, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(-5, -5, 10, 10);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-4, -2, 8, 3);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(-2, -5, 4, 2);

        // Orbiting moonlet around ringed planet
        const mx = Math.cos(t * 0.0028) * 18;
        const my = Math.sin(t * 0.0028) * 7;
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 3, 3);
      }
      ctx.restore();
    };

    const drawPixelActor = (actor: SpaceActor, t: number) => {
      ctx.save();
      const dir = actor.vx >= 0 ? 1 : -1;
      ctx.translate(Math.round(actor.x), Math.round(actor.y));

      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 9, 8, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(dir, 1);

      if (actor.kind === 'shuttle') {
        const flicker = Math.sin(t * 0.025) > 0 ? 4 : 2;
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(-10 - flicker, -1, flicker + 2, 2);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-8, -3, 14, 6);
        ctx.fillRect(6, -2, 4, 4);
        ctx.fillStyle = '#1E3A8A';
        ctx.fillRect(2, -2, 3, 2);
        ctx.fillStyle = '#F97316';
        ctx.fillRect(-7, -5, 4, 2);
        ctx.fillRect(-7, 3, 4, 2);
      } else if (actor.kind === 'astronaut') {
        const bob = Math.round(Math.sin(t * 0.006 + actor.phase) * 1.5);
        ctx.translate(0, bob);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-5, -4, 3, 7);
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(-2, -3, 6, 7);
        ctx.fillRect(-2, -8, 6, 5);
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(1, -7, 3, 3);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(-2, 4, 2, 3);
        ctx.fillRect(2, 4, 2, 3);
      } else if (actor.kind === 'probe') {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(-10, -2, 6, 4);
        ctx.fillRect(4, -2, 6, 4);
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-3, -3, 6, 6);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-1, -6, 2, 3);
      } else {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.fillRect(-14, -2, 10, 4);
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(-5, -3, 6, 6);
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(-2, -2, 4, 4);
      }

      ctx.restore();
    };

    let rafId = 0;
    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle frosted cursor halo
      if (pointerRef.current.active && !prefersReducedMotion) {
        const halo = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          2,
          pointerRef.current.x,
          pointerRef.current.y,
          64
        );
        halo.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
        halo.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      drawFrostCorners();

      while (burstQueueRef.current.length > 0) {
        const pt = burstQueueRef.current.shift();
        if (pt) {
          for (let i = 0; i < 5; i++) {
            const angle = (Math.random() - 0.5) * 0.8 + (i % 2 === 0 ? 0 : Math.PI);
            const speed = 2.6 + Math.random() * 2.4;
            shootingStars.push({
              x: pt.x,
              y: pt.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed * 0.4,
              life: 1,
            });
          }
        }
      }

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;
        }
        const nearCursor =
          pointerRef.current.active &&
          Math.hypot(s.x - pointerRef.current.x, s.y - pointerRef.current.y) < 55;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + s.twinklePhase);
        ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1, s.alpha * twinkle + (nearCursor ? 0.35 : 0))})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, nearCursor ? s.r * 1.45 : s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        tr.life -= 0.008;
        if (tr.life <= 0) {
          trails.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(186, 230, 253, ${tr.life * 0.25})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(tr.x2, tr.y2);
        ctx.stroke();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const sh = shootingStars[i];
        const prevX = sh.x;
        const prevY = sh.y;
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life -= 0.024;
        if (sh.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(253, 230, 138, ${sh.life * 0.88})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(sh.x - sh.vx * 3, sh.y - sh.vy * 3);
        ctx.stroke();
      }

      const leftAnchorX = Math.max(58, width * 0.16);
      const rightAnchorX = Math.min(width - 58, width * 0.84);
      drawPixelObservatory(leftAnchorX, height * 0.54, 'left', time);
      drawPixelObservatory(rightAnchorX, height * 0.52, 'right', time);

      const speedMult = showerBurst ? 1.85 : 1;
      for (const actor of actors) {
        if (!prefersReducedMotion) {
          actor.prevX = actor.x;
          actor.prevY = actor.y;
          actor.x += actor.vx * speedMult;
          actor.y += actor.vy + Math.sin(time * 0.0022 + actor.phase) * 0.18;

          const minX = leftAnchorX + 26;
          const maxX = rightAnchorX - 26;
          if (actor.x < minX) {
            actor.x = minX;
            actor.vx = Math.abs(actor.vx);
          } else if (actor.x > maxX) {
            actor.x = maxX;
            actor.vx = -Math.abs(actor.vx);
          }

          if (actor.y < 20) actor.y = 20;
          if (actor.y > height - 20) actor.y = height - 20;

          if (Math.random() < 0.35) {
            trails.push({
              x1: actor.prevX,
              y1: actor.prevY + 5,
              x2: actor.x,
              y2: actor.y + 5,
              life: 1,
            });
          }
        }
        drawPixelActor(actor, time);
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [showerBurst]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    burstQueueRef.current.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickResults.length > 0) {
      quickResults[0].action();
      return;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      burstQueueRef.current.push({ x: rect.width * 0.5, y: rect.height * 0.5 });
    }
  };

  return (
    <div className="relative z-30 mt-6">
      <div
        ref={containerRef}
        onClick={handleCanvasClick}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => {
          pointerRef.current.active = false;
        }}
        className="relative overflow-hidden rounded-[24px] border border-cyan-400/30 bg-gradient-to-r from-[#070E1E]/95 via-[#0B162C]/92 to-[#071022]/95 backdrop-blur-md shadow-[inset_0_0_24px_rgba(34,211,238,0.16),0_14px_34px_-12px_rgba(2,6,23,0.7)]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        <form
          onSubmit={handleSubmit}
          className="relative z-10 flex items-center gap-3 px-4 sm:px-5 py-3.5"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const rect = containerRef.current?.getBoundingClientRect();
              if (rect) {
                burstQueueRef.current.push({ x: rect.width * 0.22, y: rect.height * 0.5 });
              }
              setShowerBurst((prev) => !prev);
            }}
            title={showerBurst ? 'Normal Orbit Speed' : 'Boost Meteor & Shuttle Speed'}
            aria-label="Toggle cosmic animation speed"
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
              showerBurst
                ? 'bg-cyan-400/20 border-cyan-300/60 text-amber-300'
                : 'bg-slate-900/70 border-slate-700 text-cyan-200 hover:bg-slate-800/80'
            }`}
          >
            <Zap className="w-4 h-4" />
          </button>

          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-cyan-300/70 mr-2.5 shrink-0 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setIsFocused(true)}
              onBlur={() => window.setTimeout(() => setIsFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="Press / to search any city, eclipse, or calculator — click glass for shooting stars"
              className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJumpToSection('sky-events');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-cyan-100 bg-slate-900/75 hover:bg-slate-800 border border-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-amber-300" />
              Sky Events
            </button>
          </div>

          <button
            type="submit"
            aria-label="Jump to search match"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-100 transition-colors shrink-0"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>

      {isFocused && quickResults.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 bg-[#0B1221] border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-40">
          {quickResults.map((item) => (
            <button
              key={item.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                item.action();
              }}
              className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-slate-800/80 border-b last:border-b-0 border-slate-800 transition-colors"
            >
              <span className="text-sm font-medium text-slate-100">{item.label}</span>
              <span className="text-xs font-mono text-cyan-300 tabular-nums">{item.meta}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
