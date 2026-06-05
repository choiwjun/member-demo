// @TASK BE-SEED - Demo seed data (idempotent + reset support for rehearsals)
// @SPEC docs/features/membership-demo/API_SPEC.md#데모-공통-규약
import { db, runInTransaction } from './index.js';
import { nowIso } from '../util.js';

// Tables seeded by the demo (used for reset wipe, FK-safe order: children → parents).
const SEED_TABLES = [
  'sessions',
  'coupons',
  'benefit_grants',
  'godomall_api_logs',
  'grade_history',
  'children',
  'signup_documents',
  'social_accounts',
  'event_applicants',
  'surveys',
  'members',
  'admin_users',
  'community_posts',
  'contents',
  'events',
];

// Spread created_at over the past N days so "최신순" lists look natural in the UI.
function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// 핵심 데이터(회원/관리자/클라이맥스 연계) — 시연 서사용.
// 활동기반 티어링(M5,요구2): 컬럼 act_posts/attendance/events/surveys 분산.
function seedCore(ts: string) {
  // ── m1 김지은: profile 완성, active, SILVER, 첫째 자녀 + 웰컴쿠폰 + grade_history ──
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, act_posts, act_attendance, act_events, act_surveys, created_at)
     VALUES ('m1','jieun.kim@demo.com','김지은','1991-03-22','F','active','SILVER','kakao',80,30,20,10,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO social_accounts (id, member_id, provider, provider_uid, created_at)
     VALUES ('soc_m1_kakao','m1','kakao','kakao-uid-1001',@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO children (id, member_id, name, birth_date, order_no, created_at)
     VALUES ('ch_m1_1','m1','김하준','2022-06-10',1,@ts)`
  ).run({ ts });

  const welcomeReq = JSON.stringify({ memberId: 'm1', childOrder: 1, childrenCount: 1 });
  const welcomeRes = JSON.stringify({ benefitCode: 'WELCOME_GIFT', title: '웰컴기프트', type: 'welcome' });
  db.prepare(
    `INSERT INTO godomall_api_logs (id, endpoint, member_id, request, response, status, retried, child_id, child_order, children_count, created_at)
     VALUES ('log_seed_m1','/godomall-mock/benefits/issue','m1',@req,@res,'SUCCESS',0,'ch_m1_1',1,1,@ts)`
  ).run({ req: welcomeReq, res: welcomeRes, ts });
  db.prepare(
    `INSERT INTO benefit_grants (id, member_id, child_id, benefit_code, status, log_id, created_at)
     VALUES ('grant_seed_m1','m1','ch_m1_1','WELCOME_GIFT','SUCCESS','log_seed_m1',@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO coupons (id, member_id, title, type, status, issued_at, source_log_id)
     VALUES ('cpn_seed_m1','m1','웰컴기프트','welcome','active',@ts,'log_seed_m1')`
  ).run({ ts });
  db.prepare(
    `INSERT INTO grade_history (id, member_id, from_grade, to_grade, reason, created_at)
     VALUES ('gh_seed_m1','m1','BRONZE','SILVER','첫 구매 + 자녀 등록 보너스',@ts)`
  ).run({ ts });

  // m1 콜드스타트 Retry 대상: 셋째(childOrder=3) 504 timeout FAILED 로그 1건.
  // (인스턴스 분리/서버리스 콜드스타트에서도 어드민 API 모니터링에 Retry 대상이 항상 존재)
  const failReq = JSON.stringify({ memberId: 'm1', childOrder: 3, childrenCount: 3 });
  const failRes = JSON.stringify({
    ok: false,
    error: {
      code: 'GODOMALL_TIMEOUT',
      message: '고도몰 혜택 발급 API 응답 시간 초과(504). 잠시 후 재시도해 주세요.',
    },
  });
  db.prepare(
    `INSERT INTO godomall_api_logs (id, endpoint, member_id, request, response, status, retried, child_id, child_order, children_count, created_at)
     VALUES ('log_seed_fail_m1','/godomall-mock/benefits/issue','m1',@req,@res,'FAILED',0,NULL,3,3,@ts)`
  ).run({ req: failReq, res: failRes, ts });
  db.prepare(
    `INSERT INTO benefit_grants (id, member_id, child_id, benefit_code, status, log_id, created_at)
     VALUES ('grant_seed_fail_m1','m1',NULL,'MULTICHILD_PREMIUM','FAILED','log_seed_fail_m1',@ts)`
  ).run({ ts });

  // ── m2 박서준: pending + 미인식 OCR 서류(수동) → 어드민 승인 큐 노출 ──
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, act_posts, act_attendance, act_events, act_surveys, created_at)
     VALUES ('m2','seojun.park@demo.com','박서준','1988-11-05','M','pending','BRONZE','naver',5,0,0,0,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO social_accounts (id, member_id, provider, provider_uid, created_at)
     VALUES ('soc_m2_naver','m2','naver','naver-uid-2002',@ts)`
  ).run({ ts });
  // OCR 인식 불가 → 수동 확인 필요 (ocr_confidence NULL)
  db.prepare(
    `INSERT INTO signup_documents (id, member_id, type, doc_type, ocr_status, ocr_confidence, review_status, created_at)
     VALUES ('doc_m2','m2','가족관계증명서','가족관계증명서','unrecognized',NULL,'pending',@ts)`
  ).run({ ts });

  // ── m3 (apple): profile 미완성(birth/gender NULL) → 소셜 Fallback 데모 대상 ──
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, act_posts, act_attendance, act_events, act_surveys, created_at)
     VALUES ('m3','apple.user@demo.com','애플회원',NULL,NULL,'active','BRONZE','apple',5,5,0,0,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO social_accounts (id, member_id, provider, provider_uid, created_at)
     VALUES ('soc_m3_apple','m3','apple','apple-uid-3003',@ts)`
  ).run({ ts });

  // ── m6 이하나: pending + 자동인식 OCR 서류(recognized, Gemini 신뢰도 0.97) → 승인 큐 ──
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, act_posts, act_attendance, act_events, act_surveys, created_at)
     VALUES ('m6','hana.lee@demo.com','이하나','1993-09-12','F','pending','BRONZE','kakao',12,3,0,0,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO signup_documents (id, member_id, type, doc_type, ocr_status, ocr_confidence, review_status, created_at)
     VALUES ('doc_m6','m6','출생증명서','출생증명서','recognized',0.97,'pending',@ts)`
  ).run({ ts });

  // ── m4 정유진(google): SILVER, 자녀 2명, 활동 多 → 티어링 배치 시 GOLD로 승급(데모 가시성) ──
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, act_posts, act_attendance, act_events, act_surveys, created_at)
     VALUES ('m4','yujin.jung@demo.com','정유진','1990-07-14','F','active','SILVER','google',180,60,50,30,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO social_accounts (id, member_id, provider, provider_uid, created_at)
     VALUES ('soc_m4_google','m4','google','google-uid-4004',@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO children (id, member_id, name, birth_date, order_no, created_at) VALUES
     ('ch_m4_1','m4','정시우','2021-02-18',1,@ts),
     ('ch_m4_2','m4','정서아','2023-08-30',2,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO grade_history (id, member_id, from_grade, to_grade, reason, created_at) VALUES
     ('gh_seed_m4_1','m4','BRONZE','SILVER','웰컴 구매 + 첫째 등록',@ts)`
  ).run({ ts });

  // ── m5 한도윤(kakao 가입경로): GOLD, 다자녀 3명 + 쿠폰 + 활동 최다 → 티어링 배치 시 VIP 승급 ──
  // social_accounts(kakao)는 m1 전용이므로 m5는 소셜 계정 미연결(joined_via만 kakao).
  db.prepare(
    `INSERT INTO members (id, email, name, birth_date, gender, status, grade, joined_via, act_posts, act_attendance, act_events, act_surveys, created_at)
     VALUES ('m5','doyoon.han@demo.com','한도윤','1985-12-01','M','active','GOLD','kakao',260,90,80,40,@ts)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO children (id, member_id, name, birth_date, order_no, created_at) VALUES
     ('ch_m5_1','m5','한지호','2018-05-09',1,@ts),
     ('ch_m5_2','m5','한지안','2020-11-22',2,@ts),
     ('ch_m5_3','m5','한지유','2024-03-15',3,@ts)`
  ).run({ ts });
  // 다자녀 프리미엄 쿠폰 보유 → 티어 점수 가산
  db.prepare(
    `INSERT INTO coupons (id, member_id, title, type, status, issued_at, source_log_id)
     VALUES ('cpn_seed_m5','m5','다자녀 프리미엄 번들','multichild','active',@ts,NULL)`
  ).run({ ts });
  db.prepare(
    `INSERT INTO grade_history (id, member_id, from_grade, to_grade, reason, created_at) VALUES
     ('gh_seed_m5_1','m5','SILVER','GOLD','둘째 등록 보너스',@ts)`
  ).run({ ts });

  // ── 관리자 ──
  db.prepare(
    `INSERT INTO admin_users (id, name, role) VALUES
     ('adm_super','최고관리자','superadmin'),
     ('adm_admin','관리자','admin')`
  ).run();
}

// 커뮤니티: 임신/육아 주차별 · 유저생성형/전문가답변형 · 등급/카테고리 태그.
function seedCommunity() {
  // [id, category, title, author, grade, is_expert, likes, comments, excerpt, daysAgo]
  const rows: Array<[string, string, string, string, string, number, number, number, string, number]> = [
    ['cm01', '임신준비', '엽산은 임신 몇 주 전부터 먹어야 하나요?', '예비맘_지원', 'SILVER', 0, 42, 12, '계획 임신 준비 중인데 엽산 복용 시점이 궁금해요. 다들 언제부터 드셨나요?', 1],
    ['cm02', '임신준비', '[전문가답변] 임신 준비기 권장 영양제 체크리스트', '김미영 산부인과 전문의', 'VIP', 1, 264, 47, '엽산·비타민D·오메가3 등 근거 기반으로 정리했습니다.', 2],
    ['cm03', '임신', '임신 8주차, 입덧이 너무 심해요 ㅠㅠ', '두근맘_혜수', 'BRONZE', 0, 58, 39, '냄새만 맡아도 토할 것 같은데 다들 어떻게 버티셨어요?', 1],
    ['cm04', '임신', '[전문가답변] 임신 12주차 정밀초음파 무엇을 보나요', '오은영 산부인과 전문의', 'VIP', 1, 312, 61, '목덜미투명대(NT) 측정과 1차 기형아 검사 의미를 설명드립니다.', 3],
    ['cm05', '임신', '임신 20주차 태동 첫 느낌 공유해요', '봄날의맘', 'GOLD', 0, 121, 24, '처음엔 장이 움직이는 줄 알았는데 태동이었네요!', 2],
    ['cm06', '임신', '[전문가답변] 임신 28주차 태동 카운팅 가이드', '오은영 산부인과 전문의', 'VIP', 1, 188, 33, '하루 태동 횟수 체크 방법과 병원에 가야 하는 신호를 정리했습니다.', 4],
    ['cm07', '임신', '임신 36주차 출산가방 준비물 리스트', '만삭맘_정아', 'SILVER', 0, 203, 58, '병원·조리원·아기용품까지 체크리스트 공유합니다.', 5],
    ['cm08', '육아', '신생아 0주차, 수유 텀이 안 잡혀요', '초보맘_하늘', 'BRONZE', 0, 33, 27, '2시간마다 깨서 먹는데 정상인가요?', 1],
    ['cm09', '육아', '[전문가답변] 생후 4개월 수면교육 시작 시점', '이수련 소아청소년과 전문의', 'VIP', 1, 276, 52, '수면 의식과 입면 습관을 만드는 단계별 방법을 안내합니다.', 3],
    ['cm10', '육아', '6개월 이유식 거부, 어떻게 하셨나요?', '느긋한엄마', 'SILVER', 0, 47, 31, '쌀미음부터 시작했는데 자꾸 뱉어요. 팁 부탁드려요.', 2],
    ['cm11', '육아', '24개월 떼쓰기 대처 후기', '두아이맘_서연', 'GOLD', 0, 95, 51, '훈육 일관성이 답이더라고요. 2주간의 기록 공유합니다.', 6],
    ['cm12', '육아', '[전문가답변] 36개월 언어발달 체크포인트', '이수련 소아청소년과 전문의', 'VIP', 1, 159, 28, '두 단어 문장, 어휘 폭발기 신호와 지연 시 대처를 정리했습니다.', 7],
    ['cm13', '육아', '다자녀 육아 시간관리 꿀팁 모음', '세아이맘_보경', 'VIP', 0, 142, 44, '셋째 낳고 깨달은 루틴화의 힘, 실전 팁만 모았어요.', 4],
    ['cm14', '임신준비', '난임 검사 어디까지 받아봐야 할까요?', '기다림맘', 'BRONZE', 0, 71, 35, '6개월째 소식이 없어서 병원 가보려는데 검사 순서가 궁금해요.', 5],
  ];
  const stmt = db.prepare(
    `INSERT INTO community_posts (id, category, title, author, author_grade, is_expert, likes, comments, excerpt, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)`
  );
  for (const r of rows) {
    stmt.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], daysAgoIso(r[9]));
  }
}

// 라이브러리(생애주기) + 뉴스(공지/기사).
function seedContents() {
  // library: [id, stage, title, summary, daysAgo]
  const library: Array<[string, string, string, string, number]> = [
    ['lib01', '임신준비', '난임 예방을 위한 생활습관 5가지', '임신 전 3개월의 체중·수면·금주 관리가 중요한 이유를 정리했습니다.', 2],
    ['lib02', '임신준비', '엽산·철분, 언제 얼마나 먹어야 할까', '임신 준비기 필수 영양소 복용 가이드.', 4],
    ['lib03', '임신준비', '예방접종·치과치료 임신 전 체크리스트', '임신 전 미리 끝내두면 좋은 의료 항목.', 6],
    ['lib04', '임신', '임신 초기 주의해야 할 7가지 신호', '출혈·복통 등 병원에 가야 하는 증상 가이드.', 1],
    ['lib05', '임신', '임신 중기 영양 가이드', '단백질·철분·칼슘 균형 잡는 식단 예시.', 3],
    ['lib06', '임신', '임신 후기 부종·요통 완화법', '막달 불편함을 줄이는 생활 습관과 스트레칭.', 5],
    ['lib07', '임신', '순산을 위한 출산 호흡법 연습', '진통 단계별 호흡과 이완 방법.', 7],
    ['lib08', '육아', '신생아 황달 체크포인트', '집에서 관찰하는 방법과 병원 방문 기준.', 1],
    ['lib09', '육아', '월령별 수유량·수면 시간 가이드', '0~12개월 수유·수면 표준 그래프.', 3],
    ['lib10', '육아', '이유식 초기·중기·후기 단계별 식단', '알레르기 주의 식품과 진행 순서.', 5],
    ['lib11', '육아', '영유아 예방접종 표준 일정', '국가예방접종(NIP) 시기와 종류 정리.', 8],
    ['lib12', '육아', '아이 발달 단계별 놀이 추천', '대근육·소근육·언어 자극 놀이 모음.', 9],
  ];
  // news: [id, title, summary, daysAgo]
  const news: Array<[string, string, string, number]> = [
    ['news01', '[공지] 멤버십 등급 혜택 개편 안내', 'SILVER 이상 등급 적립률 상향 및 다자녀 전용 혜택 신설.', 1],
    ['news02', '2026 첫만남이용권 인상 안내', '출산지원금 정책 변경 핵심 요약.', 2],
    ['news03', '브랜드 신상 오가닉 라인 출시', 'DTC 전용관 단독 런칭, 멤버 한정 사전예약 오픈.', 3],
    ['news04', '[공지] 6월 정기 점검 안내', '6월 12일 02:00~04:00 서비스 일시 중단 예정.', 4],
    ['news05', '여름철 아기 피부관리 캠페인 시작', '피부과 전문의 칼럼 연재 및 샘플 증정.', 5],
    ['news06', '[공지] 개인정보 처리방침 개정 안내', '제3자 제공 항목 변경 사항 공지.', 7],
  ];
  const libStmt = db.prepare(
    `INSERT INTO contents (id, kind, stage, title, summary, thumbnail, created_at)
     VALUES (?, 'library', ?, ?, ?, NULL, ?)`
  );
  for (const r of library) libStmt.run(r[0], r[1], r[2], r[3], daysAgoIso(r[4]));

  const newsStmt = db.prepare(
    `INSERT INTO contents (id, kind, stage, title, summary, thumbnail, created_at)
     VALUES (?, 'news', NULL, ?, ?, NULL, ?)`
  );
  for (const r of news) newsStmt.run(r[0], r[1], r[2], daysAgoIso(r[3]));
}

// 어드민 이벤트 운영(M5,요구6): type/status 다양화 + 신청자/당첨자.
function seedEvents() {
  // [id, title, type, status, applicants, winners, period, summary, daysAgo]
  const rows: Array<[string, string, string, string, number, number, string, string, number]> = [
    ['ev01', '여름맞이 베이비 샘플 키트 증정', 'invite', 'recruiting', 128, 0, '2026-06-01 ~ 2026-06-30', '선착순 500명 무료 샘플 신청 받습니다.', 1],
    ['ev02', '초보맘 영양 클래스 (온라인 세미나)', 'class', 'recruiting', 64, 0, '2026-06-03 ~ 2026-06-15', '임신·수유기 영양 관리 전문가 강의.', 2],
    ['ev03', '6월 맘앤베이비 앰배서더 모집', 'ambassador', 'applying', 212, 0, '2026-05-25 ~ 2026-06-10', '브랜드 서포터즈 모집, 심사 진행 중.', 3],
    ['ev04', '유아용품 브랜드 공동 프로모션', 'copromotion', 'applying', 96, 0, '2026-05-20 ~ 2026-06-08', '제휴 브랜드 체험단 신청 접수 중.', 4],
    ['ev05', '5월 베이비 페어 사전예약 이벤트', 'invite', 'announced', 540, 50, '2026-05-01 ~ 2026-05-20', '당첨자 50명 발표 완료.', 14],
    ['ev06', '맘스 출산준비물 서베이 이벤트', 'survey', 'announced', 420, 30, '2026-05-05 ~ 2026-05-25', '응답자 추첨 기프트 당첨자 발표.', 12],
    ['ev07', '다자녀 가정 후기 챌린지', 'invite', 'review', 268, 10, '2026-04-01 ~ 2026-04-30', '베스트 후기 10건 선정 완료, 후기 공개.', 30],
    ['ev08', '이유식 레시피 공모전', 'class', 'closed', 312, 5, '2026-03-10 ~ 2026-03-31', '수상작 발표 및 종료.', 45],
  ];
  const stmt = db.prepare(
    `INSERT INTO events (id, title, type, status, applicants, winners, period, summary, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  );
  for (const r of rows) stmt.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], daysAgoIso(r[8]));

  // 신청자/당첨자 샘플 (ev05 당첨발표 건에 집중).
  const applicants: Array<[string, string, string, string | null, number, number]> = [
    ['ap01', 'ev05', '김지은', 'm1', 1, 14],
    ['ap02', 'ev05', '정유진', 'm4', 1, 14],
    ['ap03', 'ev05', '한도윤', 'm5', 0, 14],
    ['ap04', 'ev05', '박서준', 'm2', 0, 15],
    ['ap05', 'ev03', '이하나', 'm6', 0, 3],
    ['ap06', 'ev03', '정유진', 'm4', 0, 4],
    ['ap07', 'ev06', '김지은', 'm1', 1, 12],
    ['ap08', 'ev06', '한도윤', 'm5', 0, 13],
  ];
  const apStmt = db.prepare(
    `INSERT INTO event_applicants (id, event_id, name, member_id, is_winner, applied_at)
     VALUES (?,?,?,?,?,?)`
  );
  for (const a of applicants) apStmt.run(a[0], a[1], a[2], a[3], a[4], daysAgoIso(a[5]));
}

