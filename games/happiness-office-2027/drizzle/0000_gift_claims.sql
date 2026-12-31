CREATE TABLE gift_claims (
  invite_id TEXT PRIMARY KEY NOT NULL,
  gift_id TEXT NOT NULL,
  claim_code TEXT NOT NULL UNIQUE,
  drawn_at TEXT NOT NULL
);
