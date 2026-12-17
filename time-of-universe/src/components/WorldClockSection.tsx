import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Clock, Copy, Search, Sun } from 'lucide-react';
import { WORLD_CITIES, WorldCity, WorldRegion } from '../data/universeData';
import { DayNightMap } from './DayNightMap';
import { UsDstWidget } from './UsDstWidget';
import { UsHolidaysWidget } from './UsHolidaysWidget';
import {
  convertLocalInputBetweenZones,
  formatCityClock,
  formatRelativeDiff,
  formatUtcOffset,
  getApproxSunTimes,
  getTimeZoneOffsetMinutes,
} from '../utils/astronomy';

interface WorldClockSectionProps {
  now: Date;
  homeCity: WorldCity;
  onSelectHomeCity: (city: WorldCity) => void;
  use24Hour: boolean;
  onToggle24Hour: () => void;
}

export const WorldClockSection: React.FC<WorldClockSectionProps> = ({
  now,
  homeCity,
  onSelectHomeCity,
  use24Hour,
  onToggle24Hour,
}) => {
  const [regionFilter, setRegionFilter] = useState<'all' | WorldRegion>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllCities, setShowAllCities] = useState(false);
  const [copiedTime, setCopiedTime] = useState(false);

  const [fromCityId, setFromCityId] = useState('new-york');
  const [toCityId, setToCityId] = useState('los-angeles');
  const [dateInput, setDateInput] = useState(() =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())
  );
  const [timeInput, setTimeInput] = useState(() => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/New_York',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    return parts;
  });

  const homeOffsetMin = useMemo(
    () => getTimeZoneOffsetMinutes(now, homeCity.timeZone),
    [now, homeCity.timeZone]
  );

  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WORLD_CITIES.filter((c) => {
      const matchesRegion = regionFilter === 'all' || c.region === regionFilter;
      const matchesSearch =
        !q ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.abbr.toLowerCase().includes(q);
      return matchesRegion && matchesSearch;
    });
  }, [regionFilter, searchQuery]);

  const isDefaultOverview = regionFilter === 'all' && searchQuery.trim() === '';
  const visibleCities = useMemo(() => {
    if (isDefaultOverview && !showAllCities) {
      return filteredCities.filter((c) => c.featured || c.id === homeCity.id);
    }
    return filteredCities;
  }, [filteredCities, isDefaultOverview, showAllCities, homeCity.id]);

  const fromCity = useMemo(
    () => WORLD_CITIES.find((c) => c.id === fromCityId) ?? WORLD_CITIES[0],
    [fromCityId]
  );
  const toCity = useMemo(
    () => WORLD_CITIES.find((c) => c.id === toCityId) ?? WORLD_CITIES[8],
    [toCityId]
  );

  const conversion = useMemo(
    () => convertLocalInputBetweenZones(dateInput, timeInput, fromCity.timeZone, toCity.timeZone),
    [dateInput, timeInput, fromCity.timeZone, toCity.timeZone]
  );

  const handleSwapCities = () => {
    setFromCityId(toCityId);
    setToCityId(fromCityId);
  };

  const handleUseCurrentTime = () => {
    const current = new Date();
    setDateInput(new Intl.DateTimeFormat('en-CA', { timeZone: fromCity.timeZone }).format(current));
    setTimeInput(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: fromCity.timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(current)
    );
  };

  const overlapHours = useMemo(() => {
    const fromOffset = getTimeZoneOffsetMinutes(now, fromCity.timeZone);
    const toOffset = getTimeZoneOffsetMinutes(now, toCity.timeZone);
    const diffHours = (toOffset - fromOffset) / 60;
    const fmtHour = (hour24: number, mins: string) => {
      if (use24Hour) {
        return `${String(hour24).padStart(2, '0')}:${mins}`;
      }
      const period = hour24 >= 12 ? 'PM' : 'AM';
      const h12 = hour24 % 12 || 12;
      return mins === '00' ? `${h12} ${period}` : `${h12}:${mins} ${period}`;
    };
    return [9, 10, 11, 13, 15, 17, 19, 21].map((h) => {
      const targetH = ((Math.round((h + diffHours) * 2) / 2) % 24 + 24) % 24;
      const targetWhole = Math.floor(targetH);
      const targetMin = targetH % 1 === 0.5 ? '30' : '00';
      const isBusinessFriendly = targetWhole >= 8 && targetWhole <= 19;
      return {
        fromLabel: fmtHour(h, '00'),
        toLabel: fmtHour(targetWhole, targetMin),
        isBusinessFriendly,
      };
    });
  }, [now, fromCity.timeZone, toCity.timeZone, use24Hour]);

  return (
    <section id="world-clock" className="py-16 border-b border-slate-800/90">
      <div className="max-w-6xl mx-auto px-6">
        {/* Live Timezone Converter */}
        <div id="converter" className="mb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2">
                US & Global Timezone Converter
              </p>
              <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
                Convert US Timezones (EST, CST, MST, PST) & Global Hubs
              </h2>
            </div>
            <button
              type="button"
              onClick={handleUseCurrentTime}
              className="self-start md:self-auto px-3.5 py-2 text-xs font-medium text-cyan-200 bg-[#0B1221] hover:bg-slate-800 border border-cyan-500/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Reset to Current Time
            </button>
          </div>

          <div className="bg-[#0B1221] border border-slate-800 rounded-xl p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              <div className="lg:col-span-4">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Source City & Timezone
                </label>
                <select
                  value={fromCityId}
                  onChange={(e) => setFromCityId(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#070C18] border border-slate-700 rounded-lg text-sm font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  {WORLD_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.city}, {c.country} ({c.abbr})
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapCities}
                  aria-label="Swap source and destination timezones"
                  className="h-11 w-11 inline-flex items-center justify-center rounded-lg bg-[#070C18] border border-slate-700 text-cyan-300 hover:bg-slate-800 transition-colors"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-4">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Target City & Timezone
                </label>
                <select
                  value={toCityId}
                  onChange={(e) => setToCityId(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#070C18] border border-slate-700 rounded-lg text-sm font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  {WORLD_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.city}, {c.country} ({c.abbr})
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Date</label>
                  <input
                    type="date"
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="w-full h-11 px-2.5 bg-[#070C18] border border-slate-700 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Time</label>
                  <input
                    type="time"
                    value={timeInput}
                    onChange={(e) => setTimeInput(e.target.value)}
                    className="w-full h-11 px-2.5 bg-[#070C18] border border-slate-700 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Converted Local Time in {toCity.city}
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl md:text-4xl font-mono font-semibold tabular-nums text-white">
                    {conversion.targetTime}
                  </span>
                  <span className="text-xs font-mono text-cyan-300 font-medium">
                    {toCity.abbr} · {conversion.dayShiftLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                  <p className="text-sm text-slate-300">{conversion.targetDate}</p>
                  <button
                    type="button"
                    onClick={() => {
                      const text = `${timeInput} ${fromCity.city} (${fromCity.abbr}) = ${conversion.targetTime} ${toCity.city} (${toCity.abbr}, ${conversion.targetDate})`;
                      navigator.clipboard?.writeText(text).catch(() => {});
                      setCopiedTime(true);
                      window.setTimeout(() => setCopiedTime(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-200 bg-[#070C18] border border-slate-700 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedTime ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-cyan-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Time
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="md:col-span-7">
                <p className="text-xs font-medium text-slate-400 mb-2">
                  Daily Call Overlap ({fromCity.city} → {toCity.city})
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {overlapHours.map((slot) => (
                    <div
                      key={slot.fromLabel}
                      className={`px-2 py-2 rounded-lg border text-center ${
                        slot.isBusinessFriendly
                          ? 'bg-cyan-500/10 border-cyan-500/35 text-white'
                          : 'bg-[#070C18] border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-mono font-semibold tabular-nums">
                        {slot.fromLabel}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-cyan-300 mt-0.5">
                        {slot.toLabel}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* US Daylight Saving Time Countdown Widget */}
        <UsDstWidget now={now} homeCity={homeCity} />

        {/* US Federal Holidays Countdown Widget */}
        <UsHolidaysWidget now={now} />

        {/* Live Day & Night Terminator Map */}
        <DayNightMap
          now={now}
          homeCity={homeCity}
          use24Hour={use24Hour}
          onSelectCity={onSelectHomeCity}
        />

        {/* World Clock Directory */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1.5">
                Live World Clock
              </p>
              <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
                Current Local Time Across Major Cities
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search city or country..."
                  className="h-10 pl-9 pr-3.5 text-sm bg-[#0B1221] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1221] border border-slate-800 rounded-lg">
                {(
                  [
                    ['all', 'All'],
                    ['us', 'United States'],
                    ['americas', 'Americas'],
                    ['europe', 'Europe'],
                    ['mea', 'Middle East & Africa'],
                    ['asia-pacific', 'Asia-Pacific'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRegionFilter(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      regionFilter === key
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
                onClick={onToggle24Hour}
                className="h-10 px-3.5 text-xs font-mono font-medium bg-[#0B1221] border border-slate-700 rounded-lg text-cyan-300 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {use24Hour ? '24H Format' : '12H Format'}
              </button>
            </div>
          </div>

          {visibleCities.length === 0 ? (
            <div className="py-12 text-center border border-slate-800 rounded-xl bg-[#0B1221]">
              <p className="text-sm text-slate-300">No cities match "{searchQuery}".</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRegionFilter('all');
                }}
                className="mt-3 px-4 py-2 text-xs font-medium text-cyan-300 hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {visibleCities.map((city) => {
                const clock = formatCityClock(now, city.timeZone, use24Hour);
                const offsetMin = getTimeZoneOffsetMinutes(now, city.timeZone);
                const sun = getApproxSunTimes(now, city.lat, city.lon, city.timeZone);
                const isHome = city.id === homeCity.id;

                return (
                  <div
                    key={city.id}
                    className={`p-5 rounded-xl border transition-colors ${
                      isHome
                        ? 'bg-cyan-500/10 border-cyan-400/50'
                        : 'bg-[#0B1221] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-base font-semibold text-white leading-tight">
                          {city.city}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {city.country} · {formatUtcOffset(offsetMin)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectHomeCity(city)}
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          isHome
                            ? 'bg-cyan-400 text-slate-950 font-semibold'
                            : 'bg-[#070C18] text-slate-300 border border-slate-700 hover:border-cyan-400/40 hover:text-white'
                        }`}
                      >
                        {isHome ? 'Home City' : 'Set Home'}
                      </button>
                    </div>

                    <div className="flex items-baseline gap-1.5 my-2">
                      <span className="text-2xl font-mono font-semibold tabular-nums text-white">
                        {clock.time}
                      </span>
                      <span className="text-sm font-mono tabular-nums text-cyan-300/80">
                        :{clock.seconds}
                      </span>
                      {clock.period && (
                        <span className="text-xs font-mono font-medium text-amber-300 ml-1">
                          {clock.period}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 pt-3 mt-3 border-t border-slate-800/80">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        {formatRelativeDiff(offsetMin, homeOffsetMin)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        {sun.sunrise}–{sun.sunset}
                      </span>
                    </div>
                  </div>
                );
                })}
              </div>
              {isDefaultOverview && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllCities((prev) => !prev)}
                    className="px-5 py-2.5 text-xs font-medium text-cyan-200 bg-[#0B1221] hover:bg-slate-800 border border-cyan-500/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {showAllCities
                      ? 'Show Featured Global Hubs Only'
                      : `Show All ${WORLD_CITIES.length} World Cities & Countries`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
