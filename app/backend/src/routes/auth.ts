// @TASK BE-AUTH - 소셜 로그인 / 가입 / 프로필 / 세션 / 로그아웃
// @SPEC docs/features/membership-demo/API_SPEC.md#auth
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { db, queryGet } from '../db/index.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config.js';
import { ok, fail, id, nowIso } from '../util.js';
import { memberView, type MemberRow } from '../serializers.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const PROVIDERS = ['kakao', 'naver', 'google', 'apple'] as const;
type Provider = (typeof PROVIDERS)[number];

// 데모용 결정적 provider → 시드 회원 매핑.
//   kakao  → m1 (profile 완성, active)            : 정상 로그인 데모
//   apple  → m3 (birth/gender NULL)               : 소셜 Fallback 데모(profileComplete=false)
//   google → m4 (GOLD, 자녀 2명)                   : 일반 회원
//   naver  → m2 (pending, OCR 승인 대기)           : 승인 큐 연계
const PROVIDER_MEMBER: Record<Provider, string> = {
  kakao: 'm1',
  apple: 'm3',
  google: 'm4',
  naver: 'm2',
};

function issueSession(member: MemberRow): string {
  const token = jwt.sign({ sub: member.id, email: member.email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
  const issuedAt = nowIso();
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  db.prepare(
    `INSERT INTO sessions (token, member_id, issued_at, expires_at, revoked)
     VALUES (?,?,?,?,0)`
  ).run(token, member.id, issuedAt, expiresAt);
  return token;
}

// POST /auth/social/:provider — Mock 소셜 로그인 → provider별 시드 회원 세션 발급
// apple → profileComplete=false (생년월일·성별 미수집) → 프론트 Fallback UI 트리거
authRouter.post('/social/:provider', (req, res) => {
  const provider = req.params.provider as Provider;
  if (!PROVIDERS.includes(provider)) {
    return fail(res, 'BAD_PROVIDER', `지원하지 않는 provider: ${provider}`, 400);
  }
  // 결정적 매핑 우선, 없으면 social_accounts 조회, 그래도 없으면 대표 회원 m1.
  const mapped = PROVIDER_MEMBER[provider];
  const social = queryGet<{ member_id: string }>(
    'SELECT member_id FROM social_accounts WHERE provider = ? LIMIT 1',
    provider
  );
  const memberId = mapped ?? social?.member_id ?? 'm1';
  const member = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId);
  if (!member) {
    return fail(res, 'MEMBER_NOT_FOUND', '데모 회원이 없습니다. 시드를 확인하세요.', 500);
  }
  const token = issueSession(member);
  const view = memberView(member);
  return ok(res, { token, member: view, profileComplete: view.profileComplete });
});

// POST /auth/signup — 생년월일·성별 필수, 서류 제출 시 승인 큐 등록
authRouter.post('/signup', (req, res) => {
  const { provider, email, name, birthDate, gender, document } = req.body ?? {};
  if (!email || !name || !birthDate || !gender) {
    return fail(res, 'MISSING_FIELDS', 'email, name, birthDate, gender는 필수입니다.', 400);
  }
  if (gender !== 'M' && gender !== 'F') {
    return fail(res, 'BAD_GENDER', "gender는 'M' 또는 'F'.", 400);
  }
  const existing = queryGet<{ id: string }>('SELECT id FROM members WHERE email = ?', email);
  if (existing) {
    return fail(res, 'EMAIL_TAKEN', '이미 가입된 이메일입니다.', 409);
  }
  const memberId = id('m');
  const ts = nowIso();
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, created_at)
     VALUES (?,?,?,?,?,'pending','BRONZE',?,?)`
  ).run(memberId, email, name, birthDate, gender, provider ?? 'email', ts);

  if (provider && PROVIDERS.includes(provider)) {
    db.prepare(
      `INSERT INTO social_accounts (id, member_id, provider, provider_uid, created_at)
       VALUES (?,?,?,?,?)`
    ).run(id('soc'), memberId, provider, `${provider}-uid-${memberId}`, ts);
  }

  // 서류 제출 → OCR 미인식 상태로 어드민 승인 큐 등록
  if (document && document.type) {
    db.prepare(
      `INSERT INTO signup_documents (id, member_id, type, ocr_status, review_status, created_at)
       VALUES (?,?,?,'unrecognized','pending',?)`
    ).run(id('doc'), memberId, document.type, ts);
  }

  const member = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId)!;
  const token = issueSession(member);
  return ok(res, { token, member: memberView(member) });
});

// POST /auth/profile (auth) — Fallback 보완: 생년월일·성별 채우기
authRouter.post('/profile', requireAuth, (req, res) => {
  const { birthDate, gender } = req.body ?? {};
  if (!birthDate || !gender) {
    return fail(res, 'MISSING_FIELDS', 'birthDate, gender는 필수입니다.', 400);
  }
  if (gender !== 'M' && gender !== 'F') {
    return fail(res, 'BAD_GENDER', "gender는 'M' 또는 'F'.", 400);
  }
  const memberId = req.member!.id;
  db.prepare('UPDATE members SET birth_date = ?, gender = ? WHERE id = ?').run(
    birthDate,
    gender,
    memberId
  );
  const member = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId)!;
  return ok(res, { member: memberView(member) });
});

// GET /auth/session (auth) — SSO 인디케이터: 실제 토큰 유효성 검증 결과
authRouter.get('/session', requireAuth, (req, res) => {
  return ok(res, { valid: true, member: memberView(req.member!) });
});

// POST /auth/logout (auth) — 세션 무효화
authRouter.post('/logout', requireAuth, (req, res) => {
  db.prepare('UPDATE sessions SET revoked = 1 WHERE token = ?').run(req.token!);
  return ok(res, {});
});
