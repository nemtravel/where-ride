CREATE TABLE journal_authors (
  id TEXT PRIMARY KEY NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  bio TEXT NOT NULL,
  revision TEXT NOT NULL,
  content_type TEXT CHECK (content_type IN ('image/webp','image/jpeg','image/png')),
  image BLOB,
  CHECK ((image IS NULL) = (content_type IS NULL))
);
--> statement-breakpoint
CREATE TABLE journal_author_assignments (
  article_slug TEXT PRIMARY KEY NOT NULL,
  author_id TEXT NOT NULL REFERENCES journal_authors(id)
);
--> statement-breakpoint
CREATE INDEX journal_articles_by_author ON journal_author_assignments(author_id);
