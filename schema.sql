CREATE TABLE IF NOT EXISTS reference_code (
  id INTEGER PRIMARY KEY CHECK(id=1),
  code TEXT CHECK(code IS NULL OR (length(code)=6 AND code NOT GLOB '*[^0-9]*')),
  updated_at INTEGER
);
INSERT OR IGNORE INTO reference_code(id, code, updated_at) VALUES(1,NULL,NULL);
CREATE TABLE IF NOT EXISTS login_limits (
  key TEXT PRIMARY KEY,
  bucket INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
