// @TASK BE-ADMIN-MW - role 기반 권한 (X-Admin-Role 헤더 토글)
// @SPEC docs/features/membership-demo/API_SPEC.md#admin
import type { Request, Response, NextFunction } from 'express';
import { fail } from '../util.js';

export type AdminRole = 'superadmin' | 'admin';

// 데모용: 실제 인증 대신 X-Admin-Role 헤더로 역할 전환. 기본값 admin.
export function adminRole(req: Request, _res: Response, next: NextFunction) {
  const raw = (req.headers['x-admin-role'] as string | undefined)?.toLowerCase();
  req.adminRole = raw === 'superadmin' ? 'superadmin' : 'admin';
  next();
}

// superadmin 전용 메뉴 가드.
export function requireSuperadmin(req: Request, res: Response, next: NextFunction) {
  if (req.adminRole !== 'superadmin') {
    return fail(res, 'FORBIDDEN', '최고관리자 권한이 필요합니다.', 403);
  }
  next();
}
