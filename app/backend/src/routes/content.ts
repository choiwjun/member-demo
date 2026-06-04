// @TASK BE-CONTENT - Mock 콘텐츠 조회 (커뮤니티/라이브러리/뉴스/이벤트)
// @SPEC docs/features/membership-demo/API_SPEC.md#mock-데이터-조회
// 프론트 계약(app/frontend/src/lib/api.ts contentApi)과 1:1 정렬된 fixtures 제공.
import { Router } from 'express';
import { ok } from '../util.js';
import { communityPosts, libraryItems, newsArticles, events } from '../content-fixtures.js';

export const contentRouter = Router();

// GET /content/community → { posts }
contentRouter.get('/community', (_req, res) => ok(res, { posts: communityPosts }));

// GET /content/library → { items }
contentRouter.get('/library', (_req, res) => ok(res, { items: libraryItems }));

// GET /content/news → { articles }
contentRouter.get('/news', (_req, res) => ok(res, { articles: newsArticles }));

// GET /content/events → { events }
contentRouter.get('/events', (_req, res) => ok(res, { events }));
