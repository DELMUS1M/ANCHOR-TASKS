export type MonthTheme = {
  index: number;
  name: string;
  season: string;
  tagline: string;
  icon:
    | "sparkles"
    | "heart"
    | "sprout"
    | "cloud-rain"
    | "briefcase"
    | "sun"
    | "wind"
    | "compass"
    | "book"
    | "award"
    | "flame"
    | "gift";
  /** Subtle single-tone decorative accent for light & dark mode */
  accentClass: string;
  softBgClass: string;
};

export type KenyaHoliday = {
  ymd: string;
  dateLabel: string;
  name: string;
  kind: "national" | "religious" | "observed";
  note?: string;
};

export const MONTH_THEMES: MonthTheme[] = [
  {
    index: 0,
    name: "January",
    season: "New Year · Fresh Start",
    tagline: "Set clear intentions and build gentle momentum for the year.",
    icon: "sparkles",
    accentClass: "text-[#6b1228] dark:text-[#e56b86]",
    softBgClass: "bg-[#6b1228]/8 dark:bg-[#e56b86]/12",
  },
  {
    index: 1,
    name: "February",
    season: "Connection · Warmth",
    tagline: "Make space for people who matter and small acts of care.",
    icon: "heart",
    accentClass: "text-[#8c1d40] dark:text-[#ee7294]",
    softBgClass: "bg-[#8c1d40]/9 dark:bg-[#ee7294]/12",
  },
  {
    index: 2,
    name: "March",
    season: "Renewal · Growth",
    tagline: "Long rains approach — plant new habits and clear old clutter.",
    icon: "sprout",
    accentClass: "text-[#2d5a43] dark:text-[#6fbf95]",
    softBgClass: "bg-[#2d5a43]/9 dark:bg-[#6fbf95]/12",
  },
  {
    index: 3,
    name: "April",
    season: "Easter · Long Rains",
    tagline: "A reflective season of rest, renewal, and unhurried focus.",
    icon: "cloud-rain",
    accentClass: "text-[#35526b] dark:text-[#86b4d9]",
    softBgClass: "bg-[#35526b]/9 dark:bg-[#86b4d9]/12",
  },
  {
    index: 4,
    name: "May",
    season: "Labour · Craft",
    tagline: "Celebrate honest effort and steady progress on what you build.",
    icon: "briefcase",
    accentClass: "text-[#6b4423] dark:text-[#d9a273]",
    softBgClass: "bg-[#6b4423]/9 dark:bg-[#d9a273]/12",
  },
  {
    index: 5,
    name: "June",
    season: "Madaraka · Midyear",
    tagline: "Pause at the halfway mark, honour independence, and recalibrate.",
    icon: "sun",
    accentClass: "text-[#7a5210] dark:text-[#e8ba61]",
    softBgClass: "bg-[#7a5210]/9 dark:bg-[#e8ba61]/12",
  },
  {
    index: 6,
    name: "July",
    season: "Cool Breeze · Clarity",
    tagline: "Quiet, crisp days made for deep work and steady routines.",
    icon: "wind",
    accentClass: "text-[#3c4f5f] dark:text-[#98b4cb]",
    softBgClass: "bg-[#3c4f5f]/9 dark:bg-[#98b4cb]/12",
  },
  {
    index: 7,
    name: "August",
    season: "Harvest · Exploration",
    tagline: "Step back, explore new ideas, and gather what is working well.",
    icon: "compass",
    accentClass: "text-[#5f4722] dark:text-[#d4b078]",
    softBgClass: "bg-[#5f4722]/9 dark:bg-[#d4b078]/12",
  },
  {
    index: 8,
    name: "September",
    season: "Focus · Momentum",
    tagline: "Sharpen your priorities before the final quarter arrives.",
    icon: "book",
    accentClass: "text-[#4a3f6b] dark:text-[#afa0db]",
    softBgClass: "bg-[#4a3f6b]/9 dark:bg-[#afa0db]/12",
  },
  {
    index: 9,
    name: "October",
    season: "Mashujaa · Mazingira",
    tagline: "Honour heroes, care for the land, and finish projects strong.",
    icon: "award",
    accentClass: "text-[#7a3122] dark:text-[#e08a77]",
    softBgClass: "bg-[#7a3122]/9 dark:bg-[#e08a77]/12",
  },
  {
    index: 10,
    name: "November",
    season: "Gratitude · Prep",
    tagline: "Wrap loose ends with intention and prepare for festive rest.",
    icon: "flame",
    accentClass: "text-[#7c3d19] dark:text-[#e39b6e]",
    softBgClass: "bg-[#7c3d19]/9 dark:bg-[#e39b6e]/12",
  },
  {
    index: 11,
    name: "December",
    season: "Festive Season · Jamhuri",
    tagline: "Celebrate Jamhuri Day, holidays, family, and a year well lived.",
    icon: "gift",
    accentClass: "text-[#6b1228] dark:text-[#eb6c89]",
    softBgClass: "bg-[#6b1228]/10 dark:bg-[#eb6c89]/14",
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toYmd(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function formatShortDate(y: number, m: number, d: number): string {
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

/** Anonymous Gregorian Computus for Easter Sunday */
function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Widely observed Islamic public holiday dates in Kenya (approx. lunar calendar) */
const KENYA_ISLAMIC_HOLIDAYS: Record<
  number,
  { eidAlFitr: [number, number]; eidAlAdha: [number, number] }
> = {
  2024: { eidAlFitr: [4, 10], eidAlAdha: [6, 17] },
  2025: { eidAlFitr: [3, 31], eidAlAdha: [6, 6] },
  2026: { eidAlFitr: [3, 20], eidAlAdha: [5, 27] },
  2027: { eidAlFitr: [3, 10], eidAlAdha: [5, 16] },
  2028: { eidAlFitr: [2, 27], eidAlAdha: [5, 5] },
  2029: { eidAlFitr: [2, 15], eidAlAdha: [4, 24] },
  2030: { eidAlFitr: [2, 5], eidAlAdha: [4, 13] },
};

const yearCache = new Map<number, KenyaHoliday[]>();

export function getKenyaHolidaysForYear(year: number): KenyaHoliday[] {
  const cached = yearCache.get(year);
  if (cached) return cached;

  const list: KenyaHoliday[] = [
    {
      ymd: toYmd(year, 1, 1),
      dateLabel: formatShortDate(year, 1, 1),
      name: "New Year's Day",
      kind: "national",
    },
    {
      ymd: toYmd(year, 5, 1),
      dateLabel: formatShortDate(year, 5, 1),
      name: "Labour Day",
      kind: "national",
    },
    {
      ymd: toYmd(year, 6, 1),
      dateLabel: formatShortDate(year, 6, 1),
      name: "Madaraka Day",
      kind: "national",
    },
    {
      ymd: toYmd(year, 10, 10),
      dateLabel: formatShortDate(year, 10, 10),
      name: "Mazingira Day",
      kind: "national",
    },
    {
      ymd: toYmd(year, 10, 20),
      dateLabel: formatShortDate(year, 10, 20),
      name: "Mashujaa Day",
      kind: "national",
    },
    {
      ymd: toYmd(year, 12, 12),
      dateLabel: formatShortDate(year, 12, 12),
      name: "Jamhuri Day",
      kind: "national",
    },
    {
      ymd: toYmd(year, 12, 25),
      dateLabel: formatShortDate(year, 12, 25),
      name: "Christmas Day",
      kind: "religious",
    },
    {
      ymd: toYmd(year, 12, 26),
      dateLabel: formatShortDate(year, 12, 26),
      name: "Boxing Day",
      kind: "national",
    },
  ];

  // Dynamic Easter holidays (Good Friday & Easter Monday)
  const easter = getEasterSunday(year);
  const goodFriday = new Date(easter);
  goodFriday.setDate(easter.getDate() - 2);
  const easterMonday = new Date(easter);
  easterMonday.setDate(easter.getDate() + 1);

  list.push(
    {
      ymd: toYmd(
        goodFriday.getFullYear(),
        goodFriday.getMonth() + 1,
        goodFriday.getDate()
      ),
      dateLabel: formatShortDate(
        goodFriday.getFullYear(),
        goodFriday.getMonth() + 1,
        goodFriday.getDate()
      ),
      name: "Good Friday",
      kind: "religious",
    },
    {
      ymd: toYmd(
        easterMonday.getFullYear(),
        easterMonday.getMonth() + 1,
        easterMonday.getDate()
      ),
      dateLabel: formatShortDate(
        easterMonday.getFullYear(),
        easterMonday.getMonth() + 1,
        easterMonday.getDate()
      ),
      name: "Easter Monday",
      kind: "religious",
    }
  );

  // Islamic observed holidays
  const islamic = KENYA_ISLAMIC_HOLIDAYS[year];
  if (islamic) {
    list.push(
      {
        ymd: toYmd(year, islamic.eidAlFitr[0], islamic.eidAlFitr[1]),
        dateLabel: formatShortDate(
          year,
          islamic.eidAlFitr[0],
          islamic.eidAlFitr[1]
        ),
        name: "Eid al-Fitr",
        kind: "observed",
        note: "Subject to moon sighting",
      },
      {
        ymd: toYmd(year, islamic.eidAlAdha[0], islamic.eidAlAdha[1]),
        dateLabel: formatShortDate(
          year,
          islamic.eidAlAdha[0],
          islamic.eidAlAdha[1]
        ),
        name: "Eid al-Adha",
        kind: "observed",
        note: "Subject to moon sighting",
      }
    );
  }

  list.sort((a, b) => a.ymd.localeCompare(b.ymd));
  yearCache.set(year, list);
  return list;
}

export function getHolidaysForMonth(
  year: number,
  monthIndex: number
): KenyaHoliday[] {
  const prefix = `${year}-${pad2(monthIndex + 1)}-`;
  return getKenyaHolidaysForYear(year).filter((h) => h.ymd.startsWith(prefix));
}

export function getHolidayForYmd(ymd: string): KenyaHoliday | null {
  const year = Number(ymd.slice(0, 4));
  if (!Number.isFinite(year)) return null;
  return getKenyaHolidaysForYear(year).find((h) => h.ymd === ymd) ?? null;
}
