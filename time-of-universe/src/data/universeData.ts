export type WorldRegion = 'us' | 'americas' | 'europe' | 'mea' | 'asia-pacific';

export interface WorldCity {
  id: string;
  city: string;
  country: string;
  region: WorldRegion;
  timeZone: string;
  abbr: string;
  lat: number;
  lon: number;
  featured?: boolean;
}

export interface SkyEvent {
  id: string;
  title: string;
  category: 'eclipses' | 'meteors' | 'seasons';
  isoDate: string;
  peakWindow: string;
  visibility: string;
  usVisible: boolean;
  summary: string;
  viewingTip: string;
}

export interface CosmicEssay {
  id: string;
  category: string;
  readTime: string;
  published: string;
  title: string;
  deck: string;
  image: string;
  imageAlt: string;
  caption: string;
  keyTakeaways: string[];
  paragraphs: string[];
}

export const HERO_ECLIPSE_IMAGE = '/src/assets/images/cosmic_eclipse_hero_1797526432139.jpg';
export const LUNAR_OBSERVATORY_IMAGE = '/src/assets/images/lunar_phase_observatory_1797526431444.jpg';
export const DEEP_SPACE_NEBULA_IMAGE = '/src/assets/images/deep_space_nebula_1797526429067.jpg';
export const CHRONOMETER_IMAGE = '/src/assets/images/atomic_clock_chronometer_1797526430965.jpg';

