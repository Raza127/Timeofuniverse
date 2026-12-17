import React, { useMemo, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Compass, Moon } from 'lucide-react';
import { LUNAR_OBSERVATORY_IMAGE, SKY_EVENTS, SkyEvent } from '../data/universeData';
import { getMoonPhaseInfo } from '../utils/astronomy';
import { UsEclipseMap } from './UsEclipseMap';

interface SkyEventsSectionProps {
  now: Date;
}

function formatCountdown(targetIso: string, now: Date): {
  days: number;
  hours: number;
  minutes: number;
  passed: boolean;
} {
  const diffMs = new Date(targetIso).getTime() - now.getTime();
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, passed: true };
  }
  const totalMin = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const minutes = totalMin % 60;
  return { days, hours, minutes, passed: false };
}

export const SkyEventsSection: React.FC<SkyEventsSectionProps> = ({ now }) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'eclipses' | 'meteors' | 'seasons'>('all');
  const [usOnly, setUsOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const moon = useMemo(() => getMoonPhaseInfo(now), [now]);

  const upcomingEvents = useMemo(() => {
    return SKY_EVENTS.filter((ev) => {
      const notPassed = new Date(ev.isoDate).getTime() > now.getTime() - 86400000;
      const matchesCat = categoryFilter === 'all' || ev.category === categoryFilter;
      const matchesUs = !usOnly || ev.usVisible;
      return notPassed && matchesCat && matchesUs;
    });
  }, [now, categoryFilter, usOnly]);

  const categoryLabel = (cat: SkyEvent['category']) => {
    if (cat === 'eclipses') return 'Eclipse';
    if (cat === 'meteors') return 'Meteor Shower';
    return 'Seasons & DST';
  };

  return (
    <section id="sky-events" className="py-16 border-b border-slate-800/90 bg-[#070C18]/70">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2">
            Celestial Calendar & Lunar Observatory
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
            Live Moon Phase & Upcoming Sky Events
          </h2>
        </div>

        {/* Lunar Observatory Featured Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#0B1221] border border-slate-800 rounded-xl overflow-hidden mb-12">
          <div className="lg:col-span-5 relative min-h-[260px] bg-slate-950">
            {!imgFailed ? (
              <img
                src={LUNAR_OBSERVATORY_IMAGE}
                alt="High-resolution lunar surface illumination and craters"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-300 bg-slate-900">
                <Moon className="w-10 h-10 mb-3 text-amber-400" />
                <span className="text-sm font-medium">{moon.phaseName}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-3">
                <span className="font-mono uppercase tracking-wider text-amber-300 font-medium">
                  Lunar Cycle Telemetry
                </span>
                <span aria-hidden="true">·</span>
                <span>Synodic Period 29.53 Days</span>
              </div>

              <h3 className="text-2xl md:text-3xl font-display font-semibold text-white mb-2">
                {moon.phaseName}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Calculated directly from the lunar synodic ephemeris. Illumination percentage and
                lunar age update continuously for skywatchers, astrophotographers, and calendar
                planners.
              </p>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-2">
                <span>Lunar Illumination</span>
                <span className="font-semibold text-amber-300 tabular-nums">
                  {moon.illuminationPct}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-300"
                  style={{ width: `${moon.illuminationPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 pt-5 mt-5 border-t border-slate-800">
                <div>
                  <p className="text-xs text-slate-400">Lunar Age</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-white mt-0.5">
                    {moon.ageDays.toFixed(1)} d
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Next Full Moon</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-white mt-0.5">
                    {Math.max(1, Math.ceil(moon.daysToFull))} d
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Next New Moon</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-white mt-0.5">
                    {Math.max(1, Math.ceil(moon.daysToNew))} d
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive US Solar Eclipse Path Map */}
        <UsEclipseMap />

        {/* Upcoming Sky Events Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1221] border border-slate-800 rounded-lg self-start">
            {(
              [
                ['all', 'All Events'],
                ['eclipses', 'Eclipses'],
                ['meteors', 'Meteor Showers'],
                ['seasons', 'Seasons & DST'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === key
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setUsOnly((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
              usOnly
                ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-semibold'
                : 'bg-[#0B1221] border-slate-700 text-slate-200 hover:bg-slate-800'
            }`}
          >
            {usOnly ? 'Showing: Visible in USA' : 'Filter: Visible in USA'}
          </button>
        </div>

        {/* Event List */}
        <div className="space-y-3">
          {upcomingEvents.map((ev) => {
            const countdown = formatCountdown(ev.isoDate, now);
            const isExpanded = expandedId === ev.id;
            const formattedDate = new Intl.DateTimeFormat('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              timeZone: 'America/New_York',
            }).format(new Date(ev.isoDate));

            return (
              <div
                key={ev.id}
                className="bg-[#0B1221] border border-slate-800 rounded-xl p-5 transition-colors hover:border-slate-600"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-medium text-cyan-300">
                        {categoryLabel(ev.category)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {formattedDate}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.usVisible ? 'Visible in USA' : 'Global / Livestream'}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{ev.title}</h3>
                    <p className="text-sm text-slate-300 max-w-2xl">{ev.summary}</p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-5 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                    <div className="text-left md:text-right">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        Countdown
                      </p>
                      <p className="text-base font-mono font-semibold tabular-nums text-amber-300">
                        {countdown.passed
                          ? 'Active Window'
                          : `${countdown.days}d ${String(countdown.hours).padStart(2, '0')}h ${String(
                              countdown.minutes
                            ).padStart(2, '0')}m`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-cyan-200 bg-[#070C18] border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Viewing Guide
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
                    <div>
                      <span className="font-semibold text-white block mb-1">
                        Peak Timing
                      </span>
                      <span className="font-mono text-cyan-300">{ev.peakWindow}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-white block mb-1">
                        Visibility Corridor
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        {ev.visibility}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-white block mb-1">
                        Observer Advice
                      </span>
                      <span>{ev.viewingTip}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
