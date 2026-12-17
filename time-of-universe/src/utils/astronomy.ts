export interface MoonPhaseInfo {
  ageDays: number;
  illuminationPct: number;
  phaseName: string;
  daysToFull: number;
  daysToNew: number;
  cycleProgress: number;
}

export interface SunTimesInfo {
  sunrise: string;
  sunset: string;
  dayLength: string;
}

const SYNODIC_MONTH = 29.53058867;
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

export function getJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

export function getMoonPhaseInfo(date: Date): MoonPhaseInfo {
  const diffDays = (date.getTime() - KNOWN_NEW_MOON_MS) / 86400000;
  const cycles = diffDays / SYNODIC_MONTH;
  const phase = cycles - Math.floor(cycles);
  const ageDays = phase * SYNODIC_MONTH;
  const illuminationPct = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);

  let phaseName = 'New Moon';
  if (ageDays < 1.84566) phaseName = 'New Moon';
  else if (ageDays < 5.53699) phaseName = 'Waxing Crescent';
  else if (ageDays < 9.22831) phaseName = 'First Quarter';
  else if (ageDays < 12.91963) phaseName = 'Waxing Gibbous';
  else if (ageDays < 16.61096) phaseName = 'Full Moon';
  else if (ageDays < 20.30228) phaseName = 'Waning Gibbous';
  else if (ageDays < 23.99361) phaseName = 'Last Quarter';
  else if (ageDays < 27.68493) phaseName = 'Waning Crescent';

  const halfCycle = SYNODIC_MONTH / 2;
  const daysToFull =
    ageDays <= halfCycle ? halfCycle - ageDays : SYNODIC_MONTH - ageDays + halfCycle;
  const daysToNew = SYNODIC_MONTH - ageDays;

  return {
    ageDays,
    illuminationPct,
    phaseName,
    daysToFull,
    daysToNew,
    cycleProgress: phase,
  };
}

