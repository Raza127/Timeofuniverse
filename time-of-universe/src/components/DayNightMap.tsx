import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Satellite, Sun } from 'lucide-react';
import { WORLD_CITIES, WorldCity } from '../data/universeData';
import { NIGHT_CITY_LIGHTS, WORLD_LANDMASSES } from '../data/worldGeo';
import { formatCityClock, getSubsolarPoint, projectLatLon } from '../utils/astronomy';

interface DayNightMapProps {
  now: Date;
  homeCity: WorldCity;
  use24Hour: boolean;
  onSelectCity: (city: WorldCity) => void;
}

const LOGICAL_W = 960;
const LOGICAL_H = 460;
const LIGHT_W = 192;
const LIGHT_H = 92;

interface CloudBand {
  lon: number;
  lat: number;
  rx: number;
  ry: number;
  speed: number;
  alpha: number;
}

const CLOUD_BANDS: CloudBand[] = [
  { lon: -140, lat: 46, rx: 42, ry: 9, speed: 0.018, alpha: 0.16 },
  { lon: -65, lat: 24, rx: 35, ry: 7, speed: 0.022, alpha: 0.14 },
  { lon: -20, lat: 52, rx: 48, ry: 10, speed: 0.015, alpha: 0.15 },
  { lon: 25, lat: -12, rx: 32, ry: 8, speed: 0.02, alpha: 0.14 },
  { lon: 75, lat: 14, rx: 36, ry: 8, speed: 0.017, alpha: 0.15 },
  { lon: 128, lat: 34, rx: 44, ry: 9, speed: 0.021, alpha: 0.16 },
  { lon: 155, lat: -38, rx: 52, ry: 11, speed: 0.019, alpha: 0.14 },
  { lon: -105, lat: -45, rx: 54, ry: 10, speed: 0.016, alpha: 0.15 },
];

