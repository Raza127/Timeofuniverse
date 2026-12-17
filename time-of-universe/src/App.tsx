import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { CalculatorsSection } from './components/CalculatorsSection';
import { CosmicGlassBar } from './components/CosmicGlassBar';
import { DailyBlogSection } from './components/DailyBlogSection';
import { ExplainersSection } from './components/ExplainersSection';
import { FeaturedEclipseBanner } from './components/FeaturedEclipseBanner';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary';
import { HeroChronometer } from './components/HeroChronometer';
import { LegalPagesSection } from './components/LegalPagesSection';
import { SkyEventsSection } from './components/SkyEventsSection';
import { WorldClockSection } from './components/WorldClockSection';
import { LEGAL_PAGES, LegalPageId } from './data/legalData';
import { SKY_EVENTS, WORLD_CITIES, WorldCity, WorldRegion } from './data/universeData';
import {
  formatCityClock,
  formatUtcOffset,
  getApproxSunTimes,
  getJulianDay,
  getMoonPhaseInfo,
  getTimeZoneOffsetMinutes,
} from './utils/astronomy';
import { applySeoMetadata, DEFAULT_SEO } from './utils/seo';
import { SpaceAudioEngine, SpaceSoundMode } from './utils/spaceAudio';

function parseLegalHash(hash: string): LegalPageId | null {
  const clean = hash.replace(/^#/, '') as LegalPageId;
  return LEGAL_PAGES.some((p) => p.id === clean) ? clean : null;
}

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [homeCityId, setHomeCityId] = useState<string>(() => {
    try {
      return localStorage.getItem('tou_us_home_city') || 'new-york';
    } catch {
      return 'new-york';
    }
  });
  const [use24Hour, setUse24Hour] = useState<boolean>(false);
  const [cityPickerOpen, setCityPickerOpen] = useState<boolean>(false);
  const [cityModalSearch, setCityModalSearch] = useState<string>('');
  const [cityModalRegion, setCityModalRegion] = useState<'all' | WorldRegion>('all');
  const [audioPlaying, setAudioPlaying] = useState<boolean>(false);
  const [soundMode, setSoundMode] = useState<SpaceSoundMode>('corona');
  const [activeLegalPage, setActiveLegalPage] = useState<LegalPageId | null>(() =>
    typeof window !== 'undefined' ? parseLegalHash(window.location.hash) : null
  );
  const audioRef = useRef<SpaceAudioEngine | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    const onHashChange = () => {
      setActiveLegalPage(parseLegalHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('hashchange', onHashChange);
      audioRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (activeLegalPage) {
      const page = LEGAL_PAGES.find((p) => p.id === activeLegalPage);
      if (page) {
        applySeoMetadata({
          title: page.seoTitle,
          description: page.seoDescription,
          hash: page.id,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    applySeoMetadata(DEFAULT_SEO);
  }, [activeLegalPage]);

  const handleToggleSpaceAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new SpaceAudioEngine();
    }
    if (audioPlaying) {
      audioRef.current.stop();
      setAudioPlaying(false);
    } else {
      audioRef.current.start(soundMode);
      setAudioPlaying(true);
    }
  };

  const handleChangeSoundMode = (nextMode: SpaceSoundMode) => {
    setSoundMode(nextMode);
    if (audioPlaying && audioRef.current) {
      audioRef.current.setMode(nextMode);
    }
  };

  const homeCity = useMemo(
    () => WORLD_CITIES.find((c) => c.id === homeCityId) ?? WORLD_CITIES[0],
    [homeCityId]
  );

  const filteredModalCities = useMemo(() => {
    const q = cityModalSearch.trim().toLowerCase();
    return WORLD_CITIES.filter((c) => {
      const matchesRegion = cityModalRegion === 'all' || c.region === cityModalRegion;
      const matchesQuery =
        !q ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.abbr.toLowerCase().includes(q) ||
        c.timeZone.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [cityModalSearch, cityModalRegion]);

  const handleSelectHomeCity = (city: WorldCity) => {
    setHomeCityId(city.id);
    try {
      localStorage.setItem('tou_us_home_city', city.id);
    } catch {
      // ignore storage failure
    }
    setCityPickerOpen(false);
    setCityModalSearch('');
  };

  const handleJumpToSection = (sectionId: string) => {
    if (activeLegalPage) {
      setActiveLegalPage(null);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenLegalPage = (id: LegalPageId) => {
    setActiveLegalPage(id);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `#${id}`);
    }
  };

  const handleCloseLegalPage = () => {
    setActiveLegalPage(null);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const homeClock = useMemo(
    () => formatCityClock(now, homeCity.timeZone, use24Hour),
    [now, homeCity.timeZone, use24Hour]
  );

  const homeOffset = useMemo(
    () => formatUtcOffset(getTimeZoneOffsetMinutes(now, homeCity.timeZone)),
    [now, homeCity.timeZone]
  );

  const homeSun = useMemo(
    () => getApproxSunTimes(now, homeCity.lat, homeCity.lon, homeCity.timeZone),
    [now, homeCity]
  );

  const moon = useMemo(() => getMoonPhaseInfo(now), [now]);
  const julianDay = useMemo(() => getJulianDay(now).toFixed(4), [now]);

  const nextEclipse = useMemo(() => {
    return (
      SKY_EVENTS.find(
        (ev) => ev.category === 'eclipses' && new Date(ev.isoDate).getTime() > now.getTime()
      ) ?? SKY_EVENTS[0]
    );
  }, [now]);

  return (
    <div className="min-h-screen bg-[#050914] sci-fi-grid text-slate-100 flex flex-col">
      {/* Top Bar: strictly 3-zone contract */}
      <header className="sticky top-0 z-40 bg-[#050914]/90 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              if (activeLegalPage) {
                e.preventDefault();
                handleCloseLegalPage();
              }
            }}
            className="text-lg font-display font-semibold tracking-tight text-white hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Time of Universe
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#world-clock"
              onClick={(e) => {
                if (activeLegalPage) {
                  e.preventDefault();
                  handleJumpToSection('world-clock');
                }
              }}
              className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              World Clock
            </a>
            <a
              href="#converter"
              onClick={(e) => {
                if (activeLegalPage) {
                  e.preventDefault();
                  handleJumpToSection('converter');
                }
              }}
              className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Converter
            </a>
            <a
              href="#sky-events"
              onClick={(e) => {
                if (activeLegalPage) {
                  e.preventDefault();
                  handleJumpToSection('sky-events');
                }
              }}
              className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sky Events
            </a>
            <a
              href="#calculators"
              onClick={(e) => {
                if (activeLegalPage) {
                  e.preventDefault();
                  handleJumpToSection('calculators');
                }
              }}
              className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Calculators
            </a>
            <a
              href="#daily-blog"
              onClick={(e) => {
                if (activeLegalPage) {
                  e.preventDefault();
                  handleJumpToSection('daily-blog');
                }
              }}
              className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Daily Blog
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setCityPickerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="w-3.5 h-3.5" />
            {homeCity.city}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {activeLegalPage ? (
          <LegalPagesSection
            activeLegalPage={activeLegalPage}
            onSelectLegalPage={handleOpenLegalPage}
            onCloseLegalPage={handleCloseLegalPage}
          />
        ) : (
          <>
            {/* Hero Stage: Stacked Large Chronometer + Large Animated Eclipse Showcase */}
            <section className="py-10 md:py-14 border-b border-slate-800/90">
              <div className="max-w-6xl mx-auto px-6">
                <div className="space-y-6">
                  {/* Top: Full-Width Animated Primary Chronometer */}
                  <HeroChronometer
                    now={now}
                    homeCity={homeCity}
                    homeOffset={homeOffset}
                    homeClock={homeClock}
                    julianDay={julianDay}
                    homeSun={homeSun}
                    use24Hour={use24Hour}
                  />

                  {/* Directly Below: Larger Animated Featured Eclipse Banner */}
                  <FeaturedEclipseBanner
                    now={now}
                    nextEclipse={nextEclipse}
                    audioPlaying={audioPlaying}
                    soundMode={soundMode}
                    onToggleSpaceAudio={handleToggleSpaceAudio}
                    onChangeSoundMode={handleChangeSoundMode}
                    onJumpToSkyEvents={() => handleJumpToSection('sky-events')}
                  />
                </div>

                {/* Full-Width 4-Column Telemetry Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl">
                    <p className="text-xs text-slate-400">Age of the Universe</p>
                    <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                      13.787 <span className="text-xs font-normal text-cyan-300">Billion yrs</span>
                    </p>
                  </div>
                  <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl">
                    <p className="text-xs text-slate-400">Moon Phase Today</p>
                    <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                      {moon.illuminationPct}%{' '}
                      <span className="text-xs font-normal text-amber-300">{moon.phaseName}</span>
                    </p>
                  </div>
                  <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl">
                    <p className="text-xs text-slate-400">Daylight in {homeCity.city}</p>
                    <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                      {homeSun.dayLength}
                    </p>
                  </div>
                  <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl">
                    <p className="text-xs text-slate-400">Earth Orbital Speed</p>
                    <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
                      29.78 <span className="text-xs font-normal text-cyan-300">km/s</span>
                    </p>
                  </div>
                </div>

                <CosmicGlassBar
                  onSelectCity={handleSelectHomeCity}
                  onJumpToSection={handleJumpToSection}
                />
              </div>
            </section>

            <WorldClockSection
              now={now}
              homeCity={homeCity}
              onSelectHomeCity={handleSelectHomeCity}
              use24Hour={use24Hour}
              onToggle24Hour={() => setUse24Hour((prev) => !prev)}
            />

            <SkyEventsSection now={now} />

            <CalculatorsSection now={now} />

            <FirestoreErrorBoundary>
              <DailyBlogSection />
            </FirestoreErrorBoundary>

            <ExplainersSection />
          </>
        )}
      </main>

      <footer className="border-t border-slate-800 bg-[#040710] py-12">
        <div className="max-w-6xl mx-auto px-6 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <span className="font-display font-semibold text-white text-sm">
                Time of Universe
              </span>
              <span className="mx-2 text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>timeofuniverse.in · Precision World Time, US Timezones & Cosmic Telemetry</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#world-clock"
                onClick={(e) => {
                  if (activeLegalPage) {
                    e.preventDefault();
                    handleJumpToSection('world-clock');
                  }
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                World Clock
              </a>
              <a
                href="#converter"
                onClick={(e) => {
                  if (activeLegalPage) {
                    e.preventDefault();
                    handleJumpToSection('converter');
                  }
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                Timezone Converter
              </a>
              <a
                href="#sky-events"
                onClick={(e) => {
                  if (activeLegalPage) {
                    e.preventDefault();
                    handleJumpToSection('sky-events');
                  }
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                Sky Events
              </a>
              <a
                href="#calculators"
                onClick={(e) => {
                  if (activeLegalPage) {
                    e.preventDefault();
                    handleJumpToSection('calculators');
                  }
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                Calculators
              </a>
              <a
                href="#daily-blog"
                onClick={(e) => {
                  if (activeLegalPage) {
                    e.preventDefault();
                    handleJumpToSection('daily-blog');
                  }
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                Daily Blog
              </a>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <nav aria-label="Legal and compliance pages" className="flex flex-wrap items-center gap-4">
              {LEGAL_PAGES.map((legal) => (
                <a
                  key={legal.id}
                  href={`#${legal.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenLegalPage(legal.id);
                  }}
                  className={`transition-colors whitespace-nowrap shrink-0 ${
                    activeLegalPage === legal.id
                      ? 'text-cyan-300 font-medium underline underline-offset-4'
                      : 'hover:text-slate-200'
                  }`}
                >
                  {legal.navLabel}
                </a>
              ))}
            </nav>
            <p className="text-slate-500">
              © {new Date().getFullYear()} Time of Universe · All ephemeris and timezone data for informational reference.
            </p>
          </div>
        </div>
      </footer>

      {/* Home City Picker Modal */}
      {cityPickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-city-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setCityPickerOpen(false);
            }
          }}
        >
          <div className="bg-[#0B1221] border border-slate-700 rounded-xl max-w-2xl w-full p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h2 id="home-city-modal-title" className="text-lg font-semibold text-white">
                Select Home Observatory City
              </h2>
              <button
                type="button"
                onClick={() => setCityPickerOpen(false)}
                aria-label="Close city selector"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Choose any hub across {WORLD_CITIES.length} world cities. Clock offsets, sunrise/sunset metrics, and default timezones update automatically.
            </p>

            {/* Search & Region Filter */}
            <div className="space-y-3 mb-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={cityModalSearch}
                  onChange={(e) => setCityModalSearch(e.target.value)}
                  placeholder="Search country, city, or timezone (e.g. India, Brazil, Japan, EST)..."
                  className="w-full h-10 pl-9 pr-9 text-sm bg-[#070C18] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                {cityModalSearch && (
                  <button
                    type="button"
                    onClick={() => setCityModalSearch('')}
                    aria-label="Clear city search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070C18] border border-slate-800 rounded-lg">
                {(
                  [
                    ['all', `All (${WORLD_CITIES.length})`],
                    ['us', 'USA'],
                    ['americas', 'Americas'],
                    ['europe', 'Europe'],
                    ['mea', 'Middle East & Africa'],
                    ['asia-pacific', 'Asia-Pacific'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCityModalRegion(key)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      cityModalRegion === key
                        ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredModalCities.length === 0 ? (
              <div className="py-10 text-center border border-slate-800 rounded-lg bg-[#070C18]">
                <p className="text-sm text-slate-300">
                  No cities or countries match "{cityModalSearch}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCityModalSearch('');
                    setCityModalRegion('all');
                  }}
                  className="mt-2 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:underline"
                >
                  Show all world cities
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                {filteredModalCities.map((city) => {
                  const selected = city.id === homeCity.id;
                  const cityClock = formatCityClock(now, city.timeZone, use24Hour);
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleSelectHomeCity(city)}
                      className={`flex items-center justify-between gap-2 text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                        selected
                          ? 'bg-cyan-500/15 border-cyan-400/60 text-cyan-100 font-semibold'
                          : 'bg-[#070C18] border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{city.city}</div>
                        <div className="text-[11px] text-slate-400 font-normal truncate">
                          {city.country} · {city.abbr}
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-cyan-300 shrink-0">
                        {cityClock.time}
                        {cityClock.period ? ` ${cityClock.period}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
