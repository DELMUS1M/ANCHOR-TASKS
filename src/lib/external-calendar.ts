import ICAL from "ical.js";
import { toLocalYmd } from "@/src/lib/quick-parse";

export type ExternalCalendarEvent = {
  id: string;
  title: string;
  startIso: string;
  endIso?: string;
  ymd: string;
  source: "google" | "ics";
  calendarName?: string;
  location?: string;
};

export type IcsFeed = {
  id: string;
  name: string;
  url: string;
};

const ICS_FEEDS_KEY = "anchor_ics_feeds_v1";

export function loadSavedIcsFeeds(): IcsFeed[] {
  try {
    const raw = localStorage.getItem(ICS_FEEDS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveIcsFeeds(feeds: IcsFeed[]): void {
  try {
    localStorage.setItem(ICS_FEEDS_KEY, JSON.stringify(feeds));
  } catch {
    // ignore
  }
}

/** Fetch Google Calendar events using OAuth access token */
export async function fetchGoogleCalendarEvents(
  accessToken: string,
  timeMin?: string,
  timeMax?: string
): Promise<ExternalCalendarEvent[]> {
  if (!accessToken) return [];
  const now = new Date();
  const min = timeMin || new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString();
  const max = timeMax || new Date(now.getFullYear(), now.getMonth() + 4, 1).toISOString();

  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
    min
  )}&timeMax=${encodeURIComponent(max)}&singleEvents=true&orderBy=startTime`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const items = data.items || [];

    return items.map((item: any) => {
      const startRaw = item.start?.dateTime || item.start?.date;
      const endRaw = item.end?.dateTime || item.end?.date;
      const startDate = startRaw ? new Date(startRaw) : new Date();
      const ymd = toLocalYmd(startDate);

      return {
        id: `gcal-${item.id}`,
        title: item.summary || "Untitled Event",
        startIso: startRaw,
        endIso: endRaw,
        ymd,
        source: "google" as const,
        calendarName: "Google Calendar",
        location: item.location,
      };
    });
  } catch {
    return [];
  }
}

/** Fetch and parse an external ICS calendar feed (Apple iCloud, Outlook, etc.) via CORS proxy */
export async function fetchIcsEvents(feed: IcsFeed): Promise<ExternalCalendarEvent[]> {
  if (!feed.url) return [];
  try {
    // Use a public CORS proxy for arbitrary ICS URLs
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(feed.url)}`;
    const res = await fetch(proxyUrl);
    if (!res.ok) return [];
    const text = await res.text();

    const jcalData = ICAL.parse(text);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents("vevent");

    const events: ExternalCalendarEvent[] = [];
    for (const vevent of vevents) {
      const event = new ICAL.Event(vevent);
      const summary = event.summary || "Untitled Event";
      const startDate = event.startDate?.toJSDate();
      if (!startDate) continue;
      const ymd = toLocalYmd(startDate);
      const endDate = event.endDate?.toJSDate();

      events.push({
        id: `ics-${feed.id}-${event.uid || Math.random()}`,
        title: summary,
        startIso: startDate.toISOString(),
        endIso: endDate ? endDate.toISOString() : undefined,
        ymd,
        source: "ics" as const,
        calendarName: feed.name,
        location: event.location,
      });
    }
    return events;
  } catch {
    return [];
  }
}

export async function fetchAllExternalEvents(
  googleToken: string | null
): Promise<ExternalCalendarEvent[]> {
  const promises: Promise<ExternalCalendarEvent[]>[] = [];

  if (googleToken) {
    promises.push(fetchGoogleCalendarEvents(googleToken));
  }

  const feeds = loadSavedIcsFeeds();
  for (const feed of feeds) {
    promises.push(fetchIcsEvents(feed));
  }

  const results = await Promise.all(promises);
  return results.flat();
}
