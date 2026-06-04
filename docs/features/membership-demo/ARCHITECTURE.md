# ARCHITECTURE — Membership Demo

> 발주사 사인오프용 "시스템 아키텍처 구성도 + DB/API 표면" 미리보기 겸 데모 구현 설계.
> 데모는 로컬 구동. 실제 운영 인프라(AWS)·실연동은 별도 제안서/문서로 커버.

## 1. 기술 스택

| 영역 | 선택 | 비고 |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite | 반응형(데스크톱+모바일), app-like 전환/모션 |
| Routing/State | React Router + 경량 상태관리(Context/Zustand) | |
| Backend | Node.js + TypeScript + Express | RESTful, 실제 구동하여 FE와 통신 |
| DB | **SQLite (Node 내장 `node:sqlite`)** | 데모 호스트 빌드 툴체인 불필요. 동일 SQLite 엔진. 운영 전환 시 PostgreSQL 권장. 시드 데이터 포함 |
| 고도몰 연동 | **Mock 모듈**(`/godomall-mock/*`) | 성공/실패/지연 응답 시뮬레이션. "외부 호출"이 로그에 보이도록 분리 |
| 인증 | Mock 소셜 로그인 + JWT 세션 토큰 | 동일 오리진 SPA에서 자사몰/멤버십이 같은 세션 공유 → SSO |

## 2. 시스템 구성도

```
┌──────────────────────────── Browser (반응형 웹) ────────────────────────────┐
│                                                                              │
│  ┌─────────────────┐   ┌─────────────────────┐   ┌────────────────────────┐ │
│  │ 자사몰 (고도몰    │   │ 멤버십 사이트         │   │ 어드민 백오피스         │ │
│  │ 시뮬레이션)       │   │ (소비자, app-like)   │   │ (role 기반)            │ │
│  │ - 로그인 상태표시 │   │ - 로그인/가입         │   │ - 가입 승인 큐(OCR)    │ │
│  │ - SSO 인디케이터  │   │ - 마이페이지/다자녀   │   │ - 회원/등급/다자녀 조회│ │
│  └─────────────────┘   │ - 쿠폰함/티어링       │   │ - ★API 모니터링+Retry │ │
│         ▲              │ - 커뮤니티/콘텐츠(Mock)│   └────────────────────────┘ │
│         │ SSO 세션 공유 └─────────────────────┘            ▲                  │
│         └───────────────────────┬──────────────────────────┘                 │
└─────────────────────────────────┼────────────────────────────────────────────┘
                                  │ REST (JWT)
                       ┌──────────▼───────────┐
                       │  Express API (TS)     │
                       │  /auth /members       │
                       │  /children /coupons   │
                       │  /admin/*             │
                       │  ┌──────────────────┐ │
                       │  │ 고도몰 Mock 모듈  │ │  ← 성공/실패/지연 주입
                       │  │ /godomall-mock/* │ │
                       │  └──────────────────┘ │
                       └──────────┬───────────┘
                                  │
                          ┌───────▼────────┐
                          │ SQLite (seed)  │
                          └────────────────┘
```

## 3. 클라이맥스 데이터 흐름 (REQ-CHILD-002 → REQ-ADMIN-004)

```
[멤버십] 마이페이지: 자녀 등록 (POST /members/:id/children)
   → API: 자녀 저장 + 자녀수 산정
   → API → 고도몰 Mock: POST /godomall-mock/benefits/issue  (자녀수별 혜택)
        · 정상: 200 + benefitCode  → coupons 테이블 적립 + api_logs(SUCCESS)
        · 주입 실패(3번째 자녀 등): timeout/500 → api_logs(FAILED), 쿠폰 미발급
   → [멤버십] 쿠폰함 갱신
[어드민] API 모니터링: api_logs 실시간 표시(성공 초록/실패 빨강)
   → 실패 건 [Retry] (POST /admin/api-logs/:id/retry)
        → 고도몰 Mock 재호출(이번엔 성공) → coupons 적립 + 로그 SUCCESS 전환
   → [멤버십] 쿠폰함에 혜택 반영 확인
```

## 4. 프로젝트 구조 (제안)

```
member-demo/                     # 기존 repo 루트 (워크플로우 문서 유지)
  app/                           # ← 데모 애플리케이션 (신규)
    frontend/                    # React + Vite + TS
      src/
        surfaces/                # godomall / membership / admin 3개 surface
        components/              # 공용 UI (app-like)
        features/                # auth, children, coupons, tier, community, admin...
        lib/                     # api client, session, mock helpers
    backend/                     # Express + TS
      src/
        routes/                  # auth, members, children, coupons, admin
        godomall-mock/           # 외부 고도몰 시뮬 (성공/실패/지연)
        db/                      # schema.sql, seed, better-sqlite3 setup
        services/                # 혜택 발급, 티어링 배치, 로그
    package.json                 # workspaces (frontend, backend) 또는 분리
  docs/features/membership-demo/ # 본 베이스라인 문서 (사인오프 산출물)
```

> `.agents/skills/`(설치된 스킬)는 `.gitignore` 처리됨. 데모 앱은 `app/` 하위에 격리.

