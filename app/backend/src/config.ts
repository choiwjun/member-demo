// @TASK BE-CONFIG - Demo constants (local sales demo only)
// @SPEC docs/features/membership-demo/API_SPEC.md#데모-공통-규약

// Hardcoded demo secret — acceptable for a local sales demo (per task rules).
export const JWT_SECRET = 'membership-demo-sso-secret-2026';
export const JWT_EXPIRES_IN = '12h';

export const PORT = 4000;
export const FRONTEND_ORIGIN = 'http://localhost:5173';

// Internal base URL the backend uses to call its own godomall mock over HTTP
// (so the "external" call shows up exactly like a real outbound request in logs).
export const SELF_BASE_URL = `http://localhost:${PORT}`;

// 자녀 순번 → 혜택 매핑 (API_SPEC: 첫째→웰컴기프트, 둘째→DTC 번들, 셋째→다자녀 프리미엄)
export type CouponType = 'welcome' | 'dtc_bundle' | 'multichild';

export interface BenefitDef {
  benefitCode: string;
  title: string;
  type: CouponType;
}

export const BENEFIT_BY_ORDER: Record<number, BenefitDef> = {
  1: { benefitCode: 'WELCOME_GIFT', title: '웰컴기프트', type: 'welcome' },
  2: { benefitCode: 'DTC_BUNDLE', title: 'DTC 전용관 번들쿠폰', type: 'dtc_bundle' },
  3: { benefitCode: 'MULTICHILD_PREMIUM', title: '다자녀 프리미엄 번들', type: 'multichild' },
};

// 4번째 이상도 다자녀 프리미엄으로 처리 (reasonable default).
export function benefitForOrder(order: number): BenefitDef {
  return BENEFIT_BY_ORDER[order] ?? BENEFIT_BY_ORDER[3];
}
