// @TASK BE-MEMBERS - 마이페이지 / 자녀 등록(클라이맥스) / 쿠폰함
// @SPEC docs/features/membership-demo/API_SPEC.md#member--children--coupons-auth-본인--me
import { Router } from 'express';
import { db, queryAll, queryGet } from '../db/index.js';
import { ok, fail, id, nowIso } from '../util.js';
import { requireAuth } from '../middleware/auth.js';
import {
  memberView,
  childView,
  couponView,
  activityOf,
  type MemberRow,
  type ChildRow,
  type CouponRow,
} from '../serializers.js';
import { issueChildBenefit } from '../services/benefits.js';
import { tierProgress, gradeLabel, gradeBenefits } from '../services/tiering.js';

export const membersRouter = Router();

function childrenOf(memberId: string): ChildRow[] {
  return queryAll<ChildRow>(
    'SELECT * FROM children WHERE member_id = ? ORDER BY order_no ASC',
    memberId
  );
}

function couponsOf(memberId: string): CouponRow[] {
  return queryAll<CouponRow>(
    'SELECT * FROM coupons WHERE member_id = ? ORDER BY issued_at DESC',
    memberId
  );
}

// 등급 → 정적 티어 메타 (시각화용 기본값, 진행도는 활동기반으로 덮어씀)
const TIER_META: Record<string, { tier: number; label: string; next: string | null }> = {
  BRONZE: { tier: 1, label: 'BRONZE', next: 'SILVER' },
  SILVER: { tier: 2, label: 'SILVER', next: 'GOLD' },
  GOLD: { tier: 3, label: 'GOLD', next: 'VIP' },
  VIP: { tier: 4, label: 'VIP', next: null },
};

// 활동기반 티어 객체 구성 (M5, 요구2) — 프론트 TierInfo 형태에 맞춤.
// 노출 키: current, currentLabel, next, nextLabel, progressPct, progressDesc, benefits
// (기존 키 tier/label/next/progress/activityScore/... 도 additive 로 유지)
function buildTier(member: MemberRow, childCount: number) {
  const base = TIER_META[member.grade] ?? TIER_META.BRONZE;
  const { activity, activityScore } = activityOf(member);
  const prog = tierProgress(member.grade, activityScore, childCount);
  return {
    // ── 기존(하위호환) 필드: tier, label, (base.next는 아래 명시값으로 덮어씀) ──
    ...base,
    progress: prog.progressPct,
    activityScore,
    activity,
    tierScore: prog.score,
    nextGrade: prog.nextGrade,
    pointsToNext: prog.pointsToNext,
    // ── 프론트 TierInfo 계약(명시 — 항상 우선) ──
    current: member.grade,
    currentLabel: gradeLabel(member.grade),
    next: prog.nextGrade,
    nextLabel: prog.nextGrade ? gradeLabel(prog.nextGrade) : null,
    progressPct: prog.progressPct,
    progressDesc: prog.progressDesc,
    benefits: gradeBenefits(member.grade),
  };
}

// GET /members/me — 프로필/자녀/쿠폰/등급/티어 요약
membersRouter.get('/me', requireAuth, (req, res) => {
  const member = req.member!;
  const childRows = childrenOf(member.id);
  const children = childRows.map(childView);
  const coupons = couponsOf(member.id).map(couponView);
  const tier = buildTier(member, childRows.length);
  return ok(res, {
    member: memberView(member),
    children,
    coupons,
    grade: member.grade,
    tier,
  });
});

// GET /members/me/children
membersRouter.get('/me/children', requireAuth, (req, res) => {
  const children = childrenOf(req.member!.id).map(childView);
  return ok(res, { children });
});

// GET /members/me/coupons
membersRouter.get('/me/coupons', requireAuth, (req, res) => {
  const coupons = couponsOf(req.member!.id).map(couponView);
  return ok(res, { coupons });
});

// ★ POST /members/me/children — 자녀 저장 → childOrder 산정 → 고도몰 혜택 발급
membersRouter.post('/me/children', requireAuth, async (req, res) => {
  const member = req.member!;
  const { name, birthDate } = req.body ?? {};
  if (!name) {
    return fail(res, 'MISSING_FIELDS', 'name은 필수입니다.', 400);
  }

  // childOrder = 기존 자녀수 + 1
  const existing = childrenOf(member.id);
  const childOrder = existing.length + 1;
  const childrenCount = childOrder;

  const childId = id('ch');
  const ts = nowIso();
  db.prepare(
    `INSERT INTO children (id, member_id, name, birth_date, order_no, created_at)
     VALUES (?,?,?,?,?,?)`
  ).run(childId, member.id, String(name), birthDate ? String(birthDate) : null, childOrder, ts);

  // 백엔드 → 고도몰 Mock 혜택 발급 (셋째 첫 호출은 실패 주입)
  const outcome = await issueChildBenefit({
    memberId: member.id,
    childId,
    childOrder,
    childrenCount,
  });

  const child = childView(queryGet<ChildRow>('SELECT * FROM children WHERE id = ?', childId)!);
  const coupons = couponsOf(member.id).map(couponView);

  return ok(res, {
    child,
    grant: {
      status: outcome.status,
      benefitCode: outcome.benefitCode,
      title: outcome.title,
      logId: outcome.logId,
    },
    coupons,
  });
});

// Reference (ARCHITECTURE §6 표면): GET /members/:id 요약. /me 와 동일 형태.
// 데모 보안: 본인만 조회 허용.
membersRouter.get('/:id', requireAuth, (req, res) => {
  if (req.params.id !== req.member!.id && req.params.id !== 'me') {
    return fail(res, 'FORBIDDEN', '본인 정보만 조회할 수 있습니다.', 403);
  }
  const member = queryGet<MemberRow>('SELECT * FROM members WHERE id = ?', req.member!.id)!;
  const childRows = childrenOf(member.id);
  const children = childRows.map(childView);
  const coupons = couponsOf(member.id).map(couponView);
  const tier = buildTier(member, childRows.length);
  return ok(res, { member: memberView(member), children, coupons, grade: member.grade, tier });
});
