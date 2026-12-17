export type UsRegionId = 'west' | 'mountain' | 'central' | 'south' | 'northeast' | 'alaska';

export interface UsEclipseCityPoint {
  id: string;
  name: string;
  state: string;
  region: UsRegionId;
  lon: number;
  lat: number;
  isAlaska?: boolean;
  obscurationPct: number;
  duration: string;
  maxTimeLocal: string;
  status: 'Totality' | 'Deep Partial' | 'Partial';
}

export interface UsRegionalSummary {
  region: UsRegionId;
  label: string;
  coverageRange: string;
  peakWindow: string;
  notes: string;
}

export interface UsSolarEclipse {
  id: string;
  shortLabel: string;
  title: string;
  dateLabel: string;
  kind: 'Total Solar Eclipse' | 'Partial Solar Eclipse';
  saros: string;
  maxDuration: string;
  overview: string;
  // Polyline [lon, lat] of central eclipse path (for Lower 48 or Alaska)
  pathTarget: 'lower48' | 'alaska';
  centralPath: Array<[number, number]>;
  umbraWidthPx: number;
  cities: UsEclipseCityPoint[];
  regions: UsRegionalSummary[];
}

// Accurate simplified Continental US coastline [lon, lat]
export const US_LOWER48_OUTLINE: Array<[number, number]> = [
  [-124.7, 48.4], [-122.8, 49.0], [-117.0, 49.0], [-110.0, 49.0], [-104.0, 49.0],
  [-97.2, 49.0], [-95.1, 49.3], [-95.1, 48.9], [-90.8, 48.1], [-88.3, 47.4],
  [-84.5, 46.5], [-82.5, 45.9], [-82.4, 43.0], [-83.1, 42.1], [-80.5, 42.3],
  [-78.9, 43.2], [-76.3, 44.1], [-74.7, 45.0], [-71.5, 45.0], [-69.2, 47.4],
  [-67.8, 47.2], [-67.0, 45.0], [-68.0, 44.3], [-70.2, 43.6], [-70.7, 42.1],
  [-70.0, 41.7], [-71.8, 41.3], [-73.9, 40.6], [-74.8, 39.0], [-75.5, 37.9],
  [-76.0, 36.8], [-75.5, 35.2], [-77.9, 33.9], [-80.8, 32.1], [-81.4, 30.7],
  [-80.2, 27.0], [-80.2, 25.3], [-81.1, 25.2], [-82.6, 27.6], [-84.0, 29.9],
  [-86.6, 30.4], [-89.0, 30.2], [-89.2, 29.0], [-90.8, 29.1], [-93.8, 29.7],
  [-95.2, 28.9], [-97.2, 27.8], [-97.1, 26.0], [-99.1, 26.4], [-101.4, 29.8],
  [-103.3, 29.0], [-104.8, 30.8], [-106.5, 31.8], [-111.0, 31.3], [-114.7, 32.7],
  [-117.1, 32.5], [-118.5, 34.0], [-120.6, 34.6], [-122.5, 37.8], [-124.2, 40.4],
  [-124.5, 42.8], [-124.0, 46.2],
];

// Simplified Alaska outline [lon, lat]
export const US_ALASKA_OUTLINE: Array<[number, number]> = [
  [-168.0, 65.6], [-164.0, 68.5], [-156.5, 71.3], [-146.0, 70.2], [-141.0, 69.6],
  [-141.0, 60.2], [-134.0, 58.2], [-130.5, 54.8], [-136.0, 57.5], [-146.0, 60.5],
  [-151.5, 59.2], [-156.0, 57.0], [-162.5, 55.2], [-165.0, 54.5], [-161.0, 58.6],
  [-166.0, 60.2], [-165.0, 63.0], [-161.5, 64.5], [-166.2, 65.2],
];