export const DayNightMap: React.FC<DayNightMapProps> = ({
  now,
  homeCity,
  use24Hour,
  onSelectCity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [offsetHours, setOffsetHours] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Advance 24h rotation simulation smoothly when playing
  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = (t - last) / 1000;
      last = t;
      setOffsetHours((prev) => {
        const next = prev + dt * 2.2;
        return next > 12 ? -12 : next;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [isPlaying]);

  const displayDate = useMemo(
    () => new Date(now.getTime() + offsetHours * 3600000),
    [now, offsetHours]
  );

  const subsolar = useMemo(() => getSubsolarPoint(displayDate), [displayDate]);

  const liveSceneRef = useRef({ displayDate, subsolar });
  liveSceneRef.current = { displayDate, subsolar };

  const activeCity = useMemo(
    () => WORLD_CITIES.find((c) => c.id === hoveredCityId) ?? homeCity,
    [hoveredCityId, homeCity]
  );

  const activeClock = useMemo(
    () => formatCityClock(displayDate, activeCity.timeZone, use24Hour),
    [displayDate, activeCity.timeZone, use24Hour]
  );

  // Animated Canvas Earth Renderer (Oceans, Continents, Clouds, Smooth Twilight Terminator, City Lights, ISS)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!lightCanvasRef.current) {
      const lc = document.createElement('canvas');
      lc.width = LIGHT_W;
      lc.height = LIGHT_H;
      lightCanvasRef.current = lc;
    }
    const lightCanvas = lightCanvasRef.current;
    const lightCtx = lightCanvas.getContext('2d');
    if (!lightCtx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rad = Math.PI / 180;
    let rafId = 0;

    const renderFrame = (animTime: number) => {
      const { displayDate: curDate, subsolar: curSubsolar } = liveSceneRef.current;
      const tSec = prefersReducedMotion ? 0 : animTime / 1000;

      // 1. Ocean Gradient Base
      const oceanGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      oceanGrad.addColorStop(0, '#1B4978');
      oceanGrad.addColorStop(0.5, '#215B94');
      oceanGrad.addColorStop(1, '#163E68');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle Latitude/Longitude Graticule
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.10)';
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        const { y } = projectLatLon(lat, 0, LOGICAL_W, LOGICAL_H);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_W, y);
        ctx.stroke();
      }
      for (let lon = -150; lon <= 150; lon += 30) {
        const { x } = projectLatLon(0, lon, LOGICAL_W, LOGICAL_H);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, LOGICAL_H);
        ctx.stroke();
      }

      // 2. Continents (Natural Satellite Terrain Colors)
      for (const land of WORLD_LANDMASSES) {
        ctx.beginPath();
        land.coords.forEach(([lon, lat], idx) => {
          const { x, y } = projectLatLon(lat, lon, LOGICAL_W, LOGICAL_H);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();

        if (land.climate === 'polar') {
          ctx.fillStyle = '#DCE6F0';
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)';
        } else if (land.climate === 'arid') {
          ctx.fillStyle = '#B8A67E';
          ctx.strokeStyle = 'rgba(226, 214, 182, 0.45)';
        } else {
          const landGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
          landGrad.addColorStop(0, '#5E7E63');
          landGrad.addColorStop(0.5, '#4A7B52');
          landGrad.addColorStop(1, '#587A5A');
          ctx.fillStyle = landGrad;
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        }
        ctx.lineWidth = 0.9;
        ctx.fill();
        ctx.stroke();
      }

      // 3. Drifting Atmospheric Cloud Bands
      ctx.save();
      for (const cloud of CLOUD_BANDS) {
        let lon = cloud.lon + tSec * cloud.speed * 18;
        while (lon > 195) lon -= 390;
        const { x, y } = projectLatLon(cloud.lat, lon, LOGICAL_W, LOGICAL_H);
        const rx = (cloud.rx / 360) * LOGICAL_W;
        const ry = (cloud.ry / 180) * LOGICAL_H;
        const cGrad = ctx.createRadialGradient(x, y, rx * 0.1, x, y, rx);
        cGrad.addColorStop(0, `rgba(255, 255, 255, ${cloud.alpha})`);
        cGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Smooth Realistic Solar Terminator + Golden Twilight Ring + Ocean Sun Glint
      const subLatRad = curSubsolar.lat * rad;
      const sinSubLat = Math.sin(subLatRad);
      const cosSubLat = Math.cos(subLatRad);

      const imgData = lightCtx.createImageData(LIGHT_W, LIGHT_H);
      const data = imgData.data;

      for (let py = 0; py < LIGHT_H; py++) {
        const lat = 90 - ((py + 0.5) / LIGHT_H) * 180;
        const latRad = lat * rad;
        const sinLat = Math.sin(latRad);
        const cosLat = Math.cos(latRad);

        for (let px = 0; px < LIGHT_W; px++) {
          const lon = -180 + ((px + 0.5) / LIGHT_W) * 360;
          const dLonRad = (lon - curSubsolar.lon) * rad;
          const sinAlt = sinLat * sinSubLat + cosLat * cosSubLat * Math.cos(dLonRad);
          const idx = (py * LIGHT_W + px) * 4;

          if (sinAlt > 0.09) {
            // Daylight + subtle solar sheen near zenith
            if (sinAlt > 0.84) {
              const glint = (sinAlt - 0.84) / 0.16;
              data[idx] = 255;
              data[idx + 1] = 244;
              data[idx + 2] = 214;
              data[idx + 3] = Math.round(glint * 58);
            } else {
              data[idx + 3] = 0;
            }
          } else if (sinAlt >= -0.13) {
            // Sunset / Sunrise Twilight Gradient Band
            const t = (0.09 - sinAlt) / 0.22; // 0 = day edge, 1 = night edge
            const amber = Math.sin(t * Math.PI);
            data[idx] = Math.round(234 * amber + 10 * (1 - amber));
            data[idx + 1] = Math.round(115 * amber + 18 * (1 - amber));
            data[idx + 2] = Math.round(32 * amber + 44 * (1 - amber));
            data[idx + 3] = Math.round(t * 195 + amber * 45);
          } else {
            // Deep Night Shadow
            data[idx] = 5;
            data[idx + 1] = 10;
            data[idx + 2] = 24;
            data[idx + 3] = 205;
          }
        }
      }
      lightCtx.putImageData(imgData, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(lightCanvas, 0, 0, LOGICAL_W, LOGICAL_H);
      ctx.restore();

      // 5. Dynamic City Lights on Night Side
      for (const [lon, lat, intensity] of NIGHT_CITY_LIGHTS) {
        const latRad = lat * rad;
        const dLonRad = (lon - curSubsolar.lon) * rad;
        const sinAlt =
          Math.sin(latRad) * sinSubLat + Math.cos(latRad) * cosSubLat * Math.cos(dLonRad);

        if (sinAlt < 0.02) {
          const nightFactor = Math.min(1, (0.02 - sinAlt) / 0.16);
          const { x, y } = projectLatLon(lat, lon, LOGICAL_W, LOGICAL_H);
          const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.5 + lon);
          const alpha = nightFactor * intensity * shimmer;

          const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 6.5);
          glow.addColorStop(0, `rgba(254, 240, 138, ${alpha * 0.95})`);
          glow.addColorStop(0.5, `rgba(245, 158, 11, ${alpha * 0.45})`);
          glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Subsolar Zenith Sun Marker
      const sunPt = projectLatLon(curSubsolar.lat, curSubsolar.lon, LOGICAL_W, LOGICAL_H);
      const sunPulse = 1 + Math.sin(tSec * 2.2) * 0.12;
      const sunHalo = ctx.createRadialGradient(
        sunPt.x,
        sunPt.y,
        2,
        sunPt.x,
        sunPt.y,
        18 * sunPulse
      );
      sunHalo.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      sunHalo.addColorStop(0.45, 'rgba(245, 158, 11, 0.35)');
      sunHalo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunPt.x, sunPt.y, 18 * sunPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sunPt.x, sunPt.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 7. Live Animated ISS Orbital Ground Track (51.6° inclination)
      const issBaseLon = ((curDate.getTime() / 60000) * 3.8 + tSec * 12) % 360 - 180;
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.32)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      let prevPx: number | null = null;
      for (let step = -90; step <= 90; step += 4) {
        let lon = issBaseLon + step * 2;
        while (lon > 180) lon -= 360;
        while (lon < -180) lon += 360;
        const issLat = 51.6 * Math.sin((lon + 35) * rad * 1.0);
        const { x, y } = projectLatLon(issLat, lon, LOGICAL_W, LOGICAL_H);
        if (prevPx === null || Math.abs(x - prevPx) > LOGICAL_W * 0.4) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        prevPx = x;
      }
      ctx.stroke();
      ctx.restore();

      // ISS Position & Pulse
      const issLatNow = 51.6 * Math.sin((issBaseLon + 35) * rad);
      const issPt = projectLatLon(issLatNow, issBaseLon, LOGICAL_W, LOGICAL_H);
      const ripple = (tSec * 0.8) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - ripple) * 0.7})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(issPt.x, issPt.y, 4 + ripple * 13, 0, Math.PI * 2);
      ctx.stroke();

      // ISS miniature body
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(issPt.x - 5, issPt.y - 1.5, 10, 3);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(issPt.x - 7, issPt.y - 4, 3, 8);
      ctx.fillRect(issPt.x + 4, issPt.y - 4, 3, 8);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const offsetLabel =
    offsetHours === 0
      ? 'Live UTC Now'
      : `${offsetHours > 0 ? '+' : ''}${offsetHours.toFixed(1)}h Preview`;

  return (
    <div className="mb-12 bg-[#0B1221] border border-slate-800 rounded-xl p-5 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
            Live Earth Observatory & Solar Terminator
          </p>
          <h3 className="text-lg font-semibold text-white">
            Real-Time Daylight, Twilight & Night City Lights
          </h3>
        </div>

        <div className="flex items-center gap-3 px-3.5 py-2 rounded-lg bg-[#070C18] border border-slate-800 text-xs">
          <span className="font-semibold text-white">
            {activeCity.city}, {activeCity.country}
          </span>
          <span className="font-mono tabular-nums text-cyan-300 font-semibold">
            {activeClock.time}
            {activeClock.period ? ` ${activeClock.period}` : ''}
          </span>
          <span className="text-slate-400 hidden sm:inline">{activeCity.abbr}</span>
        </div>
      </div>

      {/* Realistic Animated Canvas + Interactive City Pins Overlay */}
      <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-[#0B1726]">
        <canvas
          ref={canvasRef}
          className="w-full h-auto block aspect-[960/460]"
          aria-label="Animated Earth day, twilight, and night city lights map"
        />

        {/* Interactive Clickable City Markers */}
        <svg
          viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
          className="absolute inset-0 w-full h-full"
          role="group"
          aria-label="Interactive global observatory cities"
        >
          {WORLD_CITIES.map((city) => {
            const pt = projectLatLon(city.lat, city.lon, LOGICAL_W, LOGICAL_H);
            const isHome = city.id === homeCity.id;
            const isHovered = city.id === hoveredCityId;
            const cityClock = formatCityClock(displayDate, city.timeZone, use24Hour);
            const isDaylight = cityClock.hour24 >= 6 && cityClock.hour24 < 18;
            const labelLeft = pt.x > LOGICAL_W * 0.72;

            return (
              <g
                key={city.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredCityId(city.id)}
                onMouseLeave={() => setHoveredCityId(null)}
                onClick={() => onSelectCity(city)}
              >
                <circle r="12" fill="transparent" />
                {isHome && (
                  <circle
                    r="9"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeOpacity="0.8"
                  />
                )}
                <circle
                  r={isHome || isHovered ? 5 : 2.8}
                  fill={isHome ? '#2563EB' : isDaylight ? '#F59E0B' : '#38BDF8'}
                  stroke="#FFFFFF"
                  strokeWidth={isHome || isHovered ? 1.5 : 1.1}
                />
                {(isHome || isHovered) && (
                  <g transform={`translate(${labelLeft ? -(city.city.length * 6.5 + 56) : 9}, -9)`}>
                    <rect
                      x="0"
                      y="-11"
                      width={city.city.length * 6.5 + 48}
                      height="19"
                      rx="4"
                      fill="#0F172A"
                      fillOpacity="0.92"
                      stroke="rgba(148, 163, 184, 0.35)"
                      strokeWidth="0.8"
                    />
                    <text
                      x="6"
                      y="2"
                      fill="#F8FAFC"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {city.city} {cityClock.time}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive 24h Rotation Simulation & Telemetry Controls */}
      <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              isPlaying
                ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                : 'bg-[#070C18] text-cyan-200 border border-cyan-500/35 hover:bg-slate-800'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Rotation' : 'Simulate 24h Day/Night'}
          </button>

          {offsetHours !== 0 && (
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setOffsetHours(0);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-200 bg-[#070C18] border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Back to Live
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <input
              type="range"
              min={-12}
              max={12}
              step={0.25}
              value={offsetHours}
              aria-label="Preview Earth rotation offset in hours"
              onChange={(e) => {
                setIsPlaying(false);
                setOffsetHours(Number(e.target.value));
              }}
              className="w-36 sm:w-44 accent-cyan-400 cursor-pointer"
            />
            <span className="text-xs font-mono tabular-nums text-slate-300 min-w-[92px]">
              {offsetLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            Solar Zenith: {Math.abs(subsolar.lat).toFixed(1)}° {subsolar.lat >= 0 ? 'N' : 'S'},{' '}
            {Math.abs(subsolar.lon).toFixed(1)}° {subsolar.lon >= 0 ? 'E' : 'W'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Satellite className="w-3.5 h-3.5 text-cyan-400" />
            ISS Orbital Track
          </span>
        </div>
      </div>
    </div>
  );
};
