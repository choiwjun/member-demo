// @TASK BE-UTIL - Response envelope + helpers
// @SPEC docs/features/membership-demo/API_SPEC.md#데모-공통-규약
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';

export function ok(res: Response, data: unknown, httpStatus = 200) {
  return res.status(httpStatus).json({ ok: true, data });
}

export function fail(
  res: Response,
  code: string,
  message: string,
  httpStatus = 400
) {
  return res.status(httpStatus).json({ ok: false, error: { code, message } });
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function id(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

export function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// 체감용 지연 (300–600ms, 결정적이지 않아도 됨 — 데모 연출)
export function feelDelayMs(): number {
  return 300 + Math.floor(Math.random() * 300);
}