export const WORLD_CITIES: WorldCity[] = [
  // United States
  { id: 'new-york', city: 'New York', country: 'United States', region: 'us', timeZone: 'America/New_York', abbr: 'EST/EDT', lat: 40.71, lon: -74.01, featured: true },
  { id: 'chicago', city: 'Chicago', country: 'United States', region: 'us', timeZone: 'America/Chicago', abbr: 'CST/CDT', lat: 41.88, lon: -87.63, featured: true },
  { id: 'denver', city: 'Denver', country: 'United States', region: 'us', timeZone: 'America/Denver', abbr: 'MST/MDT', lat: 39.74, lon: -104.99, featured: true },
  { id: 'phoenix', city: 'Phoenix', country: 'United States', region: 'us', timeZone: 'America/Phoenix', abbr: 'MST', lat: 33.45, lon: -112.07 },
  { id: 'los-angeles', city: 'Los Angeles', country: 'United States', region: 'us', timeZone: 'America/Los_Angeles', abbr: 'PST/PDT', lat: 34.05, lon: -118.24, featured: true },
  { id: 'san-francisco', city: 'San Francisco', country: 'United States', region: 'us', timeZone: 'America/Los_Angeles', abbr: 'PST/PDT', lat: 37.77, lon: -122.42 },
  { id: 'miami', city: 'Miami', country: 'United States', region: 'us', timeZone: 'America/New_York', abbr: 'EST/EDT', lat: 25.76, lon: -80.19 },
  { id: 'anchorage', city: 'Anchorage', country: 'United States', region: 'us', timeZone: 'America/Anchorage', abbr: 'AKST/AKDT', lat: 61.22, lon: -149.9 },
  { id: 'honolulu', city: 'Honolulu', country: 'United States', region: 'us', timeZone: 'Pacific/Honolulu', abbr: 'HST', lat: 21.31, lon: -157.86 },

  // Americas (Non-US)
  { id: 'toronto', city: 'Toronto', country: 'Canada', region: 'americas', timeZone: 'America/Toronto', abbr: 'EST/EDT', lat: 43.65, lon: -79.38, featured: true },
  { id: 'vancouver', city: 'Vancouver', country: 'Canada', region: 'americas', timeZone: 'America/Vancouver', abbr: 'PST/PDT', lat: 49.28, lon: -123.12 },
  { id: 'mexico-city', city: 'Mexico City', country: 'Mexico', region: 'americas', timeZone: 'America/Mexico_City', abbr: 'CST', lat: 19.43, lon: -99.13 },
  { id: 'sao-paulo', city: 'São Paulo', country: 'Brazil', region: 'americas', timeZone: 'America/Sao_Paulo', abbr: 'BRT', lat: -23.55, lon: -46.63, featured: true },
  { id: 'buenos-aires', city: 'Buenos Aires', country: 'Argentina', region: 'americas', timeZone: 'America/Argentina/Buenos_Aires', abbr: 'ART', lat: -34.6, lon: -58.38 },
  { id: 'santiago', city: 'Santiago', country: 'Chile', region: 'americas', timeZone: 'America/Santiago', abbr: 'CLT/CLST', lat: -33.45, lon: -70.67 },
  { id: 'bogota', city: 'Bogotá', country: 'Colombia', region: 'americas', timeZone: 'America/Bogota', abbr: 'COT', lat: 4.71, lon: -74.07 },
  { id: 'lima', city: 'Lima', country: 'Peru', region: 'americas', timeZone: 'America/Lima', abbr: 'PET', lat: -12.05, lon: -77.04 },

  // Europe
  { id: 'london', city: 'London', country: 'United Kingdom', region: 'europe', timeZone: 'Europe/London', abbr: 'GMT/BST', lat: 51.51, lon: -0.13, featured: true },
  { id: 'dublin', city: 'Dublin', country: 'Ireland', region: 'europe', timeZone: 'Europe/Dublin', abbr: 'GMT/IST', lat: 53.35, lon: -6.26 },
  { id: 'lisbon', city: 'Lisbon', country: 'Portugal', region: 'europe', timeZone: 'Europe/Lisbon', abbr: 'WET/WEST', lat: 38.72, lon: -9.14 },
  { id: 'paris', city: 'Paris', country: 'France', region: 'europe', timeZone: 'Europe/Paris', abbr: 'CET/CEST', lat: 48.86, lon: 2.35, featured: true },
  { id: 'madrid', city: 'Madrid', country: 'Spain', region: 'europe', timeZone: 'Europe/Madrid', abbr: 'CET/CEST', lat: 40.42, lon: -3.7 },
  { id: 'rome', city: 'Rome', country: 'Italy', region: 'europe', timeZone: 'Europe/Rome', abbr: 'CET/CEST', lat: 41.9, lon: 12.49 },
  { id: 'berlin', city: 'Berlin', country: 'Germany', region: 'europe', timeZone: 'Europe/Berlin', abbr: 'CET/CEST', lat: 52.52, lon: 13.4, featured: true },
  { id: 'zurich', city: 'Zurich', country: 'Switzerland', region: 'europe', timeZone: 'Europe/Zurich', abbr: 'CET/CEST', lat: 47.37, lon: 8.54 },
  { id: 'amsterdam', city: 'Amsterdam', country: 'Netherlands', region: 'europe', timeZone: 'Europe/Amsterdam', abbr: 'CET/CEST', lat: 52.37, lon: 4.9 },
  { id: 'stockholm', city: 'Stockholm', country: 'Sweden', region: 'europe', timeZone: 'Europe/Stockholm', abbr: 'CET/CEST', lat: 59.33, lon: 18.06 },
  { id: 'oslo', city: 'Oslo', country: 'Norway', region: 'europe', timeZone: 'Europe/Oslo', abbr: 'CET/CEST', lat: 59.91, lon: 10.75 },
  { id: 'warsaw', city: 'Warsaw', country: 'Poland', region: 'europe', timeZone: 'Europe/Warsaw', abbr: 'CET/CEST', lat: 52.23, lon: 21.01 },
  { id: 'athens', city: 'Athens', country: 'Greece', region: 'europe', timeZone: 'Europe/Athens', abbr: 'EET/EEST', lat: 37.98, lon: 23.73 },
  { id: 'istanbul', city: 'Istanbul', country: 'Turkey', region: 'europe', timeZone: 'Europe/Istanbul', abbr: 'TRT', lat: 41.01, lon: 28.97 },
  { id: 'kyiv', city: 'Kyiv', country: 'Ukraine', region: 'europe', timeZone: 'Europe/Kyiv', abbr: 'EET/EEST', lat: 50.45, lon: 30.52 },
  { id: 'moscow', city: 'Moscow', country: 'Russia', region: 'europe', timeZone: 'Europe/Moscow', abbr: 'MSK', lat: 55.75, lon: 37.62 },

  // Middle East & Africa
  { id: 'dubai', city: 'Dubai', country: 'United Arab Emirates', region: 'mea', timeZone: 'Asia/Dubai', abbr: 'GST', lat: 25.2, lon: 55.27, featured: true },
  { id: 'riyadh', city: 'Riyadh', country: 'Saudi Arabia', region: 'mea', timeZone: 'Asia/Riyadh', abbr: 'AST', lat: 24.71, lon: 46.67 },
  { id: 'doha', city: 'Doha', country: 'Qatar', region: 'mea', timeZone: 'Asia/Qatar', abbr: 'AST', lat: 25.28, lon: 51.53 },
  { id: 'jerusalem', city: 'Jerusalem', country: 'Israel', region: 'mea', timeZone: 'Asia/Jerusalem', abbr: 'IST/IDT', lat: 31.77, lon: 35.21 },
  { id: 'cairo', city: 'Cairo', country: 'Egypt', region: 'mea', timeZone: 'Africa/Cairo', abbr: 'EET', lat: 30.04, lon: 31.23, featured: true },
  { id: 'casablanca', city: 'Casablanca', country: 'Morocco', region: 'mea', timeZone: 'Africa/Casablanca', abbr: 'WET/WEST', lat: 33.57, lon: -7.59 },
  { id: 'lagos', city: 'Lagos', country: 'Nigeria', region: 'mea', timeZone: 'Africa/Lagos', abbr: 'WAT', lat: 6.52, lon: 3.38 },
  { id: 'nairobi', city: 'Nairobi', country: 'Kenya', region: 'mea', timeZone: 'Africa/Nairobi', abbr: 'EAT', lat: -1.29, lon: 36.82 },
  { id: 'addis-ababa', city: 'Addis Ababa', country: 'Ethiopia', region: 'mea', timeZone: 'Africa/Addis_Ababa', abbr: 'EAT', lat: 9.03, lon: 38.75 },
  { id: 'johannesburg', city: 'Johannesburg', country: 'South Africa', region: 'mea', timeZone: 'Africa/Johannesburg', abbr: 'SAST', lat: -26.2, lon: 28.04, featured: true },

  // Asia-Pacific
  { id: 'new-delhi', city: 'New Delhi', country: 'India', region: 'asia-pacific', timeZone: 'Asia/Kolkata', abbr: 'IST', lat: 28.61, lon: 77.21, featured: true },
  { id: 'mumbai', city: 'Mumbai', country: 'India', region: 'asia-pacific', timeZone: 'Asia/Kolkata', abbr: 'IST', lat: 19.08, lon: 72.88 },
  { id: 'karachi', city: 'Karachi', country: 'Pakistan', region: 'asia-pacific', timeZone: 'Asia/Karachi', abbr: 'PKT', lat: 24.86, lon: 67.01 },
  { id: 'dhaka', city: 'Dhaka', country: 'Bangladesh', region: 'asia-pacific', timeZone: 'Asia/Dhaka', abbr: 'BST', lat: 23.81, lon: 90.41 },
  { id: 'kathmandu', city: 'Kathmandu', country: 'Nepal', region: 'asia-pacific', timeZone: 'Asia/Kathmandu', abbr: 'NPT', lat: 27.72, lon: 85.32 },
  { id: 'colombo', city: 'Colombo', country: 'Sri Lanka', region: 'asia-pacific', timeZone: 'Asia/Colombo', abbr: 'SLST', lat: 6.93, lon: 79.86 },
  { id: 'bangkok', city: 'Bangkok', country: 'Thailand', region: 'asia-pacific', timeZone: 'Asia/Bangkok', abbr: 'ICT', lat: 13.75, lon: 100.5 },
  { id: 'ho-chi-minh', city: 'Ho Chi Minh City', country: 'Vietnam', region: 'asia-pacific', timeZone: 'Asia/Ho_Chi_Minh', abbr: 'ICT', lat: 10.82, lon: 106.63 },
  { id: 'jakarta', city: 'Jakarta', country: 'Indonesia', region: 'asia-pacific', timeZone: 'Asia/Jakarta', abbr: 'WIB', lat: -6.2, lon: 106.84 },
  { id: 'singapore', city: 'Singapore', country: 'Singapore', region: 'asia-pacific', timeZone: 'Asia/Singapore', abbr: 'SGT', lat: 1.35, lon: 103.82, featured: true },
  { id: 'kuala-lumpur', city: 'Kuala Lumpur', country: 'Malaysia', region: 'asia-pacific', timeZone: 'Asia/Kuala_Lumpur', abbr: 'MYT', lat: 3.14, lon: 101.69 },
  { id: 'manila', city: 'Manila', country: 'Philippines', region: 'asia-pacific', timeZone: 'Asia/Manila', abbr: 'PHT', lat: 14.6, lon: 120.98 },
  { id: 'shanghai', city: 'Shanghai', country: 'China', region: 'asia-pacific', timeZone: 'Asia/Shanghai', abbr: 'CST', lat: 31.23, lon: 121.47 },
  { id: 'hong-kong', city: 'Hong Kong', country: 'Hong Kong', region: 'asia-pacific', timeZone: 'Asia/Hong_Kong', abbr: 'HKT', lat: 22.32, lon: 114.17 },
  { id: 'taipei', city: 'Taipei', country: 'Taiwan', region: 'asia-pacific', timeZone: 'Asia/Taipei', abbr: 'CST', lat: 25.03, lon: 121.56 },
  { id: 'seoul', city: 'Seoul', country: 'South Korea', region: 'asia-pacific', timeZone: 'Asia/Seoul', abbr: 'KST', lat: 37.56, lon: 126.98 },
  { id: 'tokyo', city: 'Tokyo', country: 'Japan', region: 'asia-pacific', timeZone: 'Asia/Tokyo', abbr: 'JST', lat: 35.68, lon: 139.65, featured: true },
  { id: 'sydney', city: 'Sydney', country: 'Australia', region: 'asia-pacific', timeZone: 'Australia/Sydney', abbr: 'AEST/AEDT', lat: -33.87, lon: 151.21, featured: true },
  { id: 'auckland', city: 'Auckland', country: 'New Zealand', region: 'asia-pacific', timeZone: 'Pacific/Auckland', abbr: 'NZST/NZDT', lat: -36.85, lon: 174.76 },
];

