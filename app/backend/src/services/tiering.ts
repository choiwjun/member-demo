// @TASK BE-TIERING - 활동기반 티어링 산정 (M5, 요구2)
// @SPEC docs/features/membership-demo/API_SPEC.md#활동기반-티어링-요구-2
// 활동점수(게시글·출석·이벤트·서베이) + 자녀수 가중으로 등급 산정.
// tiering/run · GET /members/me(progressDesc) · GET /admin/members 가 동일 규칙 공유.

export const GRADE_ORDER = ['BRONZE', 'SILVER', 'GOLD', 'VIP'] as const;
export type Grade = (typeof GRADE_ORDER)[number];

// 자녀 1명당 가중치 (활동점수에 가산).
export const CHILD_WEIGHT = 50;

// 등급별 진입 임계값 (티어 점수 = activityScore + childCount*CHILD_WEIGHT).
export const GRADE_THRESHOLD: Record<Grade, number> = {
  BRONZE: 0,
  SILVER: 120,
  GOLD: 350,
  VIP: 600,
};

export function tierScore(activityScore: number, childCount: number): number {
  return activityScore + childCount * CHILD_WEIGHT;
}

// 점수 → 목표 등급.
export function gradeForScore(score: number): Grade {
  if (score >= GRADE_THRESHOLD.VIP) return 'VIP';
  if (score >= GRADE_THRESHOLD.GOLD) return 'GOLD';
  if (score >= GRADE_THRESHOLD.SILVER) return 'SILVER';
  return 'BRONZE';
}

// 다음 등급까지 남은 점수 + 안내 문구 (GET /members/me tier.progressDesc).
export function tierProgress(
  currentGrade: string,
  activityScore: number,
  childCount: number
): { score: number; nextGrade: Grade | null; pointsToNext: number; progressDesc: string; progressPct: number } {
  const score = tierScore(activityScore, childCount);
  const idx = GRADE_ORDER.indexOf(currentGrade as Grade);
  const nextGrade = idx >= 0 && idx < GRADE_ORDER.length - 1 ? GRADE_ORDER[idx + 1] : null;

  if (!nextGrade) {
    return {
      score,
      nextGrade: null,
      pointsToNext: 0,
      progressDesc: '최고 등급(VIP)을 달성했어요',
      progressPct: 100,
    };
  }

  const nextThreshold = GRADE_THRESHOLD[nextGrade];
  const currentThreshold = GRADE_THRESHOLD[GRADE_ORDER[idx] as Grade] ?? 0;
  const pointsToNext = Math.max(0, nextThreshold - score);
  const span = Math.max(1, nextThreshold - currentThreshold);
  const progressPct = Math.min(100, Math.max(0, Math.round(((score - currentThreshold) / span) * 100)));
  const gradeLabel = nextGrade === 'SILVER' ? '실버' : nextGrade === 'GOLD' ? '골드' : nextGrade === 'VIP' ? 'VIP' : nextGrade;

  const progressDesc =
    pointsToNext > 0
      ? `활동 ${pointsToNext}점 더 모으면 ${gradeLabel} 등급이에요`
      : `${gradeLabel} 등급 승급 조건을 충족했어요`;

  return { score, nextGrade, pointsToNext, progressDesc, progressPct };
}
