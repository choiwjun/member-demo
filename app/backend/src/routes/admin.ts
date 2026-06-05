// @TASK BE-ADMIN - API 모니터링/Retry, 승인 큐, 회원/등급/다자녀 조회, 티어링 배치
// @SPEC docs/features/membership-demo/API_SPEC.md#admin
import { Router } from 'express';
import { db, runInTransaction, queryAll, queryGet } from '../db/index.js';
import { ok, fail, id, nowIso, delay, feelDelayMs } from '../util.js';
import { adminRole, requireSuperadmin } from '../middleware/admin.js';
import { computeIssue } from '../godomall-mock/service.js';
import { logView, memberView, activityOf, type LogRow, type MemberRow } from '../serializers.js';
import { resetAndReseed } from '../db/seed.js';
import { GRADE_ORDER, gradeForScore, tierScore, type Grade } from '../services/tiering.js';

export const adminRouter = Router();

// 모든 어드민 라우트에 역할 주입 (X-Admin-Role).
adminRouter.use(adminRole);

// GET /admin/api-logs — ★모니터링 (최신순)
adminRouter.get('/api-logs', (_req, res) => {
  const logs = queryAll<LogRow>('SELECT * FROM godomall_api_logs ORDER BY created_at DESC');
  return ok(res, { logs: logs.map(logView) });
});

// POST /admin/api-logs/:id/retry — ★재처리: 고도몰 재호출(성공) → 로그 SUCCESS 전환 + 쿠폰 발급
adminRouter.post('/api-logs/:id/retry', async (req, res) => {
  const logRow = queryGet<
    LogRow & { child_id: string | null; child_order: number; children_count: number }
  >('SELECT * FROM godomall_api_logs WHERE id = ?', req.params.id);

  if (!logRow) {
    return fail(res, 'LOG_NOT_FOUND', '해당 로그를 찾을 수 없습니다.', 404);
  }
  if (logRow.status === 'SUCCESS') {
    return fail(res, 'ALREADY_SUCCESS', '이미 성공 처리된 호출입니다.', 409);
  }

  const memberId = logRow.member_id!;
  const childOrder = logRow.child_order;
  const childrenCount = logRow.children_count;
  const childId = logRow.child_id;

  // 동일 요청을 forceSuccess 로 인프로세스 재호출 → 이번엔 성공.
  await delay(feelDelayMs());
  const issue = computeIssue({ memberId, childOrder, childrenCount, forceSuccess: true });
  const httpStatus: number = issue.httpStatus;
  const responseBody: unknown = issue.body;

  const success = httpStatus === 200 && (responseBody as { ok?: boolean })?.ok === true;
  const ts = nowIso();

  if (!success) {
    // 방어적: 재시도도 실패하면 로그만 갱신하고 실패 반환 (계약상 발생하지 않음).
    db.prepare('UPDATE godomall_api_logs SET response = ?, retried = 1 WHERE id = ?').run(
      JSON.stringify(responseBody),
      logRow.id
    );
    return fail(res, 'RETRY_FAILED', '재처리가 실패했습니다.', 502);
  }

  const data = (responseBody as { data: { benefitCode: string; title: string; type: string } }).data;

  // 로그 SUCCESS 전환 + retried 표시 + 응답 원문 갱신.
  db.prepare(
    'UPDATE godomall_api_logs SET status = ?, retried = 1, response = ? WHERE id = ?'
  ).run('SUCCESS', JSON.stringify(responseBody), logRow.id);

  // 연결된 grant 가 있으면 SUCCESS 로 갱신, 없으면 생성.
  const grant = queryGet<{ id: string }>(
    'SELECT id FROM benefit_grants WHERE log_id = ?',
    logRow.id
  );
  if (grant) {
    db.prepare('UPDATE benefit_grants SET status = ?, benefit_code = ? WHERE id = ?').run(
      'SUCCESS',
      data.benefitCode,
      grant.id
    );
  } else {
    db.prepare(
      `INSERT INTO benefit_grants (id, member_id, child_id, benefit_code, status, log_id, created_at)
       VALUES (?,?,?,?,'SUCCESS',?,?)`
    ).run(id('grant'), memberId, childId, data.benefitCode, logRow.id, ts);
  }

  // 쿠폰 발급 (중복 방지: 이 로그로 이미 발급된 쿠폰이 없을 때만).
  let coupon = queryGet<{
    id: string;
    title: string;
    type: string;
    status: string;
    issued_at: string;
    source_log_id: string;
  }>('SELECT * FROM coupons WHERE source_log_id = ?', logRow.id);
  if (!coupon) {
    const couponId = id('cpn');
    db.prepare(
      `INSERT INTO coupons (id, member_id, title, type, status, issued_at, source_log_id)
       VALUES (?,?,?,?,'active',?,?)`
    ).run(couponId, memberId, data.title, data.type, ts, logRow.id);
    coupon = {
      id: couponId,
      title: data.title,
      type: data.type,
      status: 'active',
      issued_at: ts,
      source_log_id: logRow.id,
    };
  }

  const updatedLog = queryGet<LogRow>('SELECT * FROM godomall_api_logs WHERE id = ?', logRow.id)!;
  return ok(res, {
    log: logView(updatedLog),
    coupon: {
      id: coupon.id,
      title: coupon.title,
      type: coupon.type,
      status: coupon.status,
      issuedAt: coupon.issued_at,
      sourceLogId: coupon.source_log_id,
    },
  });
});

