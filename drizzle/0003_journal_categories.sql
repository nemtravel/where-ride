CREATE TABLE journal_categories (
  slug TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE journal_category_assignments (
  article_slug TEXT PRIMARY KEY NOT NULL,
  category_slug TEXT NOT NULL REFERENCES journal_categories(slug)
);
--> statement-breakpoint
INSERT INTO journal_categories (slug, name) VALUES
  ('kurorty', 'Курорты'),
  ('planirovanie', 'Планирование поездки'),
  ('pogoda-i-sneg', 'Погода и снег');
--> statement-breakpoint
INSERT INTO journal_category_assignments (article_slug, category_slug) VALUES
  ('pervaya-poezdka', 'planirovanie'),
  ('ski-pass-i-byudzhet', 'planirovanie'),
  ('sneg-i-vidimost', 'pogoda-i-sneg');
--> statement-breakpoint
INSERT INTO journal_category_assignments (article_slug, category_slug)
SELECT slug, 'kurorty' FROM articles WHERE kind = 'guide' AND slug = 'gde-pokatatsya-na-snouborde-v-rossii';
