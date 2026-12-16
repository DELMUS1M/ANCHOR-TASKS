import type { TaskPriority, TaskZone } from "@/src/types/planner";

export type ParsedTask = {
  title: string;
  is_anchor: boolean;
  priority: TaskPriority;
  zone: TaskZone;
  project_tag: string | null;
  scheduled_date: string;
  scheduled_start: string | null;
  remind_at: string | null;
  has_explicit_date: boolean;
  has_explicit_time: boolean;
};

export function toLocalYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const WEEKDAY_INDEX: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  weds: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

function moveToNextWeeksWeekday(baseDate: Date, targetWeekday: number) {
  const current = baseDate.getDay();
  // Start of next week (Monday)
  const daysUntilNextMon = ((1 - current + 7) % 7) || 7;
  // Offset from Monday (Mon=0 ... Sun=6)
  const offsetFromMon = (targetWeekday - 1 + 7) % 7;
  baseDate.setDate(baseDate.getDate() + daysUntilNextMon + offsetFromMon);
}

export function parseQuickTask(raw: string): ParsedTask {
  let text = raw.trim();
  let is_anchor = false;
  let priority: TaskPriority = "normal";
  let zone: TaskZone = "morning";
  let zoneExplicit = false;
  let project_tag: string | null = null;
  let has_explicit_date = false;
  let has_explicit_time = false;

  const date = new Date();
  date.setHours(0, 0, 0, 0);

  // 1. Anchor & Priority tokens
  if (/!(pin|anchor)\b/i.test(text)) {
    is_anchor = true;
    text = text.replace(/!(pin|anchor)\b/gi, " ");
  }
  if (/!high\b/i.test(text)) {
    priority = "high";
    text = text.replace(/!high\b/gi, " ");
  } else if (/!low\b/i.test(text)) {
    priority = "low";
    text = text.replace(/!low\b/gi, " ");
  }

  // 2. Zone tags
  const zoneMatch = text.match(/@(morning|afternoon|waiting|radar|later)\b/i);
  if (zoneMatch) {
    const z = zoneMatch[1].toLowerCase();
    zone = z === "later" ? "radar" : (z as TaskZone);
    zoneExplicit = true;
    text = text.replace(zoneMatch[0], " ");
  }

  // 3. Project tag
  const tagMatch = text.match(/#([a-zA-Z0-9_-]+)/);
  if (tagMatch) {
    project_tag = tagMatch[1];
    text = text.replace(tagMatch[0], " ");
  }

  // 4. Natural dates: ISO, month+day, day+month, in X days/weeks, tomorrow, today, weekdays (+ "next week" before OR after)
  const isoMatch = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  const inRelMatch = text.match(/\bin\s+(\d+)\s+(day|days|week|weeks)\b/i);

  if (isoMatch) {
    date.setFullYear(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
    has_explicit_date = true;
    text = text.replace(isoMatch[0], " ");
  } else if (inRelMatch) {
    const qty = Number(inRelMatch[1]);
    const mult = inRelMatch[2].toLowerCase().startsWith("week") ? 7 : 1;
    date.setDate(date.getDate() + qty * mult);
    has_explicit_date = true;
    text = text.replace(inRelMatch[0], " ");
  } else {
    const monthDayMatch = text.match(
      /\b(on\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i
    );
    const dayMonthMatch = text.match(
      /\b(on\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,?\s+(\d{4}))?\b/i
    );

    if (monthDayMatch) {
      const mIdx = MONTH_INDEX[monthDayMatch[2].toLowerCase()];
      const day = Number(monthDayMatch[3]);
      const explicitYear = monthDayMatch[4] ? Number(monthDayMatch[4]) : null;
      const year = explicitYear ?? date.getFullYear();
      date.setFullYear(year, mIdx, day);
      if (!explicitYear && date < new Date(new Date().setHours(0, 0, 0, 0))) {
        date.setFullYear(year + 1, mIdx, day);
      }
      has_explicit_date = true;
      text = text.replace(monthDayMatch[0], " ");
    } else if (dayMonthMatch) {
      const day = Number(dayMonthMatch[2]);
      const mIdx = MONTH_INDEX[dayMonthMatch[3].toLowerCase()];
      const explicitYear = dayMonthMatch[4] ? Number(dayMonthMatch[4]) : null;
      const year = explicitYear ?? date.getFullYear();
      date.setFullYear(year, mIdx, day);
      if (!explicitYear && date < new Date(new Date().setHours(0, 0, 0, 0))) {
        date.setFullYear(year + 1, mIdx, day);
      }
      has_explicit_date = true;
      text = text.replace(dayMonthMatch[0], " ");
    } else if (/\b(on\s+)?(tmr|tomorrow)\b/i.test(text)) {
      date.setDate(date.getDate() + 1);
      has_explicit_date = true;
      text = text.replace(/\b(on\s+)?(tmr|tomorrow)\b/gi, " ");
    } else if (/\btoday\b/i.test(text)) {
      has_explicit_date = true;
      text = text.replace(/\btoday\b/gi, " ");
    } else {
      // Matches weekday with optional "next week" / "this" / "next" BEFORE OR AFTER the weekday
      const weekdayMatch = text.match(
        /\b((?:(?:next|this)\s+week\s+(?:on\s+)?)|(?:on\s+|next\s+|this\s+))?(sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:s|nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?)(\s+(?:of\s+)?(?:next|this)\s+week)?\b/i
      );
      if (weekdayMatch) {
        const target = WEEKDAY_INDEX[weekdayMatch[2].toLowerCase()];
        const current = date.getDay();
        const before = (weekdayMatch[1] ?? "").toLowerCase();
        const after = (weekdayMatch[3] ?? "").toLowerCase();
        const combined = `${before} ${after}`;

        if (combined.includes("next week")) {
          moveToNextWeeksWeekday(date, target);
        } else if (before.includes("next")) {
          let diff = (target - current + 7) % 7;
          if (diff === 0) diff = 7;
          else diff += 7;
          date.setDate(date.getDate() + diff);
        } else {
          let diff = (target - current + 7) % 7;
          if (diff === 0 && !combined.includes("this")) diff = 7;
          date.setDate(date.getDate() + diff);
        }
        has_explicit_date = true;
        text = text.replace(weekdayMatch[0], " ");
      } else if (/\bnext\s+week\b/i.test(text)) {
        date.setDate(date.getDate() + 7);
        has_explicit_date = true;
        text = text.replace(/\bnext\s+week\b/gi, " ");
      }
    }
  }

  // 5. Natural time: 7:30 p.m., 7pm, 21:30 hours, 21:30 hrs, 14:30, 7 o'clock
  let scheduled_start: string | null = null;
  let remind_at: string | null = null;
  let parsedHour: number | null = null;
  let parsedMinute = 0;

  const amPmMatch = text.match(
    /\b(?:at\s+)?(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*(a\.?\s*m\.?|p\.?\s*m\.?)(?=\b|$|\s|\.|,)/i
  );
  const twentyFourMatch = text.match(
    /\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?:\s*(?:hours?|hrs?))?\b/i
  );
  const oClockMatch = text.match(
    /\b(?:at\s+)?(1[0-2]|0?[1-9]|2[0-3])\s*(?:o'?clock|hours?|hrs?)\b/i
  );

  if (amPmMatch) {
    let h = Number(amPmMatch[1]);
    const m = amPmMatch[2] ? Number(amPmMatch[2]) : 0;
    const isPm = amPmMatch[3].toLowerCase().startsWith("p");
    if (isPm && h < 12) h += 12;
    if (!isPm && h === 12) h = 0;
    parsedHour = h;
    parsedMinute = m;
    text = text.replace(amPmMatch[0], " ");
  } else if (twentyFourMatch) {
    parsedHour = Number(twentyFourMatch[1]);
    parsedMinute = Number(twentyFourMatch[2]);
    text = text.replace(twentyFourMatch[0], " ");
  } else if (oClockMatch) {
    parsedHour = Number(oClockMatch[1]);
    parsedMinute = 0;
    text = text.replace(oClockMatch[0], " ");
  }

  if (parsedHour !== null) {
    const scheduled = new Date(date);
    scheduled.setHours(parsedHour, parsedMinute, 0, 0);
    scheduled_start = scheduled.toISOString();
    remind_at = scheduled.toISOString();
    has_explicit_time = true;
    if (!zoneExplicit) {
      zone = parsedHour >= 12 ? "afternoon" : "morning";
    }
  }

  // Clean stray natural part-of-day hints if not already used
  if (!zoneExplicit) {
    if (/\b(afternoon|evening|night|tonight)\b/i.test(text)) {
      zone = "afternoon";
      text = text.replace(
        /\b(in the\s+)?(afternoon|evening|night|tonight)\b/gi,
        " "
      );
    } else if (/\bmorning\b/i.test(text)) {
      zone = "morning";
      text = text.replace(/\b(in the\s+)?morning\b/gi, " ");
    }
  }

  // Strip leftover filler words like "hours", "at", "on", "this", "next" left at edges
  const cleanedTitle = text
    .replace(/\b(hours?|hrs?)\b/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/(\s+(at|on|by|for|this|next))+$/i, "")
    .replace(/^[,.\-:\s]+|[,.\-:\s]+$/g, "")
    .trim();

  return {
    title: cleanedTitle || raw.trim(),
    is_anchor,
    priority,
    zone,
    project_tag,
    scheduled_date: toLocalYmd(date),
    scheduled_start,
    remind_at,
    has_explicit_date,
    has_explicit_time,
  };
}
