-- Private snapshot only. Public news are always read from articles.
CREATE TABLE news_inbox (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision TEXT NOT NULL,
  received TEXT NOT NULL,
  sheet_url TEXT NOT NULL,
  rows_json TEXT NOT NULL
);
