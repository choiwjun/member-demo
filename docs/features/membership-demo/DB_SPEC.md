# DB 설계서 (ERD + 테이블 명세)

> **스냅샷 기준**: `app/backend/src/db/schema.sql` (2026-06-04)  
> **데모 범위**: 공유 회원 DB(자사몰 + 멤버십), SSO 세션, 다자녀 혜택 발급, OCR 수동 승인, 고도몰 API 모니터링 + Retry  
> **DB 엔진**: SQLite 3 (Node 내장 `node:sqlite` / DatabaseSync, 로컬 개발용 — 빌드 툴체인 불필요). 운영 전환 시 PostgreSQL 권장(§6.3).

---

## 1. 개요

본 데이터베이스는 **멤버십 데모 시스템**의 핵심 데이터 계층을 정의합니다. 주요 지원 범위는 다음과 같습니다:

1. **공유 회원 DB**: 자사몰(고도몰 시뮬레이션)과 멤버십 웹사이트가 동일한 회원 기록을 공유하여 가입·프로필·등급을 통합 관리
2. **SSO 세션**: JWT 토큰 기반 세션으로 양 surface(자사몰/멤버십)가 동일한 로그인 상태를 유지
3. **다자녀 등록 & 혜택 발급**: 회원이 자녀를 등록하면 자녀수별 원타임 혜택(쿠폰)을 고도몰 API를 통해 발급받으며, 이 과정 전체를 로깅
4. **OCR 서류 승인**: 신규 가입자의 가족관계증명서 등을 수동 검토하는 승인 큐 관리
5. **어드민 모니터링**: 고도몰 API 호출 이력을 실시간 조회하고 실패 건에 대해 재처리(Retry) 실행, 회원/등급/자녀 통합 조회

**범위 밖**: 실제 고도몰 DB 공유, 고도몰 Open API 실 연동, 데이터 마이그레이션은 별도 운영 전환 문서에서 다룹니다.

---

