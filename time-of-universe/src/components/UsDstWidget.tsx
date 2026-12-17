import React, { useMemo, useState } from 'react';
import { Clock, RotateCcw, RotateCw, ShieldCheck } from 'lucide-react';
import { WorldCity } from '../data/universeData';
import { getUsDstSchedule, splitCountdown } from '../utils/astronomy';

interface UsDstWidgetProps {
  now: Date;
  homeCity: WorldCity;
}

interface UsDstZoneOption {
  id: string;
  label: string;
  timeZone: string;
  stdAbbr: string;
  dstAbbr: string;
  stdOffsetHours: number;
  sampleCities: string;
}

const US_DST_ZONES: UsDstZoneOption[] = [
  {
    id: 'eastern',
    label: 'Eastern',
    timeZone: 'America/New_York',
    stdAbbr: 'EST',
    dstAbbr: 'EDT',
    stdOffsetHours: -5,
    sampleCities: 'New York, Miami, Atlanta, Boston',
  },
  {
    id: 'central',
    label: 'Central',
    timeZone: 'America/Chicago',
    stdAbbr: 'CST',
    dstAbbr: 'CDT',
    stdOffsetHours: -6,
    sampleCities: 'Chicago, Dallas, Houston, Minneapolis',
  },
  {
    id: 'mountain',
    label: 'Mountain',
    timeZone: 'America/Denver',
    stdAbbr: 'MST',
    dstAbbr: 'MDT',
    stdOffsetHours: -7,
    sampleCities: 'Denver, Salt Lake City, Albuquerque',
  },
  {
    id: 'pacific',
    label: 'Pacific',
    timeZone: 'America/Los_Angeles',
    stdAbbr: 'PST',
    dstAbbr: 'PDT',
    stdOffsetHours: -8,
    sampleCities: 'Los Angeles, San Francisco, Seattle',
  },
  {
    id: 'alaska',
    label: 'Alaska',
    timeZone: 'America/Anchorage',
    stdAbbr: 'AKST',
    dstAbbr: 'AKDT',
    stdOffsetHours: -9,
    sampleCities: 'Anchorage, Fairbanks, Juneau',
  },
];