// 서베이 운영(M5,요구6).
function seedSurveys() {
  // [id, title, status, responses, summaryJson, daysAgo]
  const rows: Array<[string, string, string, number, string, number]> = [
    ['sv01', '출산준비물 만족도 서베이', 'recruiting', 0, JSON.stringify({ note: '응답 수집 중' }), 1],
    ['sv02', '멤버십 등급 혜택 선호도 조사', 'applying', 184, JSON.stringify({
      top: [
        { option: '다자녀 전용 혜택', pct: 41 },
        { option: '적립률 상향', pct: 33 },
        { option: '전문가 상담권', pct: 26 },
      ],
    }), 4],
    ['sv03', '봄맞이 산모 건강 서베이', 'closed', 420, JSON.stringify({
      top: [
        { option: '수면 부족', pct: 38 },
        { option: '영양 관리', pct: 35 },
        { option: '산후 회복', pct: 27 },
      ],
    }), 30],
  ];
  const stmt = db.prepare(
    `INSERT INTO surveys (id, title, status, responses, summary, created_at) VALUES (?,?,?,?,?,?)`
  );
  for (const r of rows) stmt.run(r[0], r[1], r[2], r[3], r[4], daysAgoIso(r[5]));
}

function seedAll() {
  const ts = nowIso();
  runInTransaction(() => {
    seedCore(ts);
    seedCommunity();
    seedContents();
    seedEvents();
    seedSurveys();
  });
}

// 서버 부팅 시: 비어 있을 때만 시드.
export function seedIfEmpty(): { seeded: boolean } {
  const count = db.prepare('SELECT COUNT(*) AS n FROM members').get() as { n: number };
  if (count.n > 0) return { seeded: false };
  seedAll();
  return { seeded: true };
}

// 리허설용: 모든 시드 테이블 비우고 깨끗이 재시드.
export function resetAndReseed(): { reset: true } {
  runInTransaction(() => {
    for (const t of SEED_TABLES) {
      db.exec(`DELETE FROM ${t};`);
    }
  });
  seedAll();
  return { reset: true };
}
