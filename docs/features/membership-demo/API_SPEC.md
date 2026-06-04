# API SPEC — Membership Demo (공유 계약 / Contract)

> 백엔드·프론트가 **동시 병렬 개발**하기 위한 단일 계약. 양측은 이 문서의 경로·요청/응답 형태·규칙을 그대로 따른다.
> 발주사 [필수] 산출물 'API 명세서' 미리보기 겸용.

## 데모 공통 규약

- Backend: `http://localhost:4000` · Frontend(Vite): `http://localhost:5173`(점유 시 5174 등으로 드리프트) · **CORS는 로컬 모든 포트 허용**(`/^http:\/\/(localhost|127\.0\.0\.1):\d+$/` — 포트 브리틀니스 제거).
- 인증: `Authorization: Bearer <JWT>`. 프론트는 토큰을 `localStorage["demo_sso_token"]` 에 저장 → **자사몰/멤버십 두 surface가 동일 키를 읽어 SSO 공유**.
- 모든 응답: `{ ok: true, data: ... }` 또는 `{ ok: false, error: { code, message } }`.
- 시드 회원(5명, m1~m5):
  - `m1` 김지은 — profile 완성, status=active, grade=SILVER, 자녀 1명(첫째). **kakao 로그인 = 정상 로그인 데모**.
  - `m2` 박서준 — status=pending(OCR 서류 unrecognized) → 어드민 승인 큐. **naver 로그인 매핑**.
  - `m3` — profile 미완성(birthDate/gender=null). **apple 로그인 = Fallback UI 데모**(생년월일·성별 수집).
  - `m4` — status=active, grade=SILVER, 자녀 2명. **google 로그인 매핑**. 회원목록/티어링 데모용.
  - `m5` — grade=GOLD, 자녀 3명 + 쿠폰. 티어링 승급(GOLD→VIP) 데모용.
- **소셜 provider→회원 매핑(결정적)**: kakao→m1, apple→m3(fallback), google→m4, naver→m2(pending).
- 시드 관리자: `superadmin`(최고관리자), `admin`(관리자).
- **혜택 매핑**: 첫째→`웰컴기프트`, 둘째→`DTC 전용관 번들쿠폰`, 셋째→`다자녀 프리미엄 번들`.
- **실패 주입 규칙(결정적)**: 고도몰 Mock은 `childOrder === 3`(셋째) 등록 시 **첫 호출 실패**(504 timeout) → 쿠폰 미발급 + 로그 FAILED. 어드민 **Retry 시 성공**으로 전환 + 쿠폰 발급. (그 외는 성공, 체감용 300–600ms 지연 허용)

## Auth

### `POST /auth/social/:provider`  (provider = kakao|naver|google|apple)
- req: `{}`
- res: `{ ok, data: { token, member, profileComplete: boolean } }`
- 데모: provider별 시드 회원 세션 발급(위 매핑). `profileComplete=false`(apple→m3)면 프론트가 생년월일·성별 수집 Fallback UI 표시.

### `POST /auth/signup`
- req: `{ provider, email, name, birthDate(YYYY-MM-DD), gender('M'|'F'), document?: { type } }`
- res: `{ ok, data: { token, member } }`  (member.status='pending', 서류 제출 시 어드민 큐 등록)

### `POST /auth/profile`  (auth 필요 — Fallback 보완)
- req: `{ birthDate, gender }`
- res: `{ ok, data: { member } }`  (profileComplete=true)

### `GET /auth/session`  (auth)
- res: `{ ok, data: { valid: true, member } }`  ← **SSO 인디케이터**가 호출해 실제 토큰 유효성 검증

### `POST /auth/logout` (auth) → `{ ok, data: { } }`

### Member 객체
```
{ id, email, name, birthDate|null, gender|null, status('pending'|'active'),
  grade('BRONZE'|'SILVER'|'GOLD'|'VIP'), profileComplete, joinedVia }
```

## Member / Children / Coupons (auth, 본인 = me)

### `GET /members/me` → `{ ok, data: { member, children[], coupons[], grade, tier } }`

### `POST /members/me/children`
- req: `{ name, birthDate }`
- 동작: 자녀 저장 → `childOrder` 산정 → 백엔드가 고도몰 Mock 혜택 발급 호출.
- res: `{ ok, data: { child, grant: { status:'SUCCESS'|'FAILED', benefitCode?, title?, logId }, coupons } }`
- child: `{ id, name, birthDate, childOrder }`

### `GET /members/me/children` → `{ ok, data: { children[] } }`
### `GET /members/me/coupons` → `{ ok, data: { coupons[] } }`
- coupon: `{ id, title, type('welcome'|'dtc_bundle'|'multichild'), status('active'), issuedAt, sourceLogId }`

## 고도몰 Mock (외부 시뮬 — 백엔드 service가 호출, 가시성 위해 라우트 노출)

### `POST /godomall-mock/benefits/issue`
- req: `{ memberId, childOrder, childrenCount }`
- 성공: `200 { ok, data: { benefitCode, title, type } }`
- 실패(셋째 첫 호출): `504 { ok:false, error:{ code:'GODOMALL_TIMEOUT', message } }`
- 모든 호출은 `godomall_api_logs`에 적재(SUCCESS/FAILED, request/response 원문).

