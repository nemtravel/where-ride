CREATE TABLE editor_security (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  secret TEXT NOT NULL,
  last_counter INTEGER NOT NULL,
  recovery_hash TEXT NOT NULL
);