// GET /admin/signup-queue — status=pending + 서류 (OCR 자동/수동 구분, M5,요구1)
adminRouter.get('/signup-queue', (_req, res) => {
  const rows = queryAll<{
    doc_id: string;
    type: string;
    doc_type: string | null;
    ocr_status: string;
    ocr_confidence: number | null;
    review_status: string;
    doc_created: string;
    member_id: string;
    email: string;
    name: string;
    status: string;
    grade: string;
    birth_date: string | null;
    gender: string | null;
    joined_via: string | null;
  }>(
    `SELECT d.id AS doc_id, d.type, d.doc_type, d.ocr_status, d.ocr_confidence,
            d.review_status, d.created_at AS doc_created,
            m.id AS member_id, m.email, m.name, m.status, m.grade, m.birth_date, m.gender, m.joined_via
     FROM signup_documents d
     JOIN members m ON m.id = d.member_id
     WHERE d.review_status = 'pending' AND m.status = 'pending'
     ORDER BY d.created_at DESC`
  );

  const queue = rows.map((r) => {
    const docType = r.doc_type ?? r.type;
    const auto = r.ocr_status === 'recognized';
    return {
      docId: r.doc_id,
      memberId: r.member_id,
      name: r.name,
      email: r.email,
      // OCR 자동/수동 구분 노출 (recognized=AI 자동인식 ✓, unrecognized=수동 확인 필요)
      ocrStatus: r.ocr_status,
      ocrConfidence: r.ocr_confidence,
      docType,
      ocrLabel: auto ? 'AI 자동인식 ✓' : '수동 확인 필요',
      // 하위호환: 기존 document 객체 유지 + 신규 필드 보강
      document: {
        type: r.type,
        docType,
        ocrStatus: r.ocr_status,
        ocrConfidence: r.ocr_confidence,
        reviewStatus: r.review_status,
      },
      status: r.status,
      joinedVia: r.joined_via,
      submittedAt: r.doc_created,
    };
  });
  return ok(res, { queue });
});

// POST /admin/signup-queue/:id/approve — :id = member_id, status=active
adminRouter.post('/signup-queue/:id/approve', (req, res) => {
  const memberId = req.params.id;
  const member = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId);
  if (!member) return fail(res, 'MEMBER_NOT_FOUND', '회원을 찾을 수 없습니다.', 404);

  db.prepare("UPDATE members SET status = 'active' WHERE id = ?").run(memberId);
  db.prepare(
    "UPDATE signup_documents SET review_status = 'approved' WHERE member_id = ? AND review_status = 'pending'"
  ).run(memberId);

  const updated = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId)!;
  return ok(res, { member: memberView(updated) });
});