export const SKY_EVENTS: SkyEvent[] = [
  {
    id: 'winter-solstice-2026',
    title: 'December Winter Solstice',
    category: 'seasons',
    isoDate: '2026-12-21T15:50:00Z',
    peakWindow: '10:50 AM EST (07:50 AM PST)',
    visibility: 'All 50 US States & Northern Hemisphere',
    usVisible: true,
    summary: 'Shortest day and longest night of the year across the United States as the Northern Hemisphere tilts farthest from the Sun.',
    viewingTip: 'Watch how low the midday Sun sits along the southern horizon at local solar noon.',
  },
  {
    id: 'quadrantids-2027',
    title: 'Quadrantids Meteor Shower Peak',
    category: 'meteors',
    isoDate: '2027-01-03T20:00:00Z',
    peakWindow: 'Jan 3–4, Pre-Dawn EST/PST',
    visibility: 'Continental US & Canada (Best in Dark Skies)',
    usVisible: true,
    summary: 'Sharp winter meteor shower producing bright blue fireballs radiating near Bootes with peak rates near 80–110 meteors per hour.',
    viewingTip: 'Look northeast between 2:00 AM and dawn local time away from city lights; the peak window lasts roughly 6 hours.',
  },
  {
    id: 'annular-solar-2027',
    title: 'Annular Solar Eclipse ("Ring of Fire")',
    category: 'eclipses',
    isoDate: '2027-02-06T16:00:00Z',
    peakWindow: '11:00 AM EST (08:00 AM PST)',
    visibility: 'South America, South Atlantic & West Africa',
    usVisible: false,
    summary: 'The Moon crosses centrally across the Sun near apogee, creating a bright 7-minute ring of sunlight along the narrow southern path.',
    viewingTip: 'Watch live telescope feeds from Chile and Argentina observatories; solar filters are mandatory for direct viewing.',
  },
  {
    id: 'penumbral-lunar-2027',
    title: 'February Penumbral Lunar Eclipse',
    category: 'eclipses',
    isoDate: '2027-02-20T23:13:00Z',
    peakWindow: '06:13 PM EST (03:13 PM PST)',
    visibility: 'Eastern & Central US, Americas, Europe & Africa',
    usVisible: true,
    summary: 'The Full Snow Moon glides through Earth’s outer penumbral shadow, subtly shading the upper lunar limb after moonrise on the US East Coast.',
    viewingTip: 'Visible to the naked eye from eastern US states shortly after sunset as the Moon rises in the east.',
  },
  {
    id: 'us-dst-2027',
    title: 'US Daylight Saving Time ("Spring Forward")',
    category: 'seasons',
    isoDate: '2027-03-14T07:00:00Z',
    peakWindow: '02:00 AM Local Time → 03:00 AM',
    visibility: 'United States (Except Hawaii & Most of Arizona)',
    usVisible: true,
    summary: 'Clocks across US EST, CST, MST, and PST states spring forward one hour, shifting sunset later into the evening.',
    viewingTip: 'Remember to adjust manual clocks Saturday night before bed; smartphones and atomic NTP servers update automatically.',
  },
  {
    id: 'vernal-equinox-2027',
    title: 'March Spring Vernal Equinox',
    category: 'seasons',
    isoDate: '2027-03-20T20:24:00Z',
    peakWindow: '04:24 PM EDT (01:24 PM PDT)',
    visibility: 'United States & Worldwide',
    usVisible: true,
    summary: 'Astronomical start of spring in the United States as the Sun crosses the celestial equator northward, balancing day and night.',
    viewingTip: 'The Sun rises almost due east and sets almost due west across every US latitude.',
  },
  {
    id: 'total-solar-2027',
    title: 'Historic 6-Minute Total Solar Eclipse',
    category: 'eclipses',
    isoDate: '2027-08-02T10:07:00Z',
    peakWindow: '06:07 AM EDT (03:07 AM PDT)',
    visibility: 'Spain, North Africa & Red Sea (Live Global Streams)',
    usVisible: false,
    summary: 'One of the longest total solar eclipses of the century, delivering up to 6 minutes 23 seconds of daytime totality across North Africa and Arabia.',
    viewingTip: 'Early-morning US viewers can watch NASA and European observatory livestreams starting around 5:00 AM EDT.',
  },
  {
    id: 'perseids-2027',
    title: 'Perseids Summer Meteor Shower Peak',
    category: 'meteors',
    isoDate: '2027-08-12T22:00:00Z',
    peakWindow: 'Aug 12–13, Midnight–Dawn Local',
    visibility: 'All 50 US States (Prime Summer Viewing)',
    usVisible: true,
    summary: 'America’s favorite summer skywatching event as Comet Swift-Tuttle debris streaks across warm August skies at 50–90 meteors per hour.',
    viewingTip: 'National Parks, desert Southwest, and rural coastlines offer crisp visibility after midnight local time.',
  },
  {
    id: 'geminids-2027',
    title: 'Geminids Meteor Shower Maximum',
    category: 'meteors',
    isoDate: '2027-12-14T18:30:00Z',
    peakWindow: 'Dec 14–15, 10:00 PM–Dawn Local',
    visibility: 'Continental US & Worldwide',
    usVisible: true,
    summary: 'Consistently the year’s strongest meteor display, originating from asteroid 3200 Phaethon with bright, slow multi-colored trails.',
    viewingTip: 'Unlike most showers, Geminids kick off early around 9:30 PM local time—bundle up and face east-southeast.',
  },
];

