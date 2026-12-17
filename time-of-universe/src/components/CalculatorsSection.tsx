import React, { useMemo, useState } from 'react';
import { CalendarDays, Orbit, Timer } from 'lucide-react';

interface CalculatorsSectionProps {
  now: Date;
}

export const CalculatorsSection: React.FC<CalculatorsSectionProps> = ({ now }) => {
  const [activeTab, setActiveTab] = useState<'cosmic-age' | 'date-diff' | 'planetary'>('cosmic-age');

  // Cosmic Age Calculator
  const [birthDate, setBirthDate] = useState('1998-08-15');

  // Date Difference Calculator
  const [startDate, setStartDate] = useState('2026-12-17');
  const [endDate, setEndDate] = useState('2027-08-02');

  const ageStats = useMemo(() => {
    const birth = new Date(`${birthDate}T00:00:00`);
    if (Number.isNaN(birth.getTime()) || birth.getTime() > now.getTime()) {
      return null;
    }

    const diffMs = now.getTime() - birth.getTime();
    const totalDays = Math.floor(diffMs / 86400000);
    const totalSeconds = Math.floor(diffMs / 1000);
    const exactYears = diffMs / (365.2425 * 86400000);

    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday.getTime() <= now.getTime()) {
      nextBirthday.setFullYear(now.getFullYear() + 1);
    }
    const daysToBirthday = Math.ceil((nextBirthday.getTime() - now.getTime()) / 86400000);

    // Earth travels ~29.78 km/s around the Sun
    const kmOrbited = Math.round(totalSeconds * 29.78);

    return {
      years,
      months,
      days,
      totalDays,
      totalSeconds,
      daysToBirthday,
      kmOrbited,
      exactYears,
    };
  }, [birthDate, now]);

  const dateDiffStats = useMemo(() => {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return null;
    }
    const min = start <= end ? start : end;
    const max = start <= end ? end : start;
    const totalDays = Math.round((max.getTime() - min.getTime()) / 86400000);
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;

    let businessDays = 0;
    const cursor = new Date(min);
    while (cursor < max) {
      const dayOfWeek = cursor.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        businessDays += 1;
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return {
      totalDays,
      weeks,
      remDays,
      businessDays,
      totalHours: totalDays * 24,
    };
  }, [startDate, endDate]);

  const planetaryAges = useMemo(() => {
    if (!ageStats) return [];
    const planets = [
      { name: 'Mercury', orbitalYears: 0.2408467, dayHours: 1407.6 },
      { name: 'Venus', orbitalYears: 0.61519726, dayHours: 5832.5 },
      { name: 'Earth', orbitalYears: 1.0, dayHours: 24.0 },
      { name: 'Mars', orbitalYears: 1.8808158, dayHours: 24.6 },
      { name: 'Jupiter', orbitalYears: 11.862615, dayHours: 9.9 },
      { name: 'Saturn', orbitalYears: 29.447498, dayHours: 10.7 },
    ];
    return planets.map((p) => ({
      ...p,
      planetYears: (ageStats.exactYears / p.orbitalYears).toFixed(2),
    }));
  }, [ageStats]);

  return (
    <section id="calculators" className="py-16 border-b border-slate-800/90">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2">
              Evergreen Time Utilities
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
              Precision Age, Duration & Planetary Calculators
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1221] border border-slate-800 rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('cosmic-age')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'cosmic-age'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              Exact & Cosmic Age
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('date-diff')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'date-diff'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Days Between Dates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('planetary')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'planetary'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              Age on Other Planets
            </button>
          </div>
        </div>

        {activeTab === 'cosmic-age' && (
          <div className="bg-[#0B1221] border border-slate-800 rounded-xl p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4">
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Enter Your Date of Birth
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#070C18] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                  Computes chronological age down to live elapsed seconds alongside total orbital
                  distance traveled aboard Earth around the Sun.
                </p>
              </div>

              <div className="lg:col-span-8">
                {!ageStats ? (
                  <p className="text-sm text-rose-400">
                    Please choose a valid birth date in the past.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Chronological Age</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                        {ageStats.years}y {ageStats.months}m {ageStats.days}d
                      </p>
                    </div>
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Total Days Lived</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                        {ageStats.totalDays.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Next Birthday</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-cyan-300 mt-1">
                        {ageStats.daysToBirthday} days
                      </p>
                    </div>
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Solar Orbit Distance</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-amber-300 mt-1">
                        {(ageStats.kmOrbited / 1e9).toFixed(2)}B km
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'date-diff' && (
          <div className="bg-[#0B1221] border border-slate-800 rounded-xl p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#070C18] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#070C18] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                {dateDiffStats && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Calendar Days</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                        {dateDiffStats.totalDays.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Weeks & Days</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                        {dateDiffStats.weeks}w {dateDiffStats.remDays}d
                      </p>
                    </div>
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Weekdays</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-cyan-300 mt-1">
                        {dateDiffStats.businessDays.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-[#070C18] border border-slate-800 rounded-lg p-4">
                      <p className="text-xs text-slate-400">Total Hours</p>
                      <p className="text-xl font-mono font-semibold tabular-nums text-amber-300 mt-1">
                        {dateDiffStats.totalHours.toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'planetary' && (
          <div className="bg-[#0B1221] border border-slate-800 rounded-xl p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <p className="text-sm text-slate-300">
                Orbital age calculated using your birth date ({birthDate}) divided by each planet’s
                sidereal orbital period.
              </p>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="h-10 px-3 bg-[#070C18] border border-slate-700 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 self-start sm:self-auto"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {planetaryAges.map((planet) => (
                <div
                  key={planet.name}
                  className="bg-[#070C18] border border-slate-800 rounded-lg p-4"
                >
                  <p className="text-xs font-medium text-cyan-300">{planet.name}</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums text-white mt-1">
                    {planet.planetYears}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400 mt-1">
                    1 day = {planet.dayHours}h
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
