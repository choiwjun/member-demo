# 데모 스크린샷 (시연 자산)

Playwright 리허설(`tools/rehearsal/rehearse.mjs`)로 자동 캡처. 캡처 전 클라이맥스 상태(셋째 FAILED 미재처리)를 API로 세팅.
재생성: 두 서버 기동 후 `node tools/rehearsal/rehearse.mjs` (데스크톱 1440×960@2x fullPage, 모바일 390×844@2x).

## 프리미엄 재설계(v2) 기준
Pretendard · lucide SVG 아이콘(이모지 0) · OKLCH 팔레트 · 티어 메탈릭 · **분할화면 폐기 → 사이트 전환(SSO) UX**.

## 화면 목록 (18)

| 파일 | 화면 | 시연 포인트 |
|---|---|---|
| `01-home-tier` | 멤버십 홈 + 티어 + 상단바 | 등급 step bar, SSO 활성 칩, 계정 칩 |
| `01b-godomall-sso` | 자사몰 전환 | ★ "멤버십 자동 로그인 · 동일 SSO 토큰 공유" 배너 |
| `02-login` | 소셜 로그인 | 4종 OAuth(Mock) + 생년월일·성별 Fallback |
| `03-mypage` | 마이페이지 | 다자녀 등록 |
| `04-coupons` | 쿠폰함 | 혜택 쿠폰 |
| `05-community` | 커뮤니티 | 유저/전문가, 주차별, 등급 잠금 |
| `06-library` | 라이브러리 | 생애주기(임신준비/임신/육아) |
| `07-news` | 뉴스 | 공지/기사 |
| `08-events` | 이벤트 | 모집~당첨~후기 |
| `09-admin-dashboard` | 어드민 대시보드 | 운영 요약 |
| `10-admin-apilogs` | ★API 모니터링 | FAILED → Retry(클라이맥스) |
| `11-admin-ocr` | 가입 승인 큐 | OCR **AI 자동인식 ✓ / 수동 확인 필요** |
| `12-admin-members` | 회원 관리 | 등급·상태 배지 |
| `13-admin-grades` | 등급 이력 | 활동기반 등급 배치 |
| `16-admin-contents` | 콘텐츠 관리(CMS) | 라이브러리/뉴스 업로드·수정·삭제 |
| `17-admin-events` | 이벤트·서베이 관리 | 상태 전환·당첨 발표·신청자·서베이 |
| `14-mobile-home` | 모바일 홈 | 반응형 |
| `15-mobile-community` | 모바일 커뮤니티 | 반응형 |

## 시연 시나리오(클라이맥스) ↔ 스크린샷
로그인(02) → 자사몰 전환 SSO 유지(01b) → 마이페이지 다자녀 등록(03) → 셋째 발급 실패 → 어드민 API 모니터링 FAILED→Retry(10) → 쿠폰 반영(04) → OCR 승인(11) → 콘텐츠/이벤트 운영(16·17) → 티어링/커뮤니티 둘러보기(01·05~08).
