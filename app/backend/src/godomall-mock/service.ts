// @TASK BE-GODOMALL - 고도몰 Mock 혜택 발급 (성공/실패/지연 주입)
// @SPEC docs/features/membership-demo/API_SPEC.md#고도몰-mock-외부-시뮬
import { benefitForOrder, type BenefitDef } from '../config.js';

export interface IssueRequest {
  memberId: string;
  childOrder: number;
  childrenCount: number;
  // 내부 플래그: retry 시 true → 실패 주입을 우회하고 성공시킨다.
  forceSuccess?: boolean;
}

export type IssueResult =
  | { httpStatus: 200; body: { ok: true; data: BenefitDef } }
  | { httpStatus: 504; body: { ok: false; error: { code: 'GODOMALL_TIMEOUT'; message: string } } };

// 결정적 실패 주입 규칙:
//   childOrder === 3 (셋째) 의 첫 호출은 504 timeout 으로 실패.
//   retry(forceSuccess=true) 시에는 성공.
export function computeIssue(req: IssueRequest): IssueResult {
  const shouldInjectFailure = req.childOrder === 3 && !req.forceSuccess;
  if (shouldInjectFailure) {
    return {
      httpStatus: 504,
      body: {
        ok: false,
        error: {
          code: 'GODOMALL_TIMEOUT',
          message: '고도몰 혜택 발급 API 응답 시간 초과(504). 잠시 후 재시도해 주세요.',
        },
      },
    };
  }
  const benefit = benefitForOrder(req.childOrder);
  return { httpStatus: 200, body: { ok: true, data: benefit } };
}