// POST /admin/signup-queue/:id/reject
adminRouter.post('/signup-queue/:id/reject', (req, res) => {
  const memberId = req.params.id;
  const member = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId);
  if (!member) return fail(res, 'MEMBER_NOT_FOUND', '회원을 찾을 수 없습니다.', 404);

  db.prepare(
    "UPDATE signup_documents SET review_status = 'rejected' WHERE member_id = ? AND review_status = 'pending'"
  ).run(memberId);
  // 반려는 status를 pending 으로 유지(데모: 회원 자체는 삭제하지 않음).
  const updated = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', memberId)!;
  return ok(res, { member: memberView(updated) });
});

// GET /admin/members — superadmin 전용 컬럼 일부(email/joinedVia) + 활동점수(M5,요구2)
adminRouter.get('/members', (req, res) => {
  const rows = queryAll<MemberRow>('SELECT * FROM members ORDER BY created_at ASC');
  const isSuper = req.adminRole === 'superadmin';
  const members = rows.map((m) => {
    const { activity, activityScore } = activityOf(m);
    const base = {
      id: m.id,
      name: m.name,
      status: m.status,
      grade: m.grade,
      birthDate: m.birth_date,
      gender: m.gender,
      childrenCount: queryGet<{ n: number }>(
        'SELECT COUNT(*) AS n FROM children WHERE member_id = ?',
        m.id
      )!.n,
      activityScore,
      activity,
    };
    // superadmin 전용 컬럼: 이메일, 가입 경로.
    return isSuper ? { ...base, email: m.email, joinedVia: m.joined_via } : base;
  });
  return ok(res, { members, role: req.adminRole, superadminColumns: ['email', 'joinedVia'] });
});

// GET /admin/grade-history
adminRouter.get('/grade-history', (_req, res) => {
  const rows = queryAll<{
    id: string;
    member_id: string;
    member_name: string;
    from_grade: string | null;
    to_grade: string;
    reason: string | null;
    created_at: string;
  }>(
    `SELECT gh.*, m.name AS member_name
     FROM grade_history gh JOIN members m ON m.id = gh.member_id
     ORDER BY gh.created_at DESC`
  );
  const history = rows.map((r) => ({
    id: r.id,
    memberId: r.member_id,
    memberName: r.member_name,
    fromGrade: r.from_grade,
    toGrade: r.to_grade,
    reason: r.reason,
    createdAt: r.created_at,
  }));
  return ok(res, { history });
});

// GET /admin/children — 다자녀 등록 현황
adminRouter.get('/children', (_req, res) => {
  const rows = queryAll<{
    id: string;
    name: string;
    birth_date: string | null;
    order_no: number;
    created_at: string;
    member_id: string;
    member_name: string;
    grade: string;
  }>(
    `SELECT c.id, c.name, c.birth_date, c.order_no, c.created_at,
            m.id AS member_id, m.name AS member_name, m.grade
     FROM children c JOIN members m ON m.id = c.member_id
     ORDER BY c.created_at DESC`
  );
  const result = rows.map((r) => ({
    id: r.id,
    name: r.name,
    birthDate: r.birth_date,
    childOrder: r.order_no,
    memberId: r.member_id,
    memberName: r.member_name,
    grade: r.grade,
    createdAt: r.created_at,
  }));
  return ok(res, { rows: result });
});

// POST /admin/tiering/run — 활동기반 등급 산정 배치 (M5, 요구2)
// 점수 = 활동점수(게시글·출석·이벤트·서베이) + 자녀수 가중. grade_history.reason에 근거 적재.
adminRouter.post('/tiering/run', (_req, res) => {
  const members = queryAll<MemberRow>("SELECT * FROM members WHERE status = 'active'");
  const ts = nowIso();
  const updated: Array<{
    memberId: string;
    name: string;
    from: string;
    to: string;
    activityScore: number;
    childCount: number;
    score: number;
    reason: string;
  }> = [];

  runInTransaction(() => {
    for (const m of members) {
      const childCount = queryGet<{ n: number }>(
        'SELECT COUNT(*) AS n FROM children WHERE member_id = ?',
        m.id
      )!.n;
      const { activityScore } = activityOf(m);
      const score = tierScore(activityScore, childCount);
      const target = gradeForScore(score);
      const reason = `활동 ${activityScore}점·자녀 ${childCount}명 → ${target}`;

      // 승급만 반영 (강등 없음).
      if (GRADE_ORDER.indexOf(target) > GRADE_ORDER.indexOf(m.grade as Grade)) {
        db.prepare('UPDATE members SET grade = ? WHERE id = ?').run(target, m.id);
        db.prepare(
          `INSERT INTO grade_history (id, member_id, from_grade, to_grade, reason, created_at)
           VALUES (?,?,?,?,?,?)`
        ).run(id('gh'), m.id, m.grade, target, reason, ts);
        updated.push({
          memberId: m.id,
          name: m.name,
          from: m.grade,
          to: target,
          activityScore,
          childCount,
          score,
          reason,
        });
      }
    }
  });

  return ok(res, { updated });
});