export const COSMIC_ESSAYS: CosmicEssay[] = [
  {
    id: 'cosmic-calendar',
    category: 'Cosmology',
    readTime: '6 min read',
    published: 'December 2026',
    title: 'Compressing 13.8 Billion Years Into One Calendar Year',
    deck: 'How the Cosmic Calendar maps the Big Bang, star formation, and every chapter of human history onto twelve familiar months.',
    image: DEEP_SPACE_NEBULA_IMAGE,
    imageAlt: 'Deep-space telescope view of star-forming cosmic dust pillars and glowing nebula',
    caption: 'Fig. 1 — Stellar nurseries illustrate the early epoch of heavy element formation roughly 9 billion years before Earth formed.',
    keyTakeaways: [
      'Each Cosmic Calendar month represents roughly 1.15 billion years of physical history.',
      'Our Sun and Solar System do not ignite until early September on the compressed timeline.',
      'All recorded human civilization occupies only the final 14 seconds before midnight on December 31.',
    ],
    paragraphs: [
      'Human intuition breaks down when confronted with billions of years. Whether reading a geological chart or an astrophysics paper, 100 million and 10 billion often register with the same abstract blur. Popularized by Carl Sagan, the Cosmic Calendar solves this cognitive scale problem by compressing the entire 13.787-billion-year age of the universe into a single 365-day year.',
      'On this scale, the Big Bang occurs at the first instant of January 1. Hydrogen and helium atoms condense roughly 380,000 years later—around 14 minutes past midnight on New Year’s Day. The Milky Way begins assembling its spiral disk in mid-March, while generations of massive stars forge carbon, oxygen, and iron across spring and summer.',
      'Our own Solar System appears surprisingly late: the Sun ignites on September 1, and Earth cools enough for liquid oceans by mid-September. Multi-cellular organisms wait until December, dinosaurs walk from December 25 to December 30, and every moon landing, telescope, and spacecraft in human history occurs within the final heartbeat of New Year’s Eve.',
    ],
  },
  {
    id: 'nist-atomic-clocks',
    category: 'US Timekeeping',
    readTime: '5 min read',
    published: 'December 2026',
    title: 'Inside NIST & USNO: How America’s Atomic Clocks Keep EST to PST Exact',
    deck: 'From caesium fountains in Boulder, Colorado to the US Naval Observatory in Washington, D.C., nanosecond timing powers the US economy.',
    image: CHRONOMETER_IMAGE,
    imageAlt: 'Precision brass armillary sphere and mechanical chronometer resting on stone',
    caption: 'Fig. 2 — Classical celestial chronometry laid the mathematical foundation for modern caesium atomic synchronization.',
    keyTakeaways: [
      'NIST in Boulder, Colorado and USNO in Washington, D.C. jointly maintain official US civilian and defense time.',
      'NIST-F2 caesium fountain clocks would neither gain nor lose a second in roughly 300 million years.',
      'Microsecond precision anchors Wall Street markets, GPS satellites, power grids, and 5G networks across all US timezones.',
    ],
    paragraphs: [
      'Every stock trade on Wall Street, GPS route on an interstate highway, and smartphone clock from New York to Honolulu relies on an invisible backbone of hyper-accurate timekeeping. Inside the National Institute of Standards and Technology (NIST) laboratories in Boulder, Colorado, laser-cooled caesium fountain clocks define the United States’ official civilian time scale.',
      'Working in tandem with the US Naval Observatory (USNO) in Washington, D.C., these atomic ensembles feed synchronized time across nine US timezones—spanning Eastern, Central, Mountain, Pacific, Alaska, and Hawaii-Aleutian standards. Radio station WWVB in Fort Collins, Colorado broadcasts that time signal nationwide every single second.',
      'In modern US infrastructure, even tiny microsecond drift can scramble financial order timestamps or satellite triangulation. By locking atomic oscillators directly to GPS constellations and fiber-optic timing hubs, American timekeeping stays synchronized with global Coordinated Universal Time (UTC) down to billionths of a second.',
    ],
  },
  {
    id: 'saros-eclipse-cycle',
    category: 'Celestial Mechanics',
    readTime: '4 min read',
    published: 'November 2026',
    title: 'Why Total Solar Eclipses Repeat Every 18 Years Across the Globe',
    deck: 'Understanding the Saros cycle—connecting North America’s 2024 Great Eclipse to future global eclipses like August 2027.',
    image: HERO_ECLIPSE_IMAGE,
    imageAlt: 'Total solar eclipse corona shining above an astronomical observatory horizon',
    caption: 'Fig. 3 — During totality, the Moon’s apparent angular diameter matches the Sun closely enough to unveil the solar corona.',
    keyTakeaways: [
      'One Saros cycle equals 6,585.3 days (18 years, 11 days, and 8 hours).',
      'Because of the extra 8 hours, each subsequent eclipse shifts roughly 120 degrees westward in longitude.',
      'The next major total solar eclipse crossing the contiguous United States arrives on August 12, 2045.',
    ],
    paragraphs: [
      'Long before orbital computers existed, ancient astronomers noticed an uncanny pattern in sky records: nearly identical solar and lunar eclipses recur every 18 years, 11 days, and 8 hours. Known as the Saros cycle, this rhythm emerges when three distinct lunar cycles—the synodic, draconic, and anomalistic months—snap back into near-perfect alignment.',
      'Because the cycle includes an extra third of a day (roughly 8 hours), Earth rotates an additional 120 degrees between twin eclipses. That is why the April 2024 Great North American Eclipse won’t repeat in the exact same US corridor after one Saros—though after three Saros cycles (54 years and 34 days), the shadow returns close to its original longitude.',
      'Skywatchers who experienced totality in Texas, Ohio, or Vermont can mark two major milestones ahead: the historic 6-minute Saros 136 total solar eclipse in August 2027 overseas, and America’s next coast-to-coast total solar eclipse stretching from California to Florida on August 12, 2045.',
    ],
  },
];
