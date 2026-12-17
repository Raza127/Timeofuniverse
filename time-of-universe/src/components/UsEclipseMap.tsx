import React, { useEffect, useMemo, useState } from 'react';
import { Eye, MapPin, Pause, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  US_ALASKA_OUTLINE,
  US_LOWER48_OUTLINE,
  US_SOLAR_ECLIPSE_DATA,
  UsEclipseCityPoint,
  UsRegionId,
} from '../data/usEclipseData';

const SVG_W = 860;
const SVG_H = 440;

// Project Continental US [-126..-66] lon, [24..50] lat onto [28..832] x [24..414]
function projectLower48(lon: number, lat: number): { x: number; y: number } {
  const x = 28 + ((lon - -126) / (-66 - -126)) * 804;
  const y = 24 + ((50 - lat) / (50 - 24)) * 390;
  return { x, y };
}

// Project Alaska inset [-170..-129] lon, [53..72] lat onto bottom-left box [26..210] x [288..418]
function projectAlaska(lon: number, lat: number): { x: number; y: number } {
  const x = 30 + ((lon - -170) / (-129 - -170)) * 176;
  const y = 294 + ((72 - lat) / (72 - 53)) * 118;
  return { x, y };
}

function interpolatePath(
  points: Array<{ x: number; y: number }>,
  t: number
): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (points.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = points[idx];
  const b = points[Math.min(points.length - 1, idx + 1)];
  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
  };
}