## 5. 데이터 모델 (핵심 엔티티)

| 엔티티 | 핵심 필드 | 용도 |
|---|---|---|
| `members` | id, email, name, birth_date, gender, status(pending/active), grade, joined_via | 자사몰·멤버십 **공유 회원 DB** |
| `social_accounts` | id, member_id, provider(kakao/naver/google/apple), provider_uid | 소셜 로그인(Mock) |
| `sessions` | token(JWT), member_id, issued_at, expires_at | SSO 세션(양 surface 공유) |
| `signup_documents` | id, member_id, type, ocr_status(unrecognized), review_status(pending/approved/rejected) | OCR 수동 승인 큐 |
| `children` | id, member_id, name, birth_date, order_no(첫째/둘째/셋째) | 다자녀 등록 |
| `benefit_grants` | id, member_id, child_id, benefit_code, status | 자녀수별 원타임 혜택 |
| `coupons` | id, member_id, title, type(welcome/dtc_bundle), issued_at, source_log_id | 쿠폰함 |
| `godomall_api_logs` | id, endpoint, request, response, status(SUCCESS/FAILED), retried, created_at | ★API 모니터링 + Retry |
| `grade_history` | id, member_id, from_grade, to_grade, reason, created_at | 등급 변동 이력(배치) |
| `admin_users` | id, name, role(superadmin/admin) | role 기반 권한 |
| `community_posts` / `contents` / `events` | (Mock 시드) | 보기용 화면 |

## 6. API 표면 (주요 엔드포인트)

| 그룹 | 메서드 · 경로 | 설명 |
|---|---|---|
| Auth | `POST /auth/social/:provider` | Mock 소셜 로그인 → JWT 발급 |
| Auth | `POST /auth/signup` | 생년월일·성별 필수, 서류 제출 → 승인대기 |
| Auth | `GET /auth/session` | 토큰 검증(SSO 인디케이터, 양 surface 공유) |
| Members | `GET /members/:id` | 프로필/등급/자녀/쿠폰 요약 |
| Children | `POST /members/:id/children` | 자녀 등록 → 혜택 발급 트리거 |
| Coupons | `GET /members/:id/coupons` | 쿠폰함 |
| 고도몰 Mock | `POST /godomall-mock/benefits/issue` | 외부 혜택 발급 시뮬(성공/실패/지연) |
| Admin | `GET /admin/signup-queue` · `POST /admin/signup-queue/:id/approve|reject` | OCR 수동 승인 |
| Admin | `GET /admin/members` · `GET /admin/grade-history` · `GET /admin/children` | 통합 조회 |
| Admin | `GET /admin/api-logs` · `POST /admin/api-logs/:id/retry` | ★모니터링 + 재처리 |
| Admin | `POST /admin/tiering/run` | 등급 산정 배치 트리거(데모용) |

## 7. SSO 구현 방식 (데모)

동일 오리진 SPA. 백엔드가 발급한 JWT 세션 토큰을 자사몰·멤버십 두 surface가 공유 저장소(localStorage/쿠키)에서 함께 읽음 → 한쪽 로그인 시 다른 쪽 자동 인증. `GET /auth/session`으로 실제 토큰 유효성을 검증해 "SSO 토큰 유효" 인디케이터로 시각화(가짜 표시가 아닌 실제 검증 결과).

## 8. 실패 주입 & Retry (신뢰 포인트)

고도몰 Mock은 규칙 기반으로 실패를 주입(예: 특정 자녀 등록/특정 호출 = timeout 또는 500). 실패는 `godomall_api_logs(FAILED)`로 적재되고 쿠폰은 미발급. 어드민 Retry가 동일 요청을 재호출(재시도 시 성공 응답)하여 로그를 SUCCESS로 전환하고 쿠폰을 적립 → **실시간 통신·예외처리·복구 역량**을 한 화면에서 증명.

## 9. 2주 마일스톤

| 마일스톤 | 기간(목표) | 내용 |
|---|---|---|
| M1 스캐폴딩 + Auth/SSO | Day 1–3 | 모노레포 셋업, 공유 회원 DB, Mock 소셜 로그인, 가입(생년월일·성별·Fallback), **자사몰↔멤버십 SSO 분할뷰 동작** |
| M2 클라이맥스 스파인 | Day 4–7 | 다자녀 등록 → 고도몰 Mock 혜택 발급(성공/실패) → 쿠폰함 반영 |
| M3 어드민(하이라이트) | Day 8–11 | API 모니터링 + Retry, OCR 승인 큐, role 권한, 회원/등급/다자녀 조회 |
| M4 Mock 화면 + 폴리시 | Day 12–14 | 티어링 시각화·커뮤니티·라이브러리/뉴스·이벤트(Mock), app-like 폴리시(impeccable/design-auditor), 시연 리허설, 산출물(DB ERD·API 명세) 마감 |

## 10. 범위 밖

실제 고도몰/DB 연동·마이그레이션, 실제 OAuth/OCR AI, RN 앱 패키징·푸시, GA/세일즈포스, AWS 인프라. (제안 문서로 커버)
