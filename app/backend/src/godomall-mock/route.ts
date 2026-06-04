// @TASK BE-GODOMALL-ROUTE - /godomall-mock/* 노출 (외부 호출 가시화)
// @SPEC docs/features/membership-demo/API_SPEC.md#post-godomall-mockbenefitsissue
import { Router } from 'express';
import { computeIssue } from './service.js';
import { delay, feelDelayMs } from '../util.js';

export const godomallRouter = Router();

// 외부 고도몰 혜택 발급 시뮬레이션 엔드포인트.
// 백엔드 children 서비스가 이 라우트를 HTTP로 호출 → 로그/네트워크 탭에 외부 호출처럼 보인다.
// req: { memberId, childOrder, childrenCount, forceSuccess? }
godomallRouter.post('/benefits/issue', async (req, res) => {
  const { memberId, childOrder, childrenCount, forceSuccess } = req.body ?? {};

  // 체감용 지연 (300–600ms).
  await delay(feelDelayMs());

  const result = computeIssue({
    memberId,
    childOrder: Number(childOrder),
    childrenCount: Number(childrenCount),
    forceSuccess: !!forceSuccess,
  });

  return res.status(result.httpStatus).json(result.body);
});
