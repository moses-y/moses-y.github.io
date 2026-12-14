CREATE TABLE IF NOT EXISTS counts (
  day TEXT NOT NULL, section TEXT NOT NULL, action TEXT NOT NULL,
  subject TEXT NOT NULL, hits INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(day, section, action, subject)
) WITHOUT ROWID;
