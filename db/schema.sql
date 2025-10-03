-- D1 schema for houston-lite

PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  eventbrite_event_id TEXT NOT NULL,
  eventbrite_ticket_url TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS featured_artist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  blurb TEXT NOT NULL,
  headshot_url TEXT NOT NULL,
  gallery_urls TEXT NOT NULL, -- JSON array of strings (max 3)
  profile_url TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS music_spotlight (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  blurb TEXT NOT NULL,
  video_embed_url TEXT NOT NULL,
  bg_video_r2_key TEXT,
  loop_start_ms INTEGER,
  loop_end_ms INTEGER,
  profile_url TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sponsors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  website TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS analytics_cache (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL, -- JSON
  cached_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_config (
  id TEXT PRIMARY KEY, -- e.g., 'pin_hash'
  value TEXT NOT NULL
);

-- seed a settings row placeholder
INSERT OR IGNORE INTO site_settings (id, city, state, eventbrite_event_id, eventbrite_ticket_url, updated_at)
VALUES ('default', 'Houston', 'TX', '1564455190589', 'https://www.eventbrite.com/e/1564455190589', strftime('%s','now')*1000);


