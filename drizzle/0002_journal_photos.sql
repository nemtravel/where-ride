CREATE TABLE journal_photos (
  slug TEXT NOT NULL,
  placement TEXT NOT NULL,
  revision TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/webp', 'image/jpeg', 'image/png')),
  image BLOB NOT NULL,
  alt TEXT NOT NULL,
  author TEXT NOT NULL,
  PRIMARY KEY (slug, placement)
);
