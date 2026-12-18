-- Only changes made after installation have reliable photo timestamps.
CREATE TABLE journal_updates (
  slug TEXT PRIMARY KEY NOT NULL,
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE TRIGGER journal_photo_added AFTER INSERT ON journal_photos
BEGIN
  INSERT INTO journal_updates VALUES (NEW.slug, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  ON CONFLICT(slug) DO UPDATE SET updated_at = excluded.updated_at;
END;
--> statement-breakpoint
CREATE TRIGGER journal_photo_changed AFTER UPDATE ON journal_photos
WHEN OLD.alt <> NEW.alt OR OLD.author <> NEW.author OR OLD.content_type <> NEW.content_type OR OLD.image <> NEW.image
BEGIN
  INSERT INTO journal_updates VALUES (NEW.slug, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  ON CONFLICT(slug) DO UPDATE SET updated_at = excluded.updated_at;
END;
--> statement-breakpoint
CREATE TRIGGER journal_photo_removed AFTER DELETE ON journal_photos
BEGIN
  INSERT INTO journal_updates VALUES (OLD.slug, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  ON CONFLICT(slug) DO UPDATE SET updated_at = excluded.updated_at;
END;
