// @TASK BE-DB - SQLite connection + schema bootstrap (node:sqlite built-in)
// @SPEC docs/features/membership-demo/ARCHITECTURE.md#5-데이터-모델-핵심-엔티티
// NOTE (contract): ARCHITECTURE specifies better-sqlite3, but the demo host lacks a
// C++ build toolchain so the native module cannot compile. We use Node 24's built-in
// `node:sqlite` (DatabaseSync) instead — same SQLite engine, same synchronous
// prepare/get/all/run API, zero native build. Drop-in compatible for this demo.
import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCHEMA_SQL } from './schema.js';

// Vercel 번들에서 import.meta.url 이 불안정할 수 있어 로컬에서만 계산 (DATA_DIR 로컬 분기에서만 사용).
const __dirname = process.env.VERCEL ? '' : dirname(fileURLToPath(import.meta.url));

// Local: app/backend/data/demo.sqlite ; Vercel(serverless): /tmp (writable, ephemeral)
const DATA_DIR = process.env.VERCEL ? '/tmp/membership-demo' : join(__dirname, '..', '..', 'data');
const DB_PATH = join(DATA_DIR, 'demo.sqlite');

if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true });
}

const isFreshDb = !existsSync(DB_PATH);

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Apply schema (idempotent — CREATE TABLE IF NOT EXISTS).
db.exec(SCHEMA_SQL);

export const dbInfo = { path: DB_PATH, isFreshDb };

// node:sqlite returns Record<string, SQLOutputValue> rows. These thin generic
// helpers cast through `unknown` so route code can use typed row interfaces
// without sprinkling `as unknown as T` everywhere.
type Param = string | number | bigint | null | Uint8Array;

export function queryAll<T>(sql: string, ...params: Param[]): T[] {
  return db.prepare(sql).all(...params) as unknown as T[];
}

export function queryGet<T>(sql: string, ...params: Param[]): T | undefined {
  return db.prepare(sql).get(...params) as unknown as T | undefined;
}

// better-sqlite3 has db.transaction(fn); node:sqlite does not.
// Small wrapper: run fn inside BEGIN/COMMIT, ROLLBACK on throw.
export function runInTransaction<T>(fn: () => T): T {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      /* ignore rollback failure */
    }
    throw err;
  }
}
