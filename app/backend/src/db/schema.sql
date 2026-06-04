-- @TASK BE-DB - Membership demo SQLite schema
-- @SPEC docs/features/membership-demo/ARCHITECTURE.md#5-데이터-모델-핵심-엔티티
-- Tables mirror the DB design deliverable. All timestamps stored as ISO-8601 TEXT.

PRAGMA foreign_keys = ON;

-- 공유 회원 DB (자사몰 + 멤버십)
CREATE TABLE IF NOT EXISTS members (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  birth_date    TEXT,                       -- YYYY-MM-DD | NULL (Fallback 미수집)
  gender        TEXT,                       -- 'M' | 'F' | NULL
  status        TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'active'
  grade         TEXT NOT NULL DEFAULT 'BRONZE',   -- BRONZE|SILVER|GOLD|VIP
  joined_via    TEXT,                       -- kakao|naver|google|apple|email
  -- 활동기반 티어링 (M5, 요구2): 활동 세부 + 합산 점수
  act_posts      INTEGER NOT NULL DEFAULT 0, -- 커뮤니티 게시글/댓글 활동
  act_attendance INTEGER NOT NULL DEFAULT 0, -- 출석 체크
  act_events     INTEGER NOT NULL DEFAULT 0, -- 이벤트 참여
  act_surveys    INTEGER NOT NULL DEFAULT 0, -- 서베이 참여
  created_at    TEXT NOT NULL
);

-- 소셜 로그인 (Mock)
CREATE TABLE IF NOT EXISTS social_accounts (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  provider      TEXT NOT NULL,              -- kakao|naver|google|apple
  provider_uid  TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

-- SSO 세션 토큰 (양 surface 공유)
CREATE TABLE IF NOT EXISTS sessions (
  token         TEXT PRIMARY KEY,           -- JWT
  member_id     TEXT NOT NULL,
  issued_at     TEXT NOT NULL,
  expires_at    TEXT NOT NULL,
  revoked       INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

-- OCR 서류 (수동 승인 큐) — M5(요구1): 자동/수동 구분
CREATE TABLE IF NOT EXISTS signup_documents (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  type          TEXT NOT NULL,              -- 가족관계증명서 등 (docType)
  doc_type      TEXT,                       -- 서류 분류 라벨 (가족관계증명서/출생증명서 등)
  ocr_status    TEXT NOT NULL DEFAULT 'unrecognized', -- recognized(Gemini 자동인식)|unrecognized(수동)
  ocr_confidence REAL,                      -- 0.0~1.0 (recognized 시), unrecognized 시 NULL
  review_status TEXT NOT NULL DEFAULT 'pending',      -- pending|approved|rejected
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

-- 다자녀 등록
CREATE TABLE IF NOT EXISTS children (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  name          TEXT NOT NULL,
  birth_date    TEXT,
  order_no      INTEGER NOT NULL,           -- 1=첫째 2=둘째 3=셋째 ...
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

-- 자녀수별 원타임 혜택 발급 기록
CREATE TABLE IF NOT EXISTS benefit_grants (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  child_id      TEXT,
  benefit_code  TEXT NOT NULL,
  status        TEXT NOT NULL,             -- SUCCESS|FAILED
  log_id        TEXT,                      -- 연결된 godomall_api_logs.id
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (child_id) REFERENCES children(id)
);

-- 쿠폰함
CREATE TABLE IF NOT EXISTS coupons (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  title         TEXT NOT NULL,
  type          TEXT NOT NULL,             -- welcome|dtc_bundle|multichild
  status        TEXT NOT NULL DEFAULT 'active',
  issued_at     TEXT NOT NULL,
  source_log_id TEXT,                      -- godomall_api_logs.id
  FOREIGN KEY (member_id) REFERENCES members(id)
);

-- ★ 고도몰 API 호출 로그 (모니터링 + Retry)
CREATE TABLE IF NOT EXISTS godomall_api_logs (
  id            TEXT PRIMARY KEY,
  endpoint      TEXT NOT NULL,
  member_id     TEXT,
  request       TEXT NOT NULL,             -- JSON 원문
  response      TEXT NOT NULL,             -- JSON 원문
  status        TEXT NOT NULL,             -- SUCCESS|FAILED
  retried       INTEGER NOT NULL DEFAULT 0,
  child_id      TEXT,                      -- retry 시 쿠폰/grant 연결용 (내부)
  child_order   INTEGER,                   -- retry 시 혜택 매핑용 (내부)
  children_count INTEGER,                  -- 내부
  created_at    TEXT NOT NULL
);

-- 등급 변동 이력 (티어링 배치)
CREATE TABLE IF NOT EXISTS grade_history (
  id            TEXT PRIMARY KEY,
  member_id     TEXT NOT NULL,
  from_grade    TEXT,
  to_grade      TEXT NOT NULL,
  reason        TEXT,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);

-- role 기반 관리자
CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL              -- superadmin|admin
);

-- Mock 보기용 콘텐츠
CREATE TABLE IF NOT EXISTS community_posts (
  id            TEXT PRIMARY KEY,
  category      TEXT,                      -- 임신준비|임신|육아 등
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
  kind          TEXT NOT NULL,             -- library|news
  stage         TEXT,                      -- 임신준비|임신|육아 (library)
  title         TEXT NOT NULL,
  summary       TEXT,
  thumbnail     TEXT,
  created_at    TEXT NOT NULL
);

-- 어드민 이벤트 운영 (M5, 요구6) — 소비자용 /content/events(fixtures)와 분리된 운영 데이터
CREATE TABLE IF NOT EXISTS events (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  type          TEXT NOT NULL DEFAULT 'invite',  -- invite|class|ambassador|copromotion|survey
  status        TEXT NOT NULL DEFAULT 'recruiting', -- recruiting|applying|announced|closed|review
  applicants    INTEGER NOT NULL DEFAULT 0,
  winners       INTEGER NOT NULL DEFAULT 0,
  period        TEXT,
  summary       TEXT,
  created_at    TEXT NOT NULL
);

-- 이벤트 신청자/당첨자 목록 (M5, 요구6)
CREATE TABLE IF NOT EXISTS event_applicants (
  id            TEXT PRIMARY KEY,
  event_id      TEXT NOT NULL,
  name          TEXT NOT NULL,
  member_id     TEXT,
  is_winner     INTEGER NOT NULL DEFAULT 0,
  applied_at    TEXT NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(id)
);

-- 서베이 운영 (M5, 요구6)
CREATE TABLE IF NOT EXISTS surveys (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'recruiting', -- recruiting|applying|announced|closed|review
  responses     INTEGER NOT NULL DEFAULT 0,
  summary       TEXT,                      -- 결과 요약 (JSON 문자열)
  created_at    TEXT NOT NULL
);
