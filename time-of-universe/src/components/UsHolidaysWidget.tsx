import React, { useMemo, useState } from 'react';
import { Calendar, Flag } from 'lucide-react';
import { splitCountdown } from '../utils/astronomy';
import { getUpcomingUsHolidays, UsFederalHoliday } from '../utils/usHolidays';

interface UsHolidaysWidgetProps {
  now: Date;
}

export const UsHolidaysWidget: React.FC<UsHolidaysWidgetProps> = ({ now }) => {
  const [filterMode, setFilterMode] = useState<'all' | 'summer-fall' | 'long-weekend'>('all');
  const [selectedHolidayId, setSelectedHolidayId] = useState<string | null>(null);

  const upcomingHolidays = useMemo(() => getUpcomingUsHolidays(now), [now]);

  const filteredHolidays = useMemo(() => {
    if (filterMode === 'summer-fall') {
      return upcomingHolidays.filter((h) => h.group === 'summer-fall');
    }
    if (filterMode === 'long-weekend') {
      return upcomingHolidays.filter((h) => h.isThreeDayWeekend);
    }
    return upcomingHolidays;
  }, [upcomingHolidays, filterMode]);

  const featuredHoliday: UsFederalHoliday = useMemo(() => {
    if (selectedHolidayId) {
      const match = upcomingHolidays.find((h) => h.id === selectedHolidayId);
      if (match) return match;
    }
    return upcomingHolidays[0];
  }, [upcomingHolidays, selectedHolidayId]);

  const countdown = useMemo(
    () => splitCountdown(featuredHoliday.observedDate, now),
    [featuredHoliday.observedDate, now]
  );

  const formatUsDate = (d: Date) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div id="us-holidays" className="mb-12 bg-[#0B1221] border border-slate-800 rounded-xl p-6">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1.5">
            US Federal Holidays Calendar
          </p>
          <h3 className="text-xl md:text-2xl font-semibold text-white tracking-tight">
            Upcoming US Public Holidays & Long Weekends
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070C18] border border-slate-800 rounded-lg self-start lg:self-auto">
          {(
            [
              ['all', 'All Upcoming (11)'],
              ['summer-fall', 'Memorial, July 4th & Labor Day'],
              ['long-weekend', '3-Day Weekends'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterMode(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterMode === key
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Live Countdown Spotlight */}
      <div className="bg-[#070C18] border border-slate-800 rounded-xl p-5 md:p-6 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
            <span className="inline-flex items-center gap-1 font-mono font-medium text-cyan-300">
              <Flag className="w-3.5 h-3.5" />
              {featuredHoliday.id === upcomingHolidays[0].id
                ? 'Next Federal Holiday'
                : 'Selected Holiday Countdown'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{featuredHoliday.marketStatus}</span>
          </div>

          <h4 className="text-2xl font-display font-semibold text-white">
            {featuredHoliday.name}
          </h4>

          <p className="text-sm text-slate-300 mt-1.5">
            Observed Date:{' '}
            <span className="font-mono font-medium text-white">
              {formatUsDate(featuredHoliday.observedDate)}
            </span>
            {featuredHoliday.wasObservedShifted && (
              <span className="text-xs text-slate-400 ml-2">
                (Actual date: {formatUsDate(featuredHoliday.date)})
              </span>
            )}
          </p>
          <p className="text-xs text-slate-400 mt-1">{featuredHoliday.ruleLabel}</p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-4 gap-2.5">
          {[
            ['Days', countdown.days],
            ['Hours', pad(countdown.hours)],
            ['Min', pad(countdown.minutes)],
            ['Sec', pad(countdown.seconds)],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="bg-[#0B1221] border border-slate-800 rounded-lg py-3 px-2 text-center"
            >
              <div className="text-xl md:text-2xl font-mono font-semibold tabular-nums text-white">
                {val}
              </div>
              <div className="text-[11px] font-mono uppercase text-slate-400 mt-0.5">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Holidays Interactive Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredHolidays.map((holiday) => {
          const daysAway = Math.max(
            0,
            Math.ceil((holiday.observedDate.getTime() - now.getTime()) / 86400000)
          );
          const isFeatured = holiday.id === featuredHoliday.id;

          return (
            <button
              key={holiday.id}
              type="button"
              onClick={() => setSelectedHolidayId(holiday.id)}
              className={`text-left p-4 rounded-xl border transition-colors ${
                isFeatured
                  ? 'bg-cyan-500/10 border-cyan-400/50'
                  : 'bg-[#070C18] border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  {formatUsDate(holiday.observedDate)}
                </span>
                <span className="text-xs font-mono font-semibold tabular-nums text-cyan-300 whitespace-nowrap shrink-0">
                  {daysAway === 0 ? 'Today' : `${daysAway}d`}
                </span>
              </div>

              <div className="text-sm font-semibold text-white leading-snug">
                {holiday.name}
              </div>

              <div className="text-xs text-slate-400 mt-1">
                {holiday.ruleLabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
