-- Schema D1 opzionale (modalita avanzata)
-- Da eseguire nel database D1 dell'utente se si vuole uscire da KV/memory.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS profile (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  accent TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS link_rows (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  position INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS links (
  id TEXT PRIMARY KEY,
  row_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('primary', 'sub')),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  image_url TEXT NOT NULL,
  position INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (row_id) REFERENCES link_rows(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_rows_position ON link_rows(position);
CREATE INDEX IF NOT EXISTS idx_links_row_kind_position ON links(row_id, kind, position);

INSERT OR IGNORE INTO profile (id, title, subtitle, accent, created_at, updated_at)
VALUES (
  'default',
  'ResLink personale',
  'Worker personale collegato',
  'teal',
  datetime('now'),
  datetime('now')
);
