// @TASK BE-BENEFITS - 혜택 발급 오케스트레이션 (고도몰 호출 + 로그 + 쿠폰/grant)
// @SPEC docs/features/membership-demo/ARCHITECTURE.md#3-클라이맥스-데이터-흐름
import { db } from '../db/index.js';
import { id, nowIso } from '../util.js';
import { SELF_BASE_URL, benefitForOrder } from '../config.js';

const GODOMALL_ENDPOINT = '/godomall-mock/benefits/issue';

interface IssueParams {
  memberId: string;
  childId: string | null;
  childOrder: number;
  childrenCount: number;
  forceSuccess?: boolean;
}

export interface IssueOutcome {
  status: 'SUCCESS' | 'FAILED';
  logId: string;
  benefitCode?: string;
  title?: string;
  couponId?: string;
}

// 고도몰 Mock을 HTTP로 호출하고 결과를 로그/쿠폰/grant에 반영한다.
// 호출의 request/response 원문을 godomall_api_logs에 그대로 적재한다.
export async function issueChildBenefit(params: IssueParams): Promise<IssueOutcome> {
  const { memberId, childId, childOrder, childrenCount, forceSuccess } = params;
  const requestBody = { memberId, childOrder, childrenCount, ...(forceSuccess ? { forceSuccess: true } : {}) };

  let httpStatus = 500;
  let responseBody: unknown;
  try {
    const r = await fetch(`${SELF_BASE_URL}${GODOMALL_ENDPOINT}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    httpStatus = r.status;
    responseBody = await r.json();
  } catch (err) {
    responseBody = {
      ok: false,
      error: { code: 'GODOMALL_UNREACHABLE', message: String(err) },
    };
  }

  const success = httpStatus === 200 && (responseBody as { ok?: boolean })?.ok === true;
  const logId = id('log');
  const ts = nowIso();

  db.prepare(
    `INSERT INTO godomall_api_logs
       (id, endpoint, member_id, request, response, status, retried, child_id, child_order, children_count, created_at)
     VALUES (@id,@endpoint,@memberId,@request,@response,@status,0,@childId,@childOrder,@childrenCount,@ts)`
  ).run({
    id: logId,
    endpoint: GODOMALL_ENDPOINT,
    memberId,
    request: JSON.stringify(requestBody),
    response: JSON.stringify(responseBody),
    status: success ? 'SUCCESS' : 'FAILED',
    childId,
    childOrder,
    childrenCount,
    ts,
  });

  if (!success) {
    // 실패 → grant FAILED 기록, 쿠폰 미발급.
    db.prepare(
      `INSERT INTO benefit_grants (id, member_id, child_id, benefit_code, status, log_id, created_at)
       VALUES (@id,@memberId,@childId,@code,'FAILED',@logId,@ts)`
    ).run({
      id: id('grant'),
      memberId,
      childId,
      code: benefitForOrder(childOrder).benefitCode,
      logId,
      ts,
    });
    return { status: 'FAILED', logId };
  }

  // 성공 → grant + 쿠폰 발급.
  const data = (responseBody as { data: { benefitCode: string; title: string; type: string } }).data;
  db.prepare(
    `INSERT INTO benefit_grants (id, member_id, child_id, benefit_code, status, log_id, created_at)
     VALUES (@id,@memberId,@childId,@code,'SUCCESS',@logId,@ts)`
  ).run({ id: id('grant'), memberId, childId, code: data.benefitCode, logId, ts });

  const couponId = id('cpn');
  db.prepare(
    `INSERT INTO coupons (id, member_id, title, type, status, issued_at, source_log_id)
     VALUES (@id,@memberId,@title,@type,'active',@ts,@logId)`
  ).run({ id: couponId, memberId, title: data.title, type: data.type, logId, ts });

  return { status: 'SUCCESS', logId, benefitCode: data.benefitCode, title: data.title, couponId };
}
