CREATE TABLE static_pages (
  slug TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  description TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
  revision TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