// ─────────────────────────────────────────────────────────────
// 이벤트·서베이 운영 관리 (M5, 요구6)
// ─────────────────────────────────────────────────────────────

const EVENT_STATUS_LABEL: Record<string, string> = {
  recruiting: '모집 중',
  applying: '신청/심사 중',
  announced: '당첨 발표',
  closed: '종료',
  review: '후기',
};
const EVENT_STATUSES = Object.keys(EVENT_STATUS_LABEL);
const EVENT_TYPES = ['invite', 'class', 'ambassador', 'copromotion', 'survey'];

interface EventRow {
  id: string;
  title: string;
  type: string;
  status: string;
  applicants: number;
  winners: number;
  period: string | null;
  summary: string | null;
  created_at: string;
}

function eventView(e: EventRow) {
  return {
    id: e.id,
    title: e.title,
    type: e.type,
    status: e.status,
    statusLabel: EVENT_STATUS_LABEL[e.status] ?? e.status,
    applicants: e.applicants,
    winners: e.winners,
    period: e.period,
    summary: e.summary,
    createdAt: e.created_at,
  };
}

// GET /admin/events
adminRouter.get('/events', (_req, res) => {
  const rows = queryAll<EventRow>('SELECT * FROM events ORDER BY created_at DESC');
  return ok(res, { events: rows.map(eventView) });
});

// POST /admin/events — 생성
adminRouter.post('/events', (req, res) => {
  const { title, type, status, period, summary } = req.body ?? {};
  if (!title) return fail(res, 'MISSING_FIELDS', 'title은 필수입니다.', 400);
  const evType = EVENT_TYPES.includes(type) ? type : 'invite';
  const evStatus = EVENT_STATUSES.includes(status) ? status : 'recruiting';
  const eventId = id('ev');
  const ts = nowIso();
  db.prepare(
    `INSERT INTO events (id, title, type, status, applicants, winners, period, summary, created_at)
     VALUES (?,?,?,?,0,0,?,?,?)`
  ).run(eventId, String(title), evType, evStatus, period ? String(period) : null, summary ? String(summary) : null, ts);
  const row = queryGet<EventRow>('SELECT * FROM events WHERE id = ?', eventId)!;
  return ok(res, { event: eventView(row) }, 201);
});

// PATCH /admin/events/:id — status 전환 / 당첨 발표(winners 설정) / 메타 수정
adminRouter.patch('/events/:id', (req, res) => {
  const row = queryGet<EventRow>('SELECT * FROM events WHERE id = ?', req.params.id);
  if (!row) return fail(res, 'EVENT_NOT_FOUND', '이벤트를 찾을 수 없습니다.', 404);

  const { title, type, status, period, summary, winners, applicants } = req.body ?? {};
  if (status !== undefined && !EVENT_STATUSES.includes(status)) {
    return fail(res, 'BAD_STATUS', `status는 ${EVENT_STATUSES.join('|')} 중 하나.`, 400);
  }
  if (type !== undefined && !EVENT_TYPES.includes(type)) {
    return fail(res, 'BAD_TYPE', `type는 ${EVENT_TYPES.join('|')} 중 하나.`, 400);
  }

  const next = {
    title: title !== undefined ? String(title) : row.title,
    type: type !== undefined ? type : row.type,
    status: status !== undefined ? status : row.status,
    period: period !== undefined ? (period ? String(period) : null) : row.period,
    summary: summary !== undefined ? (summary ? String(summary) : null) : row.summary,
    winners: winners !== undefined ? Number(winners) : row.winners,
    applicants: applicants !== undefined ? Number(applicants) : row.applicants,
  };
  db.prepare(
    `UPDATE events SET title=?, type=?, status=?, period=?, summary=?, winners=?, applicants=? WHERE id=?`
  ).run(next.title, next.type, next.status, next.period, next.summary, next.winners, next.applicants, row.id);

  // 당첨 발표(announced 전환)에 winners 미지정 시, 신청자 목록에서 표시된 당첨자 수로 보정.
  if (next.status === 'announced' && winners === undefined) {
    const w = queryGet<{ n: number }>(
      'SELECT COUNT(*) AS n FROM event_applicants WHERE event_id = ? AND is_winner = 1',
      row.id
    )!.n;
    if (w > 0) db.prepare('UPDATE events SET winners = ? WHERE id = ?').run(w, row.id);
  }

  const updated = queryGet<EventRow>('SELECT * FROM events WHERE id = ?', row.id)!;
  return ok(res, { event: eventView(updated) });
});

