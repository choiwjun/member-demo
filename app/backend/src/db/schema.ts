// @TASK BE-DB - Membership demo SQLite schema (inlined for bundle portability).
// Single source of truth at runtime (Vercel serverless can't reliably read schema.sql
// from a bundled function path). Keep in sync with schema.sql (doc artifact).
export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS members (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  birth_date    TEXT,
  gender        TEXT,
  status        TEXT NOT NULL DEFAULT 'pending',
  grade         TEXT NOT NULL DEFAULT 'BRONZE',
  joined_via    TEXT,
  act_posts      INTEGER NOT NULL DEFAULT 0,
  act_attendance INTEGER NOT NULL DEFAULT 0,
  act_events     INTEGER NOT NULL DEFAULT 0,
  act_surveys    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS social_accounts (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  provider      TEXT NOT NULL,
  provider_uid  TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS sessions (
  token         TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  issued_at     TEXT NOT NULL,
  expires_at    TEXT NOT NULL,
  revoked       INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS signup_documents (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  type          TEXT NOT NULL,
  doc_type      TEXT,
  ocr_status    TEXT NOT NULL DEFAULT 'unrecognized',
  ocr_confidence REAL,
  review_status TEXT NOT NULL DEFAULT 'pending',
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS children (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  name          TEXT NOT NULL,
  birth_date    TEXT,
  order_no      INTEGER NOT NULL,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS benefit_grants (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  child_id      TEXT,
  benefit_code  TEXT NOT NULL,
  status        TEXT NOT NULL,
  log_id        TEXT,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (child_id) REFERENCES children(id)
);

CREATE TABLE IF NOT EXISTS coupons (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  title         TEXT NOT NULL,
  type          TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'active',
  issued_at     TEXT NOT NULL,
  source_log_id TEXT,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS godomall_api_logs (
  id            TEXT PRIMARY KEY,
  endpoint      TEXT NOT NULL,
  member_id     TEXT,
  request       TEXT NOT NULL,
  response      TEXT NOT NULL,
  status        TEXT NOT NULL,
  retried       INTEGER NOT NULL DEFAULT 0,
  child_id      TEXT,
  child_order   INTEGER,
  children_count INTEGER,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS grade_history (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  from_grade    TEXT,
  to_grade      TEXT NOT NULL,
  reason        TEXT,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS community_posts (
  id            TEXT PRIMARY KEY,
  category      TEXT,
  title         TEXT NOT NULL,
  author        TEXT,
  author_grade  TEXT,
  is_expert     INTEGER NOT NULL DEFAULT 0,
  likes         INTEGER NOT NULL DEFAULT 0,
  comments      INTEGER NOT NULL DEFAULT 0,
  excerpt       TEXT,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contents (
  id            TEXT PRIMARY KEY,
  kind          TEXT NOT NULL,
  stage         TEXT,
  title         TEXT NOT NULL,
  summary       TEXT,
  thumbnail     TEXT,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  type          TEXT NOT NULL DEFAULT 'invite',
  status        TEXT NOT NULL DEFAULT 'recruiting',
  applicants    INTEGER NOT NULL DEFAULT 0,
  winners       INTEGER NOT NULL DEFAULT 0,
  period        TEXT,
  summary       TEXT,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS event_applicants (
  id            TEXT PRIMARY KEY,
  event_id      TEXT NOT NULL,
  name          TEXT NOT NULL,
  member_id     TEXT,
  is_winner     INTEGER NOT NULL DEFAULT 0,
  applied_at    TEXT NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(id)
);

CREATE TABLE IF NOT EXISTS surveys (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'recruiting',
  responses     INTEGER NOT NULL DEFAULT 0,
  summary       TEXT,
  created_at    TEXT NOT NULL
);
`;