## Admin

- 권한: 데모용 — `X-Admin-Role: superadmin|admin` 헤더로 역할 전환(프론트 토글). 일부 메뉴는 superadmin 전용.

### `GET /admin/api-logs` → `{ ok, data: { logs[] } }`  ★모니터링
- log: `{ id, endpoint, status('SUCCESS'|'FAILED'), memberId, request, response, retried, createdAt }`
### `POST /admin/api-logs/:id/retry` → `{ ok, data: { log, coupon? } }`  ★재처리(성공 전환+쿠폰)
### `GET /admin/signup-queue` → `{ ok, data: { queue[] } }`  (status=pending + 서류)
### `POST /admin/signup-queue/:id/approve` → `{ ok, data: { member } }` (status=active)
### `POST /admin/signup-queue/:id/reject` → `{ ok, data: { member } }`
### `GET /admin/members` → `{ ok, data: { members[] } }` (superadmin 전용 컬럼 일부)
### `GET /admin/grade-history` → `{ ok, data: { history[] } }`
### `GET /admin/children` → `{ ok, data: { rows[] } }` (다자녀 등록 현황)
### `POST /admin/tiering/run` → `{ ok, data: { updated[] } }` (등급 산정 배치 데모, grade_history 적재)
### `POST /admin/demo/reset` → `{ ok, data: { counts } }` (superadmin 전용 — 데모 DB 깨끗이 재시드, 리허설용. ※계약 외 데모 보조 엔드포인트)

## Mock 데이터 조회 (M4, 보기용 — 래퍼 키·필드 고정)

> 콘텐츠는 큐레이션 fixtures(`app/backend/src/content-fixtures.ts`)로 제공. 프론트 `contentApi`와 1:1 정렬. (래퍼 키가 엔드포인트마다 다르므로 주의.)

### `GET /content/community` → `{ ok, data: { posts[] } }`
- post: `{ id, type('user'|'expert'), category, title, body, author, authorRole?, likes, comments, shares, replies?, grade?(등급 잠금), weekTag?, createdAt }`

### `GET /content/library` → `{ ok, data: { items[] } }`
- item: `{ id, lifecycle('prep'|'pregnancy'|'parenting'), lifecycleLabel, category, title, summary, author, readMinutes, imageEmoji, createdAt }`

### `GET /content/news` → `{ ok, data: { articles[] } }`
- article: `{ id, type('notice'|'news'), title, summary, createdAt }`

### `GET /content/events` → `{ ok, data: { events[] } }`
- event: `{ id, title, status('recruiting'|'applied'|'winner'|'review'), statusLabel, description, startDate, endDate, imageEmoji, participants? }`

## 갭 보완 (원 요구 6·2·1 반영) — M5

### 활동기반 티어링 (요구 2)
- member에 `activityScore`(게시글·출석·이벤트참여·서베이 활동 합산) + `activity: { posts, attendance, events, surveys }` 추가.
- `GET /members/me` tier에 활동기반 진행도 반영(`progressDesc`에 "활동 N점 더 모으면 GOLD" 류).
- `GET /admin/members` 항목에 `activityScore`, `activity` 포함.
- `POST /admin/tiering/run` → **활동점수(+자녀수 가중)** 기준으로 등급 산정, `grade_history.reason`에 산정 근거(예: "활동 320점·자녀 2명 → GOLD").

### OCR 자동/수동 구분 (요구 1)
- `signup_documents.ocrStatus`: `'recognized'`(Gemini 자동인식 성공) | `'unrecognized'`(인식 불가 → 수동).
- `GET /admin/signup-queue` 항목에 `ocrStatus`, `ocrConfidence?`, `docType` 포함. recognized = "AI 자동인식 ✓", unrecognized = "수동 확인 필요". 둘 다 승인/반려 가능(자동인식도 운영자 최종 확인).

### 이벤트·서베이 운영 관리 (요구 6, 어드민)
- `GET /admin/events` → `{ events[] }` event: `{ id, title, type('invite'|'class'|'ambassador'|'copromotion'|'survey'), status('recruiting'|'applying'|'announced'|'closed'|'review'), statusLabel, applicants, winners, period, createdAt }`
- `POST /admin/events` (생성) · `PATCH /admin/events/:id` (status 전환/당첨 발표) → `{ event }`
- `GET /admin/events/:id/applicants` → `{ applicants[] }` (신청자/당첨자 목록)
- `GET /admin/surveys` → `{ surveys[] }` survey: `{ id, title, status, responses, createdAt }` · `GET /admin/surveys/:id/results` → `{ summary }`

### 콘텐츠(라이브러리/뉴스) 관리 (요구 6, 어드민 CMS)
- `GET /admin/contents?kind=library|news` → `{ contents[] }`
- `POST /admin/contents` (업로드) · `PATCH /admin/contents/:id` · `DELETE /admin/contents/:id` → `{ content }` / `{ ok }`

> 모두 데모용 Mock 저장(인메모리/시드)로 충분. 운영자 화면에서 상태 전환·당첨 발표·업로드가 "동작하는 것처럼" 보이면 됨.