export const UsEclipseMap: React.FC = () => {
  const [selectedEclipseId, setSelectedEclipseId] = useState<string>('us-2045-coast');
  const [selectedCityId, setSelectedCityId] = useState<string>('slc');
  const [selectedRegion, setSelectedRegion] = useState<UsRegionId>('mountain');
  const [progress, setProgress] = useState<number>(0.52);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const eclipse = useMemo(
    () =>
      US_SOLAR_ECLIPSE_DATA.find((e) => e.id === selectedEclipseId) ??
      US_SOLAR_ECLIPSE_DATA[2],
    [selectedEclipseId]
  );

  // Sync default city & region when switching eclipses
  const handleSelectEclipse = (id: string) => {
    setSelectedEclipseId(id);
    const next = US_SOLAR_ECLIPSE_DATA.find((e) => e.id === id) ?? US_SOLAR_ECLIPSE_DATA[0];
    const bestCity =
      next.cities.find((c) => c.status === 'Totality') ?? next.cities[0];
    setSelectedCityId(bestCity.id);
    setSelectedRegion(bestCity.region);
    setProgress(0.5);
    setIsPlaying(false);
  };

  // Smooth shadow sweep animation
  useEffect(() => {
    if (!isPlaying) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsPlaying(false);
      return;
    }

    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = (t - last) / 1000;
      last = t;
      setProgress((prev) => {
        const next = prev + dt * 0.16;
        return next > 1 ? 0 : next;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [isPlaying]);

  const lower48PathD = useMemo(() => {
    return (
      US_LOWER48_OUTLINE.map(([lon, lat], idx) => {
        const pt = projectLower48(lon, lat);
        return `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const alaskaPathD = useMemo(() => {
    return (
      US_ALASKA_OUTLINE.map(([lon, lat], idx) => {
        const pt = projectAlaska(lon, lat);
        return `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const projectedCentralPts = useMemo(() => {
    return eclipse.centralPath.map(([lon, lat]) =>
      eclipse.pathTarget === 'alaska' ? projectAlaska(lon, lat) : projectLower48(lon, lat)
    );
  }, [eclipse]);

  const centralPathD = useMemo(() => {
    return projectedCentralPts
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [projectedCentralPts]);

  const activeShadowPt = useMemo(
    () => interpolatePath(projectedCentralPts, progress),
    [projectedCentralPts, progress]
  );

  const selectedCity: UsEclipseCityPoint = useMemo(() => {
    return (
      eclipse.cities.find((c) => c.id === selectedCityId) ?? eclipse.cities[0]
    );
  }, [eclipse, selectedCityId]);

  const activeRegionSummary = useMemo(() => {
    return (
      eclipse.regions.find((r) => r.region === selectedRegion) ?? eclipse.regions[0]
    );
  }, [eclipse, selectedRegion]);

  return (
    <div className="mb-12 bg-[#0B1221] border border-slate-800 rounded-xl p-5 md:p-6">
      {/* Header & Eclipse Selector Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1.5">
            Interactive US Eclipse Path Explorer
          </p>
          <h3 className="text-xl md:text-2xl font-semibold text-white tracking-tight">
            Upcoming Solar Eclipses Across the United States
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070C18] border border-slate-800 rounded-lg self-start lg:self-auto">
          {US_SOLAR_ECLIPSE_DATA.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectEclipse(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                item.id === eclipse.id
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Interactive US Map + Path Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive US SVG Map */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-[#0B1726] border border-slate-800 rounded-xl overflow-hidden">
          <div className="relative">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-auto block"
              role="img"
              aria-label={`Interactive US visibility map for ${eclipse.title}`}
            >
              <defs>
                <radialGradient id="eclipsePenumbra" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#020617" stopOpacity="0.88" />
                  <stop offset="35%" stopColor="#0F172A" stopOpacity="0.55" />
                  <stop offset="75%" stopColor="#F59E0B" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="totalityRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.65" />
                  <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {/* Subtle Coordinate Grid */}
              <g stroke="rgba(148, 163, 184, 0.12)" strokeWidth="0.7" strokeDasharray="3 4">
                {[1, 2, 3, 4].map((i) => (
                  <line key={`h-${i}`} x1={0} y1={(SVG_H / 5) * i} x2={SVG_W} y2={(SVG_H / 5) * i} />
                ))}
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <line key={`v-${i}`} x1={(SVG_W / 7) * i} y1={0} x2={(SVG_W / 7) * i} y2={SVG_H} />
                ))}
              </g>

              {/* Continental US Landmass */}
              <path
                d={lower48PathD}
                fill="#1E354D"
                stroke="#64748B"
                strokeWidth="1.2"
              />

              {/* Alaska Inset Box */}
              <rect
                x="22"
                y="286"
                width="192"
                height="136"
                rx="8"
                fill="#0F2034"
                stroke="rgba(148, 163, 184, 0.35)"
                strokeWidth="1"
              />
              <path
                d={alaskaPathD}
                fill="#1E354D"
                stroke="#64748B"
                strokeWidth="1.1"
              />
              <text
                x="32"
                y="412"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                ALASKA INSET
              </text>

              {/* Wide Penumbral Partial Zone Ribbon */}
              <path
                d={centralPathD}
                fill="none"
                stroke="rgba(245, 158, 11, 0.14)"
                strokeWidth={eclipse.umbraWidthPx * 6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Central Eclipse Path / Totality Corridor */}
              <path
                d={centralPathD}
                fill="none"
                stroke={
                  eclipse.kind === 'Total Solar Eclipse'
                    ? 'url(#totalityRibbon)'
                    : 'rgba(251, 191, 36, 0.45)'
                }
                strokeWidth={eclipse.umbraWidthPx}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={eclipse.kind === 'Partial Solar Eclipse' ? '6 6' : undefined}
              />

              {/* Central Centerline */}
              <path
                d={centralPathD}
                fill="none"
                stroke="#FEF3C7"
                strokeWidth="1.4"
                strokeDasharray="4 4"
                opacity="0.85"
              />

              {/* Moving Lunar Shadow (Penumbra + Umbra Core) */}
              <g transform={`translate(${activeShadowPt.x}, ${activeShadowPt.y})`}>
                <circle r={eclipse.kind === 'Total Solar Eclipse' ? 120 : 145} fill="url(#eclipsePenumbra)" />
                {eclipse.kind === 'Total Solar Eclipse' && (
                  <>
                    <circle
                      r={eclipse.umbraWidthPx * 0.52}
                      fill="#020617"
                      stroke="#FDE68A"
                      strokeWidth="1.6"
                    />
                    <circle
                      r={eclipse.umbraWidthPx * 0.85}
                      fill="none"
                      stroke="rgba(253, 224, 71, 0.45)"
                      strokeWidth="1"
                    />
                  </>
                )}
              </g>

              {/* Interactive US Cities */}
              {eclipse.cities.map((city) => {
                const pt = city.isAlaska
                  ? projectAlaska(city.lon, city.lat)
                  : projectLower48(city.lon, city.lat);
                const isSelected = city.id === selectedCity.id;
                const dotColor =
                  city.status === 'Totality'
                    ? '#FBBF24'
                    : city.status === 'Deep Partial'
                    ? '#38BDF8'
                    : '#94A3B8';
                const labelLeft = pt.x > SVG_W * 0.72;

                return (
                  <g
                    key={city.id}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedCityId(city.id);
                      setSelectedRegion(city.region);
                    }}
                  >
                    <circle r="13" fill="transparent" />
                    {isSelected && (
                      <circle
                        r="9"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                        strokeOpacity="0.9"
                      />
                    )}
                    <circle
                      r={isSelected ? 5.5 : 4}
                      fill={dotColor}
                      stroke="#0F172A"
                      strokeWidth="1.4"
                    />
                    {isSelected && (
                      <g
                        transform={`translate(${labelLeft ? -(city.name.length * 6.5 + 52) : 10}, -9)`}
                      >
                        <rect
                          x="0"
                          y="-11"
                          width={city.name.length * 6.5 + 46}
                          height="19"
                          rx="4"
                          fill="#FFFFFF"
                        />
                        <text
                          x="6"
                          y="2"
                          fill="#0F172A"
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {city.name} {city.obscurationPct}%
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Animation Controls Footer inside Map Frame */}
          <div className="px-4 py-3 bg-[#091320] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause Path' : 'Animate Shadow Path'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setProgress(0.5);
                }}
                aria-label="Reset shadow to peak"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Peak
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={progress}
                aria-label="Scrub eclipse shadow progression across the United States"
                onChange={(e) => {
                  setIsPlaying(false);
                  setProgress(Number(e.target.value));
                }}
                className="w-28 sm:w-40 accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-4 text-[11px] font-mono text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                Totality
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                Deep Partial
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                Partial
              </span>
            </div>
          </div>
        </div>

        {/* Right: Interactive Path & Selected City Details */}
        <div className="lg:col-span-4 flex flex-col justify-between bg-[#070C18] border border-slate-800 rounded-xl p-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
              <span className="font-mono font-medium text-cyan-300">{eclipse.kind}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{eclipse.saros}</span>
            </div>

            <h4 className="text-lg font-display font-semibold text-white leading-snug mb-2">
              {eclipse.title}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-5">{eclipse.overview}</p>

            {/* Selected City Readout */}
            <div className="bg-[#0B1221] border border-slate-800 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  {selectedCity.name}, {selectedCity.state}
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300">
                  {selectedCity.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block">Solar Coverage</span>
                  <span className="text-lg font-mono font-semibold tabular-nums text-white">
                    {selectedCity.obscurationPct}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Max Eclipse</span>
                  <span className="text-xs font-mono font-semibold tabular-nums text-cyan-300 mt-1 block">
                    {selectedCity.maxTimeLocal}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">Duration: </span>
                  <span className="font-mono font-medium text-white">
                    {selectedCity.duration}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Regional Selector */}
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Regional Visibility Details
              </p>
              <div className="grid grid-cols-2 gap-1.5 mb-3">
                {eclipse.regions.map((reg) => (
                  <button
                    key={reg.region}
                    type="button"
                    onClick={() => {
                      setSelectedRegion(reg.region);
                      const cityInReg = eclipse.cities.find((c) => c.region === reg.region);
                      if (cityInReg) setSelectedCityId(cityInReg.id);
                    }}
                    className={`text-left px-2.5 py-2 rounded-md border text-xs transition-colors truncate ${
                      selectedRegion === reg.region
                        ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-semibold'
                        : 'bg-[#0B1221] border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {reg.label.split(' (')[0]}
                  </button>
                ))}
              </div>

              <div className="bg-[#0B1221] border border-slate-800 rounded-lg p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    {activeRegionSummary.label}
                  </span>
                  <span className="font-mono font-semibold text-cyan-300">
                    {activeRegionSummary.coverageRange}
                  </span>
                </div>
                <p className="text-slate-400 font-mono text-[11px]">
                  Peak: {activeRegionSummary.peakWindow}
                </p>
                <p className="text-slate-300 leading-relaxed">{activeRegionSummary.notes}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-start gap-2 text-[11px] text-slate-400">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Use ISO 12312-2 solar filters for all partial phases. Only {eclipse.maxDuration}{' '}
              regions can remove glasses briefly during totality.
            </span>
          </div>
        </div>
      </div>

      {/* City Quick Comparison Strip */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex items-center gap-2 overflow-x-auto pb-1">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 shrink-0 mr-1">
          <Eye className="w-3.5 h-3.5" />
          US Cities:
        </span>
        {eclipse.cities.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setSelectedCityId(c.id);
              setSelectedRegion(c.region);
            }}
            className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              c.id === selectedCity.id
                ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-semibold'
                : 'bg-[#070C18] border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {c.name} {c.obscurationPct}%
          </button>
        ))}
      </div>
    </div>
  );
};