export const US_SOLAR_ECLIPSE_DATA: UsSolarEclipse[] = [
  {
    id: 'us-2029-partial',
    shortLabel: 'Jan 14, 2029',
    title: 'North American Partial Solar Eclipse',
    dateLabel: 'January 14, 2029',
    kind: 'Partial Solar Eclipse',
    saros: 'Saros 151',
    maxDuration: 'Partial Only (Up to 47%)',
    overview:
      'A broad midday partial solar eclipse sweeping across almost all of the contiguous United States, peaking highest across the Plains, Midwest, and Mississippi Valley.',
    pathTarget: 'lower48',
    centralPath: [
      [-118.0, 46.5], [-108.0, 44.5], [-98.0, 41.5], [-90.0, 38.0], [-82.0, 34.5], [-74.5, 31.5],
    ],
    umbraWidthPx: 26,
    cities: [
      { id: 'seattle', name: 'Seattle', state: 'WA', region: 'west', lon: -122.33, lat: 47.61, obscurationPct: 38, duration: '1h 52m partial', maxTimeLocal: '09:18 AM PST', status: 'Partial' },
      { id: 'la', name: 'Los Angeles', state: 'CA', region: 'west', lon: -118.24, lat: 34.05, obscurationPct: 27, duration: '1h 36m partial', maxTimeLocal: '09:20 AM PST', status: 'Partial' },
      { id: 'denver', name: 'Denver', state: 'CO', region: 'mountain', lon: -104.99, lat: 39.74, obscurationPct: 43, duration: '2h 08m partial', maxTimeLocal: '10:42 AM MST', status: 'Partial' },
      { id: 'slc', name: 'Salt Lake City', state: 'UT', region: 'mountain', lon: -111.89, lat: 40.76, obscurationPct: 41, duration: '2h 04m partial', maxTimeLocal: '10:30 AM MST', status: 'Partial' },
      { id: 'chicago', name: 'Chicago', state: 'IL', region: 'central', lon: -87.63, lat: 41.88, obscurationPct: 46, duration: '2h 16m partial', maxTimeLocal: '12:08 PM CST', status: 'Deep Partial' },
      { id: 'dallas', name: 'Dallas', state: 'TX', region: 'south', lon: -96.80, lat: 32.78, obscurationPct: 44, duration: '2h 14m partial', maxTimeLocal: '11:54 AM CST', status: 'Deep Partial' },
      { id: 'atlanta', name: 'Atlanta', state: 'GA', region: 'south', lon: -84.39, lat: 33.75, obscurationPct: 42, duration: '2h 10m partial', maxTimeLocal: '01:15 PM EST', status: 'Partial' },
      { id: 'miami', name: 'Miami', state: 'FL', region: 'south', lon: -80.19, lat: 25.76, obscurationPct: 31, duration: '1h 48m partial', maxTimeLocal: '01:28 PM EST', status: 'Partial' },
      { id: 'nyc', name: 'New York', state: 'NY', region: 'northeast', lon: -74.01, lat: 40.71, obscurationPct: 39, duration: '2h 02m partial', maxTimeLocal: '01:26 PM EST', status: 'Partial' },
      { id: 'anchorage', name: 'Anchorage', state: 'AK', region: 'alaska', lon: -149.90, lat: 61.22, isAlaska: true, obscurationPct: 18, duration: '1h 05m partial', maxTimeLocal: '08:22 AM AKST', status: 'Partial' },
    ],
    regions: [
      { region: 'central', label: 'Midwest & Plains', coverageRange: '43% – 48%', peakWindow: '11:55 AM – 12:20 PM CST', notes: 'Highest solar obscuration in the Lower 48 around midday.' },
      { region: 'south', label: 'South & Gulf', coverageRange: '31% – 45%', peakWindow: '11:50 AM CST – 1:30 PM EST', notes: 'Strong afternoon partial phase across Texas, Georgia, and Florida.' },
      { region: 'mountain', label: 'Mountain West', coverageRange: '39% – 44%', peakWindow: '10:25 AM – 10:50 AM MST', notes: 'High winter sun angles across Colorado, Utah, and Montana.' },
      { region: 'northeast', label: 'Northeast & Mid-Atlantic', coverageRange: '34% – 41%', peakWindow: '1:18 PM – 1:35 PM EST', notes: 'Visible cleanly during early afternoon lunch hours.' },
      { region: 'west', label: 'Pacific Coast', coverageRange: '24% – 38%', peakWindow: '9:10 AM – 9:30 AM PST', notes: 'Morning partial eclipse; higher percentage in Oregon and Washington.' },
      { region: 'alaska', label: 'Alaska', coverageRange: '10% – 22%', peakWindow: '8:15 AM – 8:40 AM AKST', notes: 'Low-horizon morning partial eclipse across southern Alaska.' },
    ],
  },
  {
    id: 'us-2033-alaska',
    shortLabel: 'Mar 30, 2033',
    title: 'Alaska Total Solar Eclipse',
    dateLabel: 'March 30, 2033',
    kind: 'Total Solar Eclipse',
    saros: 'Saros 120',
    maxDuration: '2m 37s Totality',
    overview:
      'The first total solar eclipse to touch US soil after 2024 sweeps directly across western and northern Alaska, while delivering a morning partial eclipse to the Pacific Northwest.',
    pathTarget: 'alaska',
    centralPath: [
      [-167.5, 63.8], [-164.0, 65.8], [-159.0, 68.4], [-154.0, 70.8],
    ],
    umbraWidthPx: 20,
    cities: [
      { id: 'anchorage', name: 'Anchorage', state: 'AK', region: 'alaska', lon: -149.90, lat: 61.22, isAlaska: true, obscurationPct: 86, duration: '2h 12m partial', maxTimeLocal: '10:04 AM AKDT', status: 'Deep Partial' },
      { id: 'nome', name: 'Nome', state: 'AK', region: 'alaska', lon: -165.41, lat: 64.50, isAlaska: true, obscurationPct: 100, duration: '2m 18s totality', maxTimeLocal: '09:56 AM AKDT', status: 'Totality' },
      { id: 'utqiagvik', name: 'Utqiagvik', state: 'AK', region: 'alaska', lon: -156.79, lat: 71.29, isAlaska: true, obscurationPct: 100, duration: '2m 32s totality', maxTimeLocal: '10:11 AM AKDT', status: 'Totality' },
      { id: 'seattle', name: 'Seattle', state: 'WA', region: 'west', lon: -122.33, lat: 47.61, obscurationPct: 48, duration: '1h 54m partial', maxTimeLocal: '11:16 AM PDT', status: 'Partial' },
      { id: 'sf', name: 'San Francisco', state: 'CA', region: 'west', lon: -122.42, lat: 37.77, obscurationPct: 26, duration: '1h 28m partial', maxTimeLocal: '11:02 AM PDT', status: 'Partial' },
      { id: 'denver', name: 'Denver', state: 'CO', region: 'mountain', lon: -104.99, lat: 39.74, obscurationPct: 14, duration: '1h 02m partial', maxTimeLocal: '12:24 PM MDT', status: 'Partial' },
      { id: 'chicago', name: 'Chicago', state: 'IL', region: 'central', lon: -87.63, lat: 41.88, obscurationPct: 6, duration: '0h 38m partial', maxTimeLocal: '01:36 PM CDT', status: 'Partial' },
      { id: 'nyc', name: 'New York', state: 'NY', region: 'northeast', lon: -74.01, lat: 40.71, obscurationPct: 0, duration: 'Outside path', maxTimeLocal: 'Not visible', status: 'Partial' },
    ],
    regions: [
      { region: 'alaska', label: 'Alaska (Totality Path)', coverageRange: '85% – 100%', peakWindow: '9:50 AM – 10:18 AM AKDT', notes: 'Full totality across Nome, Kotzebue, and Utqiagvik; 86% deep partial in Anchorage.' },
      { region: 'west', label: 'Pacific Northwest & CA', coverageRange: '20% – 50%', peakWindow: '11:00 AM – 11:25 AM PDT', notes: 'Best Lower 48 partial views are in Washington, Oregon, and Northern California.' },
      { region: 'mountain', label: 'Mountain West', coverageRange: '10% – 30%', peakWindow: '12:15 PM – 12:35 PM MDT', notes: 'Light midday partial eclipse in Montana, Idaho, and Colorado.' },
      { region: 'central', label: 'Upper Midwest', coverageRange: '4% – 14%', peakWindow: '1:25 PM – 1:45 PM CDT', notes: 'Subtle solar grazing in Minnesota, Wisconsin, and northern Illinois.' },
      { region: 'south', label: 'South & Gulf', coverageRange: '0% – 4%', peakWindow: 'N/A', notes: 'Mostly outside the penumbral shadow.' },
      { region: 'northeast', label: 'Northeast', coverageRange: '0%', peakWindow: 'N/A', notes: 'Outside visibility corridor; watch Alaska observatory livestreams.' },
    ],
  },
  {
    id: 'us-2045-coast',
    shortLabel: 'Aug 12, 2045',
    title: 'Great Coast-to-Coast Total Solar Eclipse',
    dateLabel: 'August 12, 2045',
    kind: 'Total Solar Eclipse',
    saros: 'Saros 145',
    maxDuration: '6m 06s Totality',
    overview:
      'America’s marquee eclipse of the century cuts diagonally from Northern California through Nevada, Utah, Colorado, Oklahoma, Mississippi, and Florida—delivering up to 6 minutes of totality.',
    pathTarget: 'lower48',
    centralPath: [
      [-124.2, 41.2], [-118.0, 40.5], [-111.9, 40.7], [-104.8, 38.8],
      [-97.5, 35.5], [-91.0, 32.5], [-85.5, 29.5], [-81.3, 28.1], [-79.9, 26.8],
    ],
    umbraWidthPx: 22,
    cities: [
      { id: 'sf', name: 'San Francisco', state: 'CA', region: 'west', lon: -122.42, lat: 37.77, obscurationPct: 92, duration: '2h 34m partial', maxTimeLocal: '10:02 AM PDT', status: 'Deep Partial' },
      { id: 'la', name: 'Los Angeles', state: 'CA', region: 'west', lon: -118.24, lat: 34.05, obscurationPct: 79, duration: '2h 28m partial', maxTimeLocal: '10:11 AM PDT', status: 'Deep Partial' },
      { id: 'slc', name: 'Salt Lake City', state: 'UT', region: 'mountain', lon: -111.89, lat: 40.76, obscurationPct: 100, duration: '4m 22s totality', maxTimeLocal: '11:24 AM MDT', status: 'Totality' },
      { id: 'denver', name: 'Denver', state: 'CO', region: 'mountain', lon: -104.99, lat: 39.74, obscurationPct: 98, duration: '2h 40m partial', maxTimeLocal: '11:36 AM MDT', status: 'Deep Partial' },
      { id: 'dallas', name: 'Dallas', state: 'TX', region: 'south', lon: -96.80, lat: 32.78, obscurationPct: 93, duration: '2h 45m partial', maxTimeLocal: '12:52 PM CDT', status: 'Deep Partial' },
      { id: 'chicago', name: 'Chicago', state: 'IL', region: 'central', lon: -87.63, lat: 41.88, obscurationPct: 71, duration: '2h 26m partial', maxTimeLocal: '01:02 PM CDT', status: 'Deep Partial' },
      { id: 'atlanta', name: 'Atlanta', state: 'GA', region: 'south', lon: -84.39, lat: 33.75, obscurationPct: 91, duration: '2h 42m partial', maxTimeLocal: '02:14 PM EDT', status: 'Deep Partial' },
      { id: 'miami', name: 'Miami', state: 'FL', region: 'south', lon: -80.19, lat: 25.76, obscurationPct: 100, duration: '5m 46s totality', maxTimeLocal: '02:32 PM EDT', status: 'Totality' },
      { id: 'nyc', name: 'New York', state: 'NY', region: 'northeast', lon: -74.01, lat: 40.71, obscurationPct: 58, duration: '2h 12m partial', maxTimeLocal: '02:22 PM EDT', status: 'Partial' },
      { id: 'anchorage', name: 'Anchorage', state: 'AK', region: 'alaska', lon: -149.90, lat: 61.22, isAlaska: true, obscurationPct: 24, duration: '1h 22m partial', maxTimeLocal: '08:42 AM AKDT', status: 'Partial' },
    ],
    regions: [
      { region: 'mountain', label: 'Mountain West (Totality)', coverageRange: '90% – 100%', peakWindow: '11:20 AM – 11:45 AM MDT', notes: 'Totality sweeps directly across Salt Lake City, Colorado Springs, and southern Colorado.' },
      { region: 'south', label: 'South & Florida (6m Totality)', coverageRange: '88% – 100%', peakWindow: '12:50 PM CDT – 2:35 PM EDT', notes: 'Orlando, Tampa, Palm Beach, and Miami sit inside the historic ~6-minute totality corridor.' },
      { region: 'west', label: 'California & Pacific', coverageRange: '70% – 100%', peakWindow: '9:55 AM – 10:15 AM PDT', notes: 'Totality enters at Crescent City / Redding, CA; 92% partial in San Francisco.' },
      { region: 'central', label: 'Midwest & Plains', coverageRange: '65% – 100%', peakWindow: '12:45 PM – 1:15 PM CDT', notes: 'Oklahoma City and Little Rock experience totality; Chicago reaches 71% partial.' },
      { region: 'northeast', label: 'Northeast & Mid-Atlantic', coverageRange: '48% – 66%', peakWindow: '2:15 PM – 2:30 PM EDT', notes: 'Strong afternoon partial eclipse across New York, Boston, and Washington, D.C.' },
      { region: 'alaska', label: 'Alaska', coverageRange: '18% – 30%', peakWindow: '8:35 AM – 8:55 AM AKDT', notes: 'Early-morning partial eclipse across southern and coastal Alaska.' },
    ],
  },
  {
    id: 'us-2052-gulf',
    shortLabel: 'Mar 30, 2052',
    title: 'Texas-to-Atlantic Total Solar Eclipse',
    dateLabel: 'March 30, 2052',
    kind: 'Total Solar Eclipse',
    saros: 'Saros 130',
    maxDuration: '4m 08s Totality',
    overview:
      'A dramatic spring total solar eclipse crossing the Rio Grande into Texas, sweeping across the Gulf states and Georgia before exiting off the South Carolina coast.',
    pathTarget: 'lower48',
    centralPath: [
      [-100.5, 27.5], [-97.7, 30.2], [-93.5, 31.2], [-88.8, 32.1], [-84.2, 32.8], [-80.1, 32.8],
    ],
    umbraWidthPx: 19,
    cities: [
      { id: 'dallas', name: 'Dallas', state: 'TX', region: 'south', lon: -96.80, lat: 32.78, obscurationPct: 95, duration: '2h 38m partial', maxTimeLocal: '12:18 PM CDT', status: 'Deep Partial' },
      { id: 'atlanta', name: 'Atlanta', state: 'GA', region: 'south', lon: -84.39, lat: 33.75, obscurationPct: 98, duration: '2h 44m partial', maxTimeLocal: '01:36 PM EDT', status: 'Deep Partial' },
      { id: 'miami', name: 'Miami', state: 'FL', region: 'south', lon: -80.19, lat: 25.76, obscurationPct: 72, duration: '2h 26m partial', maxTimeLocal: '01:44 PM EDT', status: 'Deep Partial' },
      { id: 'chicago', name: 'Chicago', state: 'IL', region: 'central', lon: -87.63, lat: 41.88, obscurationPct: 68, duration: '2h 22m partial', maxTimeLocal: '12:34 PM CDT', status: 'Deep Partial' },
      { id: 'nyc', name: 'New York', state: 'NY', region: 'northeast', lon: -74.01, lat: 40.71, obscurationPct: 74, duration: '2h 28m partial', maxTimeLocal: '01:52 PM EDT', status: 'Deep Partial' },
      { id: 'denver', name: 'Denver', state: 'CO', region: 'mountain', lon: -104.99, lat: 39.74, obscurationPct: 54, duration: '2h 06m partial', maxTimeLocal: '11:12 AM MDT', status: 'Partial' },
      { id: 'la', name: 'Los Angeles', state: 'CA', region: 'west', lon: -118.24, lat: 34.05, obscurationPct: 44, duration: '1h 54m partial', maxTimeLocal: '09:58 AM PDT', status: 'Partial' },
      { id: 'seattle', name: 'Seattle', state: 'WA', region: 'west', lon: -122.33, lat: 47.61, obscurationPct: 26, duration: '1h 30m partial', maxTimeLocal: '10:04 AM PDT', status: 'Partial' },
    ],
    regions: [
      { region: 'south', label: 'Texas, Gulf & Southeast (Totality)', coverageRange: '72% – 100%', peakWindow: '12:10 PM CDT – 1:45 PM EDT', notes: 'Austin, San Antonio, Savannah, and Charleston lie inside or directly along totality.' },
      { region: 'northeast', label: 'Northeast & Mid-Atlantic', coverageRange: '62% – 82%', peakWindow: '1:45 PM – 2:00 PM EDT', notes: 'Deep partial eclipse across Philadelphia, New York, and D.C.' },
      { region: 'central', label: 'Midwest & Plains', coverageRange: '58% – 85%', peakWindow: '12:25 PM – 12:45 PM CDT', notes: 'Wide afternoon partial coverage across Missouri, Illinois, and Ohio.' },
      { region: 'mountain', label: 'Mountain West', coverageRange: '45% – 68%', peakWindow: '11:05 AM – 11:25 AM MDT', notes: 'New Mexico and southern Colorado see the highest regional coverage.' },
      { region: 'west', label: 'Pacific Coast', coverageRange: '25% – 48%', peakWindow: '9:55 AM – 10:15 AM PDT', notes: 'Morning partial eclipse across California and the Pacific Northwest.' },
      { region: 'alaska', label: 'Alaska', coverageRange: '0%', peakWindow: 'N/A', notes: 'Outside visibility corridor.' },
    ],
  },
];
