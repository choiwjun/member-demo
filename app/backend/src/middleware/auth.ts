// @TASK BE-AUTH-MW - Bearer JWT validation + session lookup
// @SPEC docs/features/membership-demo/API_SPEC.md#auth
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';
import { db } from '../db/index.js';
import { fail } from '../util.js';
import type { MemberRow } from '../serializers.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      member?: MemberRow;
      token?: string;
      adminRole?: 'superadmin' | 'admin';
    }
  }
}

interface JwtPayload {
  sub: string; // member id
  email: string;
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return null;
  return h.slice('Bearer '.length).trim();
}

// Stateless JWT 인증: 토큰 서명 + 만료(exp, 12h)를 jwt.verify가 검증하고, 회원 존재만 확인한다.
// 세션 테이블 조회는 제거 — 서버리스(Vercel)는 인스턴스마다 /tmp DB가 분리되어 세션 행이
// 다른 인스턴스에 없으면 401(간헐적 로그아웃)이 발생하기 때문. 회원은 모든 인스턴스에 시드되므로
// 인스턴스에 무관하게 동작한다. (데모 단순화: 로그아웃은 클라이언트 토큰 폐기로 처리.)
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    return fail(res, 'NO_TOKEN', '인증 토큰이 없습니다.', 401);
  }
  const payload = verifyToken(token);
  if (!payload) {
    return fail(res, 'INVALID_TOKEN', '토큰이 유효하지 않거나 만료되었습니다.', 401);
  }
  const member = db
    .prepare('SELECT * FROM members WHERE id = ?')
    .get(payload.sub) as MemberRow | undefined;
  if (!member) {
    return fail(res, 'MEMBER_NOT_FOUND', '회원을 찾을 수 없습니다.', 401);
  }
  req.member = member;
  req.token = token;
  next();
}