export function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(date.toLocaleString('en-US', { timeZone }));
  return Math.round((tzDate.getTime() - utcDate.getTime()) / 60000);
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hrs = String(Math.floor(abs / 60)).padStart(2, '0');
  const mins = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hrs}:${mins}`;
}

export function formatRelativeDiff(targetOffsetMin: number, homeOffsetMin: number): string {
  const diff = targetOffsetMin - homeOffsetMin;
  if (diff === 0) return 'Same as Home';
  const sign = diff > 0 ? '+' : '-';
  const abs = Math.abs(diff);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  if (mins === 0) return `${sign}${hrs}h`;
  return `${sign}${hrs}h ${mins}m`;
}

export function formatCityClock(
  date: Date,
  timeZone: string,
  use24Hour: boolean
): { time: string; seconds: string; period: string; dateLabel: string; hour24: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: !use24Hour,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);

  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = parts.find((p) => p.type === 'second')?.value ?? '00';
  const period = parts.find((p) => p.type === 'dayPeriod')?.value ?? '';

  const hour24Str = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    hour: '2-digit',
  }).format(date);

  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);

  return {
    time: `${hour}:${minute}`,
    seconds: second,
    period,
    dateLabel,
    hour24: Number(hour24Str) % 24,
  };
}

export function getApproxSunTimes(
  date: Date,
  lat: number,
  lon: number,
  timeZone: string
): SunTimesInfo {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  const rad = Math.PI / 180;

  // Solar declination approximation
  const decl = 23.44 * Math.sin(rad * ((360 / 365) * (dayOfYear - 81)));
  const latRad = lat * rad;
  const declRad = decl * rad;

  const cosHourAngle =
    (Math.cos(90.833 * rad) - Math.sin(latRad) * Math.sin(declRad)) /
    (Math.cos(latRad) * Math.cos(declRad));

  if (cosHourAngle <= -1 || cosHourAngle >= 1) {
    return { sunrise: '06:00', sunset: '18:00', dayLength: '12h 00m' };
  }

  const hourAngleDeg = Math.acos(cosHourAngle) / rad;
  const dayMinutes = Math.round((hourAngleDeg * 2 * 4));
  const eqOfTime =
    9.87 * Math.sin(2 * rad * ((360 / 365) * (dayOfYear - 81))) -
    7.53 * Math.cos(rad * ((360 / 365) * (dayOfYear - 81))) -
    1.5 * Math.sin(rad * ((360 / 365) * (dayOfYear - 81)));

  const offsetMinutes = getTimeZoneOffsetMinutes(date, timeZone);
  const solarNoonMin = 720 - 4 * lon - eqOfTime + offsetMinutes;
  const sunriseMin = ((Math.round(solarNoonMin - hourAngleDeg * 4) % 1440) + 1440) % 1440;
  const sunsetMin = ((Math.round(solarNoonMin + hourAngleDeg * 4) % 1440) + 1440) % 1440;

  const formatMin = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  return {
    sunrise: formatMin(sunriseMin),
    sunset: formatMin(sunsetMin),
    dayLength: `${Math.floor(dayMinutes / 60)}h ${String(dayMinutes % 60).padStart(2, '0')}m`,
  };
}

export function convertLocalInputBetweenZones(
  dateValue: string,
  timeValue: string,
  fromTz: string,
  toTz: string
): { targetTime: string; targetDate: string; dayShiftLabel: string } {
  const [year, month, day] = dateValue.split('-').map(Number);
  const [hour, minute] = timeValue.split(':').map(Number);
  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) {
    return { targetTime: '--:--', targetDate: 'Invalid Date', dayShiftLabel: '' };
  }

  // Approximate UTC then correct by timezone offset
  const naiveUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const fromOffset = getTimeZoneOffsetMinutes(naiveUtc, fromTz);
  const exactUtc = new Date(naiveUtc.getTime() - fromOffset * 60000);

  const targetTime = new Intl.DateTimeFormat('en-US', {
    timeZone: toTz,
    hour12: true,
    hour: '2-digit',
    minute: '2-digit',
  }).format(exactUtc);

  const targetDate = new Intl.DateTimeFormat('en-US', {
    timeZone: toTz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(exactUtc);

  const fromDayStr = new Intl.DateTimeFormat('en-CA', { timeZone: fromTz }).format(exactUtc);
  const toDayStr = new Intl.DateTimeFormat('en-CA', { timeZone: toTz }).format(exactUtc);

  let dayShiftLabel = 'Same day';
  if (toDayStr > fromDayStr) dayShiftLabel = 'Next day (+1d)';
  else if (toDayStr < fromDayStr) dayShiftLabel = 'Previous day (-1d)';

  return { targetTime, targetDate, dayShiftLabel };
}

export function getSubsolarPoint(date: Date): { lat: number; lon: number } {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const dayOfYear = (date.getTime() - startOfYear.getTime()) / 86400000;
  const rad = Math.PI / 180;

  const decl = 23.44 * Math.sin(rad * ((360 / 365) * (dayOfYear - 81)));
  const eqOfTime =
    9.87 * Math.sin(2 * rad * ((360 / 365) * (dayOfYear - 81))) -
    7.53 * Math.cos(rad * ((360 / 365) * (dayOfYear - 81))) -
    1.5 * Math.sin(rad * ((360 / 365) * (dayOfYear - 81)));

  const utcMinutes =
    date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  let lon = (720 - utcMinutes - eqOfTime) / 4;
  while (lon > 180) lon -= 360;
  while (lon < -180) lon += 360;

  return { lat: decl, lon };
}

export function projectLatLon(
  lat: number,
  lon: number,
  width: number,
  height: number
): { x: number; y: number } {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x, y };
}

export function getNightTerminatorPath(date: Date, width: number, height: number): string {
  const { lat: subLat, lon: subLon } = getSubsolarPoint(date);
  const rad = Math.PI / 180;
  const declRad = subLat * rad;
  const tanDecl = Math.tan(declRad);

  const points: Array<{ x: number; y: number }> = [];
  for (let lon = -180; lon <= 180; lon += 4) {
    const hourAngleRad = (lon - subLon) * rad;
    let termLat = 0;
    if (Math.abs(tanDecl) < 1e-4) {
      termLat = Math.cos(hourAngleRad) >= 0 ? -89.9 : 89.9;
    } else {
      termLat = Math.atan(-Math.cos(hourAngleRad) / tanDecl) / rad;
    }
    points.push(projectLatLon(termLat, lon, width, height));
  }

  // Close polygon toward the winter/night pole
  const nightPoleY = subLat >= 0 ? height : 0;
  const linePart = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return `${linePart} L ${width} ${nightPoleY} L 0 ${nightPoleY} Z`;
}

export interface UsDstSchedule {
  isDstActive: boolean;
  currentOffsetLabel: string;
  nextSpringForward: Date;
  nextFallBack: Date;
  nextTransitionKind: 'spring' | 'fall';
}

function getSecondSundayOfMarchUtc(year: number, stdOffsetHours: number): Date {
  const march1 = new Date(Date.UTC(year, 2, 1));
  const firstSunday = 1 + ((7 - march1.getUTCDay()) % 7);
  const secondSunday = firstSunday + 7;
  return new Date(Date.UTC(year, 2, secondSunday, 2 - stdOffsetHours, 0, 0));
}

function getFirstSundayOfNovemberUtc(year: number, stdOffsetHours: number): Date {
  const nov1 = new Date(Date.UTC(year, 10, 1));
  const firstSunday = 1 + ((7 - nov1.getUTCDay()) % 7);
  return new Date(Date.UTC(year, 10, firstSunday, 2 - (stdOffsetHours + 1), 0, 0));
}

export function getUsDstSchedule(
  now: Date,
  timeZone: string,
  stdOffsetHours: number
): UsDstSchedule {
  const year = now.getUTCFullYear();
  let spring = getSecondSundayOfMarchUtc(year, stdOffsetHours);
  if (spring.getTime() <= now.getTime()) {
    spring = getSecondSundayOfMarchUtc(year + 1, stdOffsetHours);
  }

  let fall = getFirstSundayOfNovemberUtc(year, stdOffsetHours);
  if (fall.getTime() <= now.getTime()) {
    fall = getFirstSundayOfNovemberUtc(year + 1, stdOffsetHours);
  }

  const currentOffsetMin = getTimeZoneOffsetMinutes(now, timeZone);
  const isDstActive = currentOffsetMin > stdOffsetHours * 60;

  return {
    isDstActive,
    currentOffsetLabel: formatUtcOffset(currentOffsetMin),
    nextSpringForward: spring,
    nextFallBack: fall,
    nextTransitionKind: spring.getTime() < fall.getTime() ? 'spring' : 'fall',
  };
}

export function splitCountdown(target: Date, now: Date): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return { days, hours, minutes, seconds };
}
