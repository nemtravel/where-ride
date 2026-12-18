CREATE TABLE journal_photo_sections (
  slug TEXT NOT NULL,
  placement TEXT NOT NULL,
  section TEXT NOT NULL,
  PRIMARY KEY (slug, placement),
  FOREIGN KEY (slug, placement) REFERENCES journal_photos (slug, placement) ON DELETE CASCADE
);