// GET /admin/events/:id/applicants — 신청자/당첨자 목록
adminRouter.get('/events/:id/applicants', (req, res) => {
  const evt = queryGet<EventRow>('SELECT * FROM events WHERE id = ?', req.params.id);
  if (!evt) return fail(res, 'EVENT_NOT_FOUND', '이벤트를 찾을 수 없습니다.', 404);
  const rows = queryAll<{
    id: string;
    name: string;
    member_id: string | null;
    is_winner: number;
    applied_at: string;
  }>(
    'SELECT id, name, member_id, is_winner, applied_at FROM event_applicants WHERE event_id = ? ORDER BY applied_at DESC',
    req.params.id
  );
  const applicants = rows.map((r) => ({
    id: r.id,
    name: r.name,
    memberName: r.name, // 프론트가 memberName을 읽음 (name도 유지)
    memberId: r.member_id,
    isWinner: !!r.is_winner,
    appliedAt: r.applied_at,
  }));
  return ok(res, { applicants });
});

interface SurveyRow {
  id: string;
  title: string;
  status: string;
  responses: number;
  summary: string | null;
  created_at: string;
}

// GET /admin/surveys
adminRouter.get('/surveys', (_req, res) => {
  const rows = queryAll<SurveyRow>('SELECT * FROM surveys ORDER BY created_at DESC');
  const surveys = rows.map((s) => ({
    id: s.id,
    title: s.title,
    status: s.status,
    statusLabel: EVENT_STATUS_LABEL[s.status] ?? s.status,
    responses: s.responses,
    createdAt: s.created_at,
  }));
  return ok(res, { surveys });
});

// GET /admin/surveys/:id/results — 결과 요약
adminRouter.get('/surveys/:id/results', (req, res) => {
  const s = queryGet<SurveyRow>('SELECT * FROM surveys WHERE id = ?', req.params.id);
  if (!s) return fail(res, 'SURVEY_NOT_FOUND', '서베이를 찾을 수 없습니다.', 404);
  let summary: unknown = {};
  try {
    summary = s.summary ? JSON.parse(s.summary) : {};
  } catch {
    summary = { raw: s.summary };
  }
  return ok(res, {
    summary: {
      surveyId: s.id,
      title: s.title,
      status: s.status,
      responses: s.responses,
      ...(summary as Record<string, unknown>),
    },
  });
});

// ─────────────────────────────────────────────────────────────
// 콘텐츠(라이브러리/뉴스) 관리 CMS (M5, 요구6)
// 백킹 저장소: contents 테이블 (소비자용 /content/* fixtures와는 별개)
// ─────────────────────────────────────────────────────────────

interface ContentRow {
  id: string;
  kind: string;
  stage: string | null;
  title: string;
  summary: string | null;
  thumbnail: string | null;
  created_at: string;
}

function contentView(c: ContentRow) {
  return {
    id: c.id,
    kind: c.kind,
    stage: c.stage,
    // 프론트 CMS 계약: status/category/updatedAt (additive)
    status: 'published' as const, // 데모: 시드/업로드 콘텐츠는 게시 상태
    category: c.stage, // 라이브러리 생애주기(stage)를 category로 매핑
    title: c.title,
    summary: c.summary,
    thumbnail: c.thumbnail,
    createdAt: c.created_at,
    updatedAt: c.created_at, // 데모: 갱신시각 = 생성시각 (수정 시 동일값)
  };
}

