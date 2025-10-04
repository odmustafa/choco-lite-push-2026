import { getCloudflareContext } from "@opennextjs/cloudflare";

export type EventbriteEvent = {
  id: string;
  name?: { text?: string };
  status?: string; // draft, live, started, ended, completed, canceled
  start?: { utc?: string };
  end?: { utc?: string };
  capacity?: number | null;
  capacity_status?: string | null; // available, waitlisted, sold_out
  url?: string;
};

export async function getEventbriteEventCached(eventId: string, ttlSeconds = 300): Promise<EventbriteEvent | null> {
  try {
    const { env } = getCloudflareContext();
    const db = (env as any).DB as any;
    const token = (env as any).EVENTBRITE_OAUTH_TOKEN as string | undefined;
    if (!token) return null;

    const cacheKey = `event:${eventId}`;
    const now = Math.floor(Date.now() / 1000);

    // Try cache
    const cached = await db.prepare("SELECT value, updated_at FROM analytics_cache WHERE id = ?").bind(cacheKey).first();
    if (cached && cached.value) {
      const updatedAt = Number((cached as any).updated_at || 0);
      if (now - Math.floor(updatedAt / 1000) < ttlSeconds) {
        try { return JSON.parse((cached as any).value); } catch { /* ignore */ }
      }
    }

    // Fetch from Eventbrite API
    const resp = await fetch(`https://www.eventbriteapi.com/v3/events/${eventId}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return cached?.value ? JSON.parse((cached as any).value) : null;
    const json = await resp.json();

    // Upsert cache
    await db.prepare(
      `INSERT INTO analytics_cache (id, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`
    ).bind(cacheKey, JSON.stringify(json), Date.now()).run();

    return json as EventbriteEvent;
  } catch {
    return null;
  }
}

export async function getTicketClassesCached(eventId: string, ttlSeconds = 300): Promise<any[] | null> {
  try {
    const { env } = getCloudflareContext();
    const db = (env as any).DB as any;
    const token = (env as any).EVENTBRITE_OAUTH_TOKEN as string | undefined;
    if (!token) return null;
    const cacheKey = `event:${eventId}:ticket_classes`;
    const nowSec = Math.floor(Date.now() / 1000);
    const cached = await db.prepare("SELECT value, updated_at FROM analytics_cache WHERE id = ?").bind(cacheKey).first();
    if (cached && (cached as any).value) {
      const updatedAt = Number((cached as any).updated_at || 0);
      if (nowSec - Math.floor(updatedAt / 1000) < ttlSeconds) {
        try { return JSON.parse((cached as any).value); } catch { /* ignore */ }
      }
    }
    const resp = await fetch(`https://www.eventbriteapi.com/v3/events/${eventId}/ticket_classes/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return cached?.value ? JSON.parse((cached as any).value) : null;
    const json = await resp.json();
    const list = Array.isArray(json?.ticket_classes) ? json.ticket_classes : [];
    await db.prepare(
      `INSERT INTO analytics_cache (id, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`
    ).bind(cacheKey, JSON.stringify(list), Date.now()).run();
    return list;
  } catch {
    return null;
  }
}

export function deriveLiteStatusBasic(ev: EventbriteEvent | null, now = new Date()) {
  if (!ev) return { primary: "Upcoming", secondary: "On Sale", start: null as Date | null, end: null as Date | null };
  const start = ev.start?.utc ? new Date(ev.start.utc) : null;
  const end = ev.end?.utc ? new Date(ev.end.utc) : null;
  let primary: "Upcoming" | "Completed" = "Upcoming";
  if (end && now > end) primary = "Completed";
  let secondary: "On Sale" | "SOLD OUT" | "Unavailable" = "On Sale";
  const capacityStatus = (ev.capacity_status || "").toLowerCase();
  if (capacityStatus === "sold_out") secondary = "SOLD OUT";
  else if ((ev.status || "").toLowerCase() === "canceled") secondary = "Unavailable";
  return { primary, secondary, start, end };
}

export async function deriveLiteStatus(ev: EventbriteEvent | null, eventId?: string, now = new Date()) {
  if (!ev) return { primary: "Upcoming", secondary: "On Sale" };
  const basic = deriveLiteStatusBasic(ev, now);
  if (!eventId) return basic;

  // Enhanced secondary with Early Bird (48h threshold) if ticket class contains "Early Bird"
  try {
    const classes = await getTicketClassesCached(eventId, 300);
    if (!classes || basic.secondary === "SOLD OUT" || basic.secondary === "Unavailable") return basic;
    const start = basic.start;
    const withinEarlyBirdWindow = start ? (start.getTime() - now.getTime()) > 48 * 3600 * 1000 : true;
    if (withinEarlyBirdWindow) {
      const hasEarlyBird = classes.some((tc: any) => typeof tc?.name === "string" && /early\s*bird/i.test(tc.name));
      if (hasEarlyBird) {
        return { ...basic, secondary: "Early Bird" };
      }
    }
    return basic;
  } catch {
    return basic;
  }
}
