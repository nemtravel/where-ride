CREATE TABLE journal_article_edits (
  slug TEXT PRIMARY KEY NOT NULL,
  body TEXT NOT NULL,
  revision TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