export const UsDstWidget: React.FC<UsDstWidgetProps> = ({ now, homeCity }) => {
  const defaultZoneId = useMemo(() => {
    const match = US_DST_ZONES.find((z) => z.timeZone === homeCity.timeZone);
    return match ? match.id : 'eastern';
  }, [homeCity.timeZone]);

  const [selectedZoneId, setSelectedZoneId] = useState<string>(defaultZoneId);

  const activeZone = useMemo(
    () => US_DST_ZONES.find((z) => z.id === selectedZoneId) ?? US_DST_ZONES[0],
    [selectedZoneId]
  );

  const schedule = useMemo(
    () => getUsDstSchedule(now, activeZone.timeZone, activeZone.stdOffsetHours),
    [now, activeZone]
  );

  const springCountdown = useMemo(
    () => splitCountdown(schedule.nextSpringForward, now),
    [schedule.nextSpringForward, now]
  );

  const fallCountdown = useMemo(
    () => splitCountdown(schedule.nextFallBack, now),
    [schedule.nextFallBack, now]
  );

  const formatTransitionDate = (date: Date, tz: string) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div id="us-dst" className="mb-12 bg-[#0B1221] border border-slate-800 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1.5">
            US Daylight Saving Time Tracker
          </p>
          <h3 className="text-xl md:text-2xl font-semibold text-white tracking-tight">
            Spring Forward & Fall Back Countdown ({activeZone.label} Time)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070C18] border border-slate-800 rounded-lg self-start lg:self-auto">
          {US_DST_ZONES.map((zone) => (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSelectedZoneId(zone.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                zone.id === activeZone.id
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {zone.label}
            </button>
          ))}
        </div>
      </div>

      {/* Current Zone Status Bar */}
      <div className="mb-5 px-4 py-3 rounded-lg bg-[#070C18] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-300">
          <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="font-semibold text-white">
            {schedule.isDstActive
              ? `Daylight Saving Time Active (${activeZone.dstAbbr})`
              : `Standard Time Active (${activeZone.stdAbbr})`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-cyan-300">{schedule.currentOffsetLabel}</span>
        </div>
        <span className="text-slate-400">{activeZone.sampleCities}</span>
      </div>

      {/* Side-by-Side Spring Forward & Fall Back Countdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Spring Forward Card */}
        <div
          className={`p-5 rounded-xl border transition-colors ${
            schedule.nextTransitionKind === 'spring'
              ? 'bg-amber-500/10 border-amber-400/40'
              : 'bg-[#070C18] border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <span className="font-mono font-semibold text-amber-300 uppercase tracking-wider">
                  Spring Forward (+1 Hour)
                </span>
                {schedule.nextTransitionKind === 'spring' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-cyan-300">Next Transition</span>
                  </>
                )}
              </div>
              <h4 className="text-base font-semibold text-white">
                {formatTransitionDate(schedule.nextSpringForward, activeZone.timeZone)}
              </h4>
            </div>
            <RotateCw className="w-5 h-5 text-amber-300 shrink-0" />
          </div>

          <div className="grid grid-cols-4 gap-2.5 my-4">
            {[
              ['Days', springCountdown.days],
              ['Hours', pad(springCountdown.hours)],
              ['Min', pad(springCountdown.minutes)],
              ['Sec', pad(springCountdown.seconds)],
            ].map(([unit, val]) => (
              <div
                key={String(unit)}
                className="bg-[#0B1221] border border-slate-800 rounded-lg py-2.5 px-2 text-center"
              >
                <div className="text-xl md:text-2xl font-mono font-semibold tabular-nums text-white">
                  {val}
                </div>
                <div className="text-[11px] font-mono text-slate-400 uppercase mt-0.5">
                  {unit}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-300">
            Clocks jump from <span className="font-mono font-medium text-amber-200">2:00 AM {activeZone.stdAbbr}</span>{' '}
            to <span className="font-mono font-medium text-amber-200">3:00 AM {activeZone.dstAbbr}</span> (2nd
            Sunday in March).
          </p>
        </div>

        {/* Fall Back Card */}
        <div
          className={`p-5 rounded-xl border transition-colors ${
            schedule.nextTransitionKind === 'fall'
              ? 'bg-cyan-500/10 border-cyan-400/40'
              : 'bg-[#070C18] border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <span className="font-mono font-semibold text-cyan-300 uppercase tracking-wider">
                  Fall Back (-1 Hour)
                </span>
                {schedule.nextTransitionKind === 'fall' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-amber-300">Next Transition</span>
                  </>
                )}
              </div>
              <h4 className="text-base font-semibold text-white">
                {formatTransitionDate(schedule.nextFallBack, activeZone.timeZone)}
              </h4>
            </div>
            <RotateCcw className="w-5 h-5 text-cyan-300 shrink-0" />
          </div>

          <div className="grid grid-cols-4 gap-2.5 my-4">
            {[
              ['Days', fallCountdown.days],
              ['Hours', pad(fallCountdown.hours)],
              ['Min', pad(fallCountdown.minutes)],
              ['Sec', pad(fallCountdown.seconds)],
            ].map(([unit, val]) => (
              <div
                key={String(unit)}
                className="bg-[#0B1221] border border-slate-800 rounded-lg py-2.5 px-2 text-center"
              >
                <div className="text-xl md:text-2xl font-mono font-semibold tabular-nums text-white">
                  {val}
                </div>
                <div className="text-[11px] font-mono text-slate-400 uppercase mt-0.5">
                  {unit}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-300">
            Clocks return from{' '}
            <span className="font-mono font-medium text-cyan-200">2:00 AM {activeZone.dstAbbr}</span> to{' '}
            <span className="font-mono font-medium text-cyan-200">1:00 AM {activeZone.stdAbbr}</span> (1st Sunday
            in November).
          </p>
        </div>
      </div>

      {/* DST-Exempt US Regions Reference */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong className="font-medium text-slate-200">No DST Observed:</strong> Hawaii (HST),
            most of Arizona (MST year-round, excluding Navajo Nation), Puerto Rico, Guam & USVI.
          </span>
        </span>
      </div>
    </div>
  );
};
