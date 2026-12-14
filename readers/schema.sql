-- Only opaque, scope-specific keys and aggregate counts are persisted.
CREATE TABLE IF NOT EXISTS seen (
  scope TEXT NOT NULL,
  token TEXT NOT NULL,
  PRIMARY KEY (scope, token)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS totals (
  scope TEXT PRIMARY KEY,
  readers INTEGER NOT NULL
);

CREATE TRIGGER IF NOT EXISTS count_reader AFTER INSERT ON seen
BEGIN
  INSERT INTO totals (scope,readers) VALUES (new.scope,1)
  ON CONFLICT(scope) DO UPDATE SET readers = readers + 1;
END;
