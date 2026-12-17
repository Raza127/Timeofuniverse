export interface UsFederalHoliday {
  id: string;
  name: string;
  ruleLabel: string;
  group: 'winter-spring' | 'summer-fall';
  isThreeDayWeekend: boolean;
  date: Date;
  observedDate: Date;
  wasObservedShifted: boolean;
  marketStatus: string;
}

function getObservedUtc(year: number, monthIndex: number, day: number): {
  actual: Date;
  observed: Date;
  shifted: boolean;
} {
  // Anchor at 05:00 UTC (midnight EST) so Eastern/US dates align cleanly
  const actual = new Date(Date.UTC(year, monthIndex, day, 5, 0, 0));
  const dow = actual.getUTCDay();
  if (dow === 6) {
    // Saturday -> observed Friday
    return {
      actual,
      observed: new Date(Date.UTC(year, monthIndex, day - 1, 5, 0, 0)),
      shifted: true,
    };
  }
  if (dow === 0) {
    // Sunday -> observed Monday
    return {
      actual,
      observed: new Date(Date.UTC(year, monthIndex, day + 1, 5, 0, 0)),
      shifted: true,
    };
  }
  return { actual, observed: actual, shifted: false };
}

function getNthWeekdayOfMonthUtc(
  year: number,
  monthIndex: number,
  targetWeekday: number,
  nth: number
): Date {
  const first = new Date(Date.UTC(year, monthIndex, 1, 5, 0, 0));
  const firstDow = first.getUTCDay();
  const offset = (targetWeekday - firstDow + 7) % 7;
  const day = 1 + offset + (nth - 1) * 7;
  return new Date(Date.UTC(year, monthIndex, day, 5, 0, 0));
}

function getLastWeekdayOfMonthUtc(
  year: number,
  monthIndex: number,
  targetWeekday: number
): Date {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0, 5, 0, 0));
  const lastDow = last.getUTCDay();
  const diff = (lastDow - targetWeekday + 7) % 7;
  const day = last.getUTCDate() - diff;
  return new Date(Date.UTC(year, monthIndex, day, 5, 0, 0));
}

function buildYearHolidays(year: number): UsFederalHoliday[] {
  const newYears = getObservedUtc(year, 0, 1);
  const mlk = getNthWeekdayOfMonthUtc(year, 0, 1, 3);
  const presidents = getNthWeekdayOfMonthUtc(year, 1, 1, 3);
  const memorial = getLastWeekdayOfMonthUtc(year, 4, 1);
  const juneteenth = getObservedUtc(year, 5, 19);
  const independence = getObservedUtc(year, 6, 4);
  const labor = getNthWeekdayOfMonthUtc(year, 8, 1, 1);
  const columbus = getNthWeekdayOfMonthUtc(year, 9, 1, 2);
  const veterans = getObservedUtc(year, 10, 11);
  const thanksgiving = getNthWeekdayOfMonthUtc(year, 10, 4, 4);
  const christmas = getObservedUtc(year, 11, 25);

  return [
    {
      id: `new-years-${year}`,
      name: "New Year's Day",
      ruleLabel: 'January 1 · Federal & Market Holiday',
      group: 'winter-spring',
      isThreeDayWeekend: newYears.observed.getUTCDay() === 1 || newYears.observed.getUTCDay() === 5,
      date: newYears.actual,
      observedDate: newYears.observed,
      wasObservedShifted: newYears.shifted,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `mlk-${year}`,
      name: 'Martin Luther King Jr. Day',
      ruleLabel: '3rd Monday in January · 3-Day Weekend',
      group: 'winter-spring',
      isThreeDayWeekend: true,
      date: mlk,
      observedDate: mlk,
      wasObservedShifted: false,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `presidents-${year}`,
      name: "Presidents' Day",
      ruleLabel: '3rd Monday in February · 3-Day Weekend',
      group: 'winter-spring',
      isThreeDayWeekend: true,
      date: presidents,
      observedDate: presidents,
      wasObservedShifted: false,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `memorial-${year}`,
      name: 'Memorial Day',
      ruleLabel: 'Last Monday in May · 3-Day Weekend',
      group: 'summer-fall',
      isThreeDayWeekend: true,
      date: memorial,
      observedDate: memorial,
      wasObservedShifted: false,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `juneteenth-${year}`,
      name: 'Juneteenth National Independence Day',
      ruleLabel: 'June 19 · Federal & Market Holiday',
      group: 'summer-fall',
      isThreeDayWeekend: juneteenth.observed.getUTCDay() === 1 || juneteenth.observed.getUTCDay() === 5,
      date: juneteenth.actual,
      observedDate: juneteenth.observed,
      wasObservedShifted: juneteenth.shifted,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `independence-${year}`,
      name: 'Independence Day (July 4th)',
      ruleLabel: 'July 4 · Federal & Market Holiday',
      group: 'summer-fall',
      isThreeDayWeekend: independence.observed.getUTCDay() === 1 || independence.observed.getUTCDay() === 5,
      date: independence.actual,
      observedDate: independence.observed,
      wasObservedShifted: independence.shifted,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `labor-${year}`,
      name: 'Labor Day',
      ruleLabel: '1st Monday in September · 3-Day Weekend',
      group: 'summer-fall',
      isThreeDayWeekend: true,
      date: labor,
      observedDate: labor,
      wasObservedShifted: false,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `columbus-${year}`,
      name: 'Columbus Day',
      ruleLabel: '2nd Monday in October · Federal Holiday',
      group: 'summer-fall',
      isThreeDayWeekend: true,
      date: columbus,
      observedDate: columbus,
      wasObservedShifted: false,
      marketStatus: 'Federal Offices & USPS Closed (NYSE Open)',
    },
    {
      id: `veterans-${year}`,
      name: 'Veterans Day',
      ruleLabel: 'November 11 · Federal Holiday',
      group: 'summer-fall',
      isThreeDayWeekend: veterans.observed.getUTCDay() === 1 || veterans.observed.getUTCDay() === 5,
      date: veterans.actual,
      observedDate: veterans.observed,
      wasObservedShifted: veterans.shifted,
      marketStatus: 'Federal Offices & USPS Closed (NYSE Open)',
    },
    {
      id: `thanksgiving-${year}`,
      name: 'Thanksgiving Day',
      ruleLabel: '4th Thursday in November · Federal Holiday',
      group: 'summer-fall',
      isThreeDayWeekend: false,
      date: thanksgiving,
      observedDate: thanksgiving,
      wasObservedShifted: false,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
    {
      id: `christmas-${year}`,
      name: 'Christmas Day',
      ruleLabel: 'December 25 · Federal & Market Holiday',
      group: 'winter-spring',
      isThreeDayWeekend: christmas.observed.getUTCDay() === 1 || christmas.observed.getUTCDay() === 5,
      date: christmas.actual,
      observedDate: christmas.observed,
      wasObservedShifted: christmas.shifted,
      marketStatus: 'NYSE & Federal Offices Closed',
    },
  ];
}

export function getUpcomingUsHolidays(now: Date): UsFederalHoliday[] {
  const year = now.getUTCFullYear();
  const combined = [...buildYearHolidays(year), ...buildYearHolidays(year + 1)];
  const cutoff = now.getTime() - 86400000;
  return combined
    .filter((h) => h.observedDate.getTime() >= cutoff)
    .sort((a, b) => a.observedDate.getTime() - b.observedDate.getTime())
    .slice(0, 11);
}