## 2. ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    MEMBERS ||--o{ SOCIAL_ACCOUNTS : registers
    MEMBERS ||--o{ SESSIONS : maintains
    MEMBERS ||--o{ SIGNUP_DOCUMENTS : submits
    MEMBERS ||--o{ CHILDREN : has
    MEMBERS ||--o{ BENEFIT_GRANTS : receives
    MEMBERS ||--o{ COUPONS : holds
    MEMBERS ||--o{ GODOMALL_API_LOGS : triggers
    MEMBERS ||--o{ GRADE_HISTORY : tracks
    
    CHILDREN ||--o{ BENEFIT_GRANTS : referenced_by
    
    GODOMALL_API_LOGS ||--o{ BENEFIT_GRANTS : logs_for
    GODOMALL_API_LOGS ||--o{ COUPONS : sources

    ADMIN_USERS : user_id PK
    ADMIN_USERS : name
    ADMIN_USERS : role

    COMMUNITY_POSTS : id PK
    COMMUNITY_POSTS : category
    COMMUNITY_POSTS : title
    COMMUNITY_POSTS : author
    COMMUNITY_POSTS : is_expert
    
    CONTENTS : id PK
    CONTENTS : kind
    CONTENTS : title
    
    EVENTS : id PK
    EVENTS : title
    
    MEMBERS : id PK
    MEMBERS : email UK
    MEMBERS : name
    MEMBERS : status
    MEMBERS : grade
    MEMBERS : joined_via
    
    SOCIAL_ACCOUNTS : id PK
    SOCIAL_ACCOUNTS : member_id FK
    SOCIAL_ACCOUNTS : provider
    
    SESSIONS : token PK
    SESSIONS : member_id FK
    SESSIONS : expires_at
    
    SIGNUP_DOCUMENTS : id PK
    SIGNUP_DOCUMENTS : member_id FK
    SIGNUP_DOCUMENTS : ocr_status
    SIGNUP_DOCUMENTS : review_status
    
    CHILDREN : id PK
    CHILDREN : member_id FK
    CHILDREN : order_no
    
    BENEFIT_GRANTS : id PK
    BENEFIT_GRANTS : member_id FK
    BENEFIT_GRANTS : child_id FK
    BENEFIT_GRANTS : status
    
    COUPONS : id PK
    COUPONS : member_id FK
    COUPONS : type
    COUPONS : status
    
    GODOMALL_API_LOGS : id PK
    GODOMALL_API_LOGS : member_id FK
    GODOMALL_API_LOGS : endpoint
    GODOMALL_API_LOGS : status
    
    GRADE_HISTORY : id PK
    GRADE_HISTORY : member_id FK
    GRADE_HISTORY : from_grade
    GRADE_HISTORY : to_grade
```

---

## 3. 테이블별 명세

### 3.1 members (공유 회원 DB)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 회원 고유ID (UUID 등 시스템에서 생성) |
| `email` | TEXT | UK, NN | 이메일 (고유, 중복 금지) |
| `name` | TEXT | NN | 회원명 |
| `birth_date` | TEXT | - | 생년월일 (YYYY-MM-DD 형식 또는 NULL) |
| `gender` | TEXT | - | 성별 ('M' = 남, 'F' = 여, NULL = 미입력) |
| `status` | TEXT | NN, DEFAULT | 회원 상태 (기본값: 'pending') |
| `grade` | TEXT | NN, DEFAULT | 등급 (기본값: 'BRONZE') |
| `joined_via` | TEXT | - | 가입 경로 (kakao, naver, google, apple, email 등) |
| `created_at` | TEXT | NN | 가입 일시 (ISO-8601) |

**상태값 (status)**:
- `pending`: 가입 신청 후 OCR 승인 대기 중
- `active`: 승인 완료 및 활성 회원

**등급값 (grade)**:
- `BRONZE`: 기본 등급
- `SILVER`: 자녀 1명 등록 후 상향
- `GOLD`: 자녀 2명 등록 후 상향
- `VIP`: 자녀 3명 이상 등록 후 상향 (또는 별도 배치 로직)

---

### 3.2 social_accounts (소셜 로그인)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 소셜 계정 고유ID |
| `member_id` | TEXT | NN, FK | 연결된 회원 ID (members.id) |
| `provider` | TEXT | NN | 로그인 제공자 (kakao, naver, google, apple) |
| `provider_uid` | TEXT | NN | 제공자별 사용자 고유ID (소셜 프로필 ID) |
| `created_at` | TEXT | NN | 연결 일시 (ISO-8601) |

**FK 관계**: `member_id` → `members.id` (CASCADE)

---

### 3.3 sessions (SSO 세션 토큰)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `token` | TEXT | PK | JWT 토큰 문자열 |
| `member_id` | TEXT | NN, FK | 토큰 소유 회원 ID |
| `issued_at` | TEXT | NN | 발급 일시 (ISO-8601) |
| `expires_at` | TEXT | NN | 만료 일시 (ISO-8601) |
| `revoked` | INTEGER | NN, DEFAULT | 폐기 여부 (0 = 활성, 1 = 폐기됨) |

**FK 관계**: `member_id` → `members.id` (CASCADE)

**사용 시나리오**: 
- 로그인 성공 시 JWT 토큰 발급 → 이 행 삽입
- 자사몰/멤버십 두 surface가 동일 토큰을 공유(SSO)
- 로그아웃 시 `revoked = 1`로 업데이트 또는 행 삭제

---

### 3.4 signup_documents (OCR 서류 제출)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 서류 기록 고유ID |
| `member_id` | TEXT | NN, FK | 제출자 회원 ID |
| `type` | TEXT | NN | 서류 유형 (예: "가족관계증명서", "혼인관계증명서" 등) |
| `ocr_status` | TEXT | NN, DEFAULT | OCR 인식 상태 (기본값: 'unrecognized') |
| `review_status` | TEXT | NN, DEFAULT | 관리자 검토 상태 (기본값: 'pending') |
| `created_at` | TEXT | NN | 제출 일시 (ISO-8601) |

**FK 관계**: `member_id` → `members.id` (CASCADE)

**OCR 상태값 (ocr_status)**:
- `unrecognized`: AI 인식 실패 또는 미실행 (데모는 Mock)
- `recognized`: AI 인식 성공 (데모는 Mock)

**검토 상태값 (review_status)**:
- `pending`: 관리자 승인 대기 중
- `approved`: 승인 완료 (회원 status = 'active'로 전환)
- `rejected`: 반려 (회원이 재제출 요청)

---

### 3.5 children (다자녀 등록)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 자녀 고유ID |
| `member_id` | TEXT | NN, FK | 부모 회원 ID |
| `name` | TEXT | NN | 자녀명 |
| `birth_date` | TEXT | - | 자녀 생년월일 (YYYY-MM-DD 또는 NULL) |
| `order_no` | INTEGER | NN | 자녀 순서 (1 = 첫째, 2 = 둘째, 3 = 셋째, ...) |
| `created_at` | TEXT | NN | 등록 일시 (ISO-8601) |

**FK 관계**: `member_id` → `members.id` (CASCADE)

**비즈니스 로직**:
- 자녀 등록 시마다 부모 members.grade 상향(배치 또는 즉시) 고려
- `order_no`는 고도몰 API 호출 시 혜택 유형 판정에 사용

---

### 3.6 benefit_grants (자녀수별 혜택 발급 기록)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 혜택 발급 기록 ID |
| `member_id` | TEXT | NN, FK | 혜택받은 회원 ID |
| `child_id` | TEXT | - , FK | 대상 자녀 ID (NULL 가능 = 웰컴기프트 같은 회원 단위 혜택) |
| `benefit_code` | TEXT | NN | 혜택 코드 (고도몰에서 반환한 쿠폰/혜택 ID) |
| `status` | TEXT | NN | 발급 상태 (SUCCESS, FAILED) |
| `log_id` | TEXT | - | 연결된 godomall_api_logs.id (Retry 추적용) |
| `created_at` | TEXT | NN | 발급 시도 일시 (ISO-8601) |

**FK 관계**:
- `member_id` → `members.id` (CASCADE)
- `child_id` → `children.id` (CASCADE, NULL 허용)

**상태값 (status)**:
- `SUCCESS`: 고도몰 API 호출 성공, 혜택 발급됨
- `FAILED`: 고도몰 API 호출 실패 또는 타임아웃

---

### 3.7 coupons (쿠폰함)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 쿠폰 고유ID |
| `member_id` | TEXT | NN, FK | 쿠폰 소유 회원 ID |
| `title` | TEXT | NN | 쿠폰명 (예: "신규 가입 환영 쿠폰") |
| `type` | TEXT | NN | 쿠폰 유형 (welcome, dtc_bundle, multichild 등) |
| `status` | TEXT | NN, DEFAULT | 쿠폰 상태 (기본값: 'active') |
| `issued_at` | TEXT | NN | 발급 일시 (ISO-8601) |
| `source_log_id` | TEXT | - | 발급 근거 godomall_api_logs.id (추적용) |

**FK 관계**:
- `member_id` → `members.id` (CASCADE)

**쿠폰 유형값 (type)**:
- `welcome`: 신규 가입 웰컴기프트
- `dtc_bundle`: DTC 번들 쿠폰 (다자녀 특가)
- `multichild`: 다자녀 혜택 쿠폰

**상태값 (status)**:
- `active`: 사용 가능
- `used`: 사용 완료 (데모에서는 미사용)
- `expired`: 만료됨 (데모에서는 미사용)

---

### 3.8 godomall_api_logs (고도몰 API 호출 로그)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 로그 기록 고유ID |
| `endpoint` | TEXT | NN | API 엔드포인트 (예: "/godomall-mock/benefits/issue") |
| `member_id` | TEXT | - , FK | 관련 회원 ID (NULL 가능 = 회원 비연관 호출) |
| `request` | TEXT | NN | 요청 페이로드 (JSON 문자열) |
| `response` | TEXT | NN | 응답 페이로드 (JSON 문자열 또는 에러 메시지) |
| `status` | TEXT | NN | 호출 결과 상태 (SUCCESS, FAILED) |
| `retried` | INTEGER | NN, DEFAULT | 재시도 여부 (0 = 미재시도, 1 = 1회 재시도, ...) |
| `child_id` | TEXT | - | 내부 사용: Retry 시 쿠폰/grant 연결용 |
| `child_order` | INTEGER | - | 내부 사용: Retry 시 혜택 매핑 (자녀 순서) |
| `children_count` | INTEGER | - | 내부 사용: 호출 당시 회원의 총 자녀수 |
| `created_at` | TEXT | NN | 호출 일시 (ISO-8601) |

**FK 관계**: `member_id` → `members.id` (SET NULL 또는 CASCADE, 선택)

**상태값 (status)**:
- `SUCCESS`: 고도몰 응답 200 OK, 혜택 발급 완료
- `FAILED`: HTTP 오류(500, 408 등), 타임아웃, JSON 파싱 실패 등

**재시도 로직**:
- 어드민이 실패 건에 대해 [Retry] 버튼 클릭
- 동일 요청을 재전송
- 재시도 성공 시 status = 'SUCCESS'로 업데이트 → 쿠폰 자동 생성 또는 기존 benefit_grants 상태 전환
- `retried` 카운터 증가

---

### 3.9 grade_history (등급 변동 이력)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 이력 기록 고유ID |
| `member_id` | TEXT | NN, FK | 회원 ID |
| `from_grade` | TEXT | - | 이전 등급 (NULL = 첫 등급) |
| `to_grade` | TEXT | NN | 새로운 등급 |
| `reason` | TEXT | - | 변동 사유 (예: "자녀 2명 등록") |
| `created_at` | TEXT | NN | 변동 일시 (ISO-8601) |

**FK 관계**: `member_id` → `members.id` (CASCADE)

**등급값**: BRONZE, SILVER, GOLD, VIP (members.grade와 동일)

---

### 3.10 admin_users (관리자)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 관리자 고유ID |
| `name` | TEXT | NN | 관리자명 |
| `role` | TEXT | NN | 권한 (superadmin, admin) |

**역할값 (role)**:
- `superadmin`: 최고 관리자 (모든 기능 접근)
- `admin`: 관리자 (일반 관리 기능만)

---

### 3.11 community_posts (커뮤니티 게시판 — Mock)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 게시글 ID |
| `category` | TEXT | - | 카테고리 (임신준비, 임신, 육아 등) |
| `title` | TEXT | NN | 제목 |
| `author` | TEXT | - | 작성자명 (또는 닉네임) |
| `author_grade` | TEXT | - | 작성자 등급 (데모 표시용) |
| `is_expert` | INTEGER | NN, DEFAULT | 전문가 답변 여부 (0 = 일반, 1 = 전문가) |
| `likes` | INTEGER | NN, DEFAULT | 좋아요 수 |
| `comments` | INTEGER | NN, DEFAULT | 댓글 수 |
| `excerpt` | TEXT | - | 미리보기 텍스트 |
| `created_at` | TEXT | NN | 작성 일시 (ISO-8601) |

**비고**: 데모용 시드 데이터로 채워지며, 실제 CRUD는 미구현 (보기만 가능).

---

### 3.12 contents (라이브러리 + 뉴스 — Mock)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 콘텐츠 ID |
| `kind` | TEXT | NN | 종류 (library, news) |
| `stage` | TEXT | - | 생애 단계 (library만 해당: 임신준비, 임신, 육아) |
| `title` | TEXT | NN | 제목 |
| `summary` | TEXT | - | 요약 |
| `thumbnail` | TEXT | - | 썸네일 이미지 URL (또는 경로) |
| `created_at` | TEXT | NN | 게시 일시 (ISO-8601) |

**비고**: 데모용 시드 데이터.

---

### 3.13 events (이벤트 — Mock)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | TEXT | PK | 이벤트 ID |
| `title` | TEXT | NN | 이벤트명 |
| `phase` | TEXT | - | 진행 단계 (모집, 당첨, 후기 등) |
| `period` | TEXT | - | 개최 기간 (예: "2026-06-01 ~ 2026-06-30") |
| `summary` | TEXT | - | 상세 설명 |
| `created_at` | TEXT | NN | 생성 일시 (ISO-8601) |

**비고**: 데모용 시드 데이터.

---

## 4. 상태 & Enum 값 정리

### 회원 상태 (members.status)

| 값 | 의미 | 전환 조건 |
|-----|------|----------|
| `pending` | 가입 신청 후 OCR 승인 대기 | 가입 폼 제출 후 자동 설정 |
| `active` | 승인 완료, 활성 회원 | 어드민이 signup_documents.review_status = 'approved' 처리 시 |

### 등급 (members.grade, grade_history.to_grade)

| 값 | 요건 | 혜택 |
|-----|-----|------|
| `BRONZE` | 신규 가입 | 웰컴 쿠폰, 기본 콘텐츠 접근 |
| `SILVER` | 자녀 1명 이상 | DTC 번들 쿠폰 5% 할인 |
| `GOLD` | 자녀 2명 이상 | DTC 번들 쿠폰 10% 할인 |
| `VIP` | 자녀 3명 이상 | DTC 번들 쿠폰 15% 할인 + 특별 혜택 |

### 쿠폰 유형 (coupons.type)

| 값 | 발급 조건 |
|-----|----------|
| `welcome` | 가입 완료 (members.status = 'active' 변환 시) |
| `dtc_bundle` | 자녀 등록 시 (자녀수별 차등) |
| `multichild` | 2명 이상 다자녀 등록 보너스 |

### API 호출 상태 (godomall_api_logs.status)

| 값 | 의미 |
|-----|------|
| `SUCCESS` | HTTP 200 OK, 응답 파싱 성공 → 혜택 발급 완료 |
| `FAILED` | HTTP 오류(400, 408, 500 등), 타임아웃, 파싱 실패 등 → 혜택 미발급 |

### 서류 검토 상태 (signup_documents.review_status)

| 값 | 의미 |
|-----|------|
| `pending` | 관리자 승인 대기 중 |
| `approved` | 승인 완료 (members.status = 'active' 전환) |
| `rejected` | 반려 (재제출 요청) |

### 관리자 역할 (admin_users.role)

| 값 | 권한 범위 |
|-----|----------|
| `superadmin` | 모든 어드민 기능 + 시스템 설정 |
| `admin` | 회원 관리, API 모니터링, 등급 조회 (데모에서는 차등 미구현 가능) |

---

## 5. 인덱스 및 제약조건 요약

### Primary Key (PK)
모든 테이블에 TEXT 형식의 고유 ID 사용 (UUID 등).

### Unique Key (UK)
- `members.email`: 중복 가입 방지

### Foreign Key (FK)
- 모든 FK는 `PRAGMA foreign_keys = ON;` 설정 하에서 강제
- CASCADE 또는 SET NULL 정책은 DB 마이그레이션 시 재검토 필요

### 추가 인덱스 고려사항
실제 운영 시 다음 쿼리 성능 최적화를 위한 인덱스 추가 권장:
```sql
CREATE INDEX idx_members_status ON members(status);
CREATE INDEX idx_members_grade ON members(grade);
CREATE INDEX idx_children_member_id ON children(member_id);
CREATE INDEX idx_coupons_member_id ON coupons(member_id);
CREATE INDEX idx_coupons_status ON coupons(status);
CREATE INDEX idx_godomall_api_logs_member_id ON godomall_api_logs(member_id);
CREATE INDEX idx_godomall_api_logs_status ON godomall_api_logs(status);
CREATE INDEX idx_godomall_api_logs_created_at ON godomall_api_logs(created_at DESC);
CREATE INDEX idx_sessions_member_id ON sessions(member_id);
CREATE INDEX idx_sessions_revoked ON sessions(revoked);
```

---

## 6. 실제 운영 전환 시 고려사항

### 6.1 고도몰 DB 공유 & 마이그레이션
현재 데모는 **로컬 SQLite**로 완전 격리되어 있습니다. 실제 운영 시:
- 고도몰의 기존 회원 DB(자사몰)와의 스키마 매핑 및 데이터 마이그레이션 전략 수립
- 두 시스템 간 회원 동기화(단방향/양방향) 정책 결정
- 데이터 품질 검증(중복 이메일, 누락 필드 등) 및 Rollback 계획 수립
→ **별도 "고도몰 연동 기술 제안서" 문서에서 상세히 다룰 예정**

### 6.2 데이터 타입 및 저장소
- **현재**: ISO-8601 TEXT 형식으로 모든 타임스탬프 저장 (SQLite 호환성)
- **운영**: PostgreSQL/MySQL 등 전환 시 TIMESTAMP 데이터 타입 사용 검토
- **시간대**: UTC 기준 저장 권장 (클라이언트에서 로컬 시간 변환)

### 6.3 확장성 및 성능
- SQLite는 동시성 제약(쓰기 잠금)이 있으므로, 상용 환경에서는 PostgreSQL 권장
- 로그 테이블(`godomall_api_logs`)은 시간 기반 파티셔닝 고려
- 세션 만료 정책: 주기적 정리(cron) 또는 TTL 기반 자동 삭제

### 6.4 보안
- members.birth_date, gender 등 개인정보는 암호화 저장 검토
- godomall_api_logs의 request/response는 민감 정보(신용카드, 본인인증 토큰) 마스킹 처리 필수
- 접근 제어: 테이블/행 단위 권한 관리 (PostgreSQL RLS 등)

### 6.5 모니터링 & 운영
- API 호출 실패율, 응답 시간 메트릭 수집 (DataDog, CloudWatch 등)
- 자동화된 Retry 정책(지수 백오프, 최대 재시도 횟수) 도입
- 어드민 대시보드: 실시간 API 상태, 에러율, SLA 모니터링

### 6.6 규정 준수
- 개인정보 보호법(PIPA): 가족관계증명서 등 민감 서류의 보관 기한 설정
- 결제 관련 로그: PCI-DSS 준수

---

## 7. 참고사항

### 스냅샷 정보
- **작성일**: 2026-06-04
- **기준 파일**: `app/backend/src/db/schema.sql`
- **데이터베이스**: SQLite 3 (Node 내장 `node:sqlite` / DatabaseSync)

### 변경 관리
본 문서는 스키마 변경 시 즉시 갱신하며, 각 변경에 대해 버전 관리(예: v1.0 → v1.1)를 적용합니다.

---

**작성자**: Documentation Specialist  
**검증 기준**: schema.sql 확인 완료  
**발주사**: spacecl (NHN커머스 고도몰 연동 멤버십 데모)
