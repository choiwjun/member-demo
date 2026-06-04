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

// 토큰 유효성 + 세션 활성 + 회원 존재를 모두 검증한다 (SSO 인디케이터가 신뢰할 수 있도록).
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    return fail(res, 'NO_TOKEN', '인증 토큰이 없습니다.', 401);
  }
  const payload = verifyToken(token);
  if (!payload) {
    return fail(res, 'INVALID_TOKEN', '토큰이 유효하지 않습니다.', 401);
  }
  const session = db
    .prepare('SELECT * FROM sessions WHERE token = ? AND revoked = 0')
    .get(token) as { expires_at: string } | undefined;
  if (!session) {
    return fail(res, 'SESSION_EXPIRED', '세션이 만료되었거나 로그아웃되었습니다.', 401);
  }
  if (new Date(session.expires_at).getTime() < Date.now()) {
    return fail(res, 'SESSION_EXPIRED', '세션이 만료되었습니다.', 401);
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
