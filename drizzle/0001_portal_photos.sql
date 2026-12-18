CREATE TABLE portal_photos (
  slot TEXT NOT NULL CHECK (slot IN ('home-hero', 'home-region', 'home-card', 'resort-cover', 'resort-gallery')),
  slug TEXT NOT NULL,
  revision TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/webp', 'image/jpeg', 'image/png')),
  image BLOB NOT NULL,
  alt TEXT NOT NULL,
  author TEXT NOT NULL,
  featured_resort TEXT NOT NULL,
  PRIMARY KEY (slot, slug)
);