// GET /admin/contents?kind=library|news
adminRouter.get('/contents', (req, res) => {
  const kind = req.query.kind as string | undefined;
  let rows: ContentRow[];
  if (kind === 'library' || kind === 'news') {
    rows = queryAll<ContentRow>(
      'SELECT * FROM contents WHERE kind = ? ORDER BY created_at DESC',
      kind
    );
  } else {
    rows = queryAll<ContentRow>('SELECT * FROM contents ORDER BY created_at DESC');
  }
  return ok(res, { contents: rows.map(contentView) });
});

// POST /admin/contents — 업로드
adminRouter.post('/contents', (req, res) => {
  const { kind, stage, title, summary, thumbnail } = req.body ?? {};
  if (!title) return fail(res, 'MISSING_FIELDS', 'title은 필수입니다.', 400);
  const k = kind === 'news' ? 'news' : 'library';
  const contentId = id('ct');
  const ts = nowIso();
  db.prepare(
    `INSERT INTO contents (id, kind, stage, title, summary, thumbnail, created_at)
     VALUES (?,?,?,?,?,?,?)`
  ).run(
    contentId,
    k,
    stage ? String(stage) : null,
    String(title),
    summary ? String(summary) : null,
    thumbnail ? String(thumbnail) : null,
    ts
  );
  const row = queryGet<ContentRow>('SELECT * FROM contents WHERE id = ?', contentId)!;
  return ok(res, { content: contentView(row) }, 201);
});

// PATCH /admin/contents/:id
adminRouter.patch('/contents/:id', (req, res) => {
  const row = queryGet<ContentRow>('SELECT * FROM contents WHERE id = ?', req.params.id);
  if (!row) return fail(res, 'CONTENT_NOT_FOUND', '콘텐츠를 찾을 수 없습니다.', 404);
  const { kind, stage, title, summary, thumbnail } = req.body ?? {};
  const next = {
    kind: kind === 'news' || kind === 'library' ? kind : row.kind,
    stage: stage !== undefined ? (stage ? String(stage) : null) : row.stage,
    title: title !== undefined ? String(title) : row.title,
    summary: summary !== undefined ? (summary ? String(summary) : null) : row.summary,
    thumbnail: thumbnail !== undefined ? (thumbnail ? String(thumbnail) : null) : row.thumbnail,
  };
  db.prepare(
    'UPDATE contents SET kind=?, stage=?, title=?, summary=?, thumbnail=? WHERE id=?'
  ).run(next.kind, next.stage, next.title, next.summary, next.thumbnail, row.id);
  const updated = queryGet<ContentRow>('SELECT * FROM contents WHERE id = ?', row.id)!;
  return ok(res, { content: contentView(updated) });
});

// DELETE /admin/contents/:id
adminRouter.delete('/contents/:id', (req, res) => {
  const row = queryGet<ContentRow>('SELECT * FROM contents WHERE id = ?', req.params.id);
  if (!row) return fail(res, 'CONTENT_NOT_FOUND', '콘텐츠를 찾을 수 없습니다.', 404);
  db.prepare('DELETE FROM contents WHERE id = ?').run(row.id);
  return ok(res, { ok: true, deletedId: row.id });
});

// POST /admin/demo/reset — 리허설용: 데모 DB 깨끗이 재시드 (superadmin 전용)
// contract note: API_SPEC에 없는 운영/리허설 보조 엔드포인트. 데이터 변형(추가)만 하며 계약 표면은 불변.
adminRouter.post('/demo/reset', requireSuperadmin, (_req, res) => {
  resetAndReseed();
  const counts = {
    members: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM members')!.n,
    children: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM children')!.n,
    coupons: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM coupons')!.n,
    apiLogs: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM godomall_api_logs')!.n,
    community: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM community_posts')!.n,
    library: queryGet<{ n: number }>("SELECT COUNT(*) AS n FROM contents WHERE kind='library'")!.n,
    news: queryGet<{ n: number }>("SELECT COUNT(*) AS n FROM contents WHERE kind='news'")!.n,
    events: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM events')!.n,
    surveys: queryGet<{ n: number }>('SELECT COUNT(*) AS n FROM surveys')!.n,
  };
  return ok(res, { reset: true, counts });
});
