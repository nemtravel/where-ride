CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('guide', 'news')),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  description TEXT NOT NULL,
  body TEXT NOT NULL,
  resort TEXT,
  source TEXT,
  date TEXT NOT NULL,
  UNIQUE (kind, slug)
);
