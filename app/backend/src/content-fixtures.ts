// @file content-fixtures.ts
// Mock 콘텐츠 데이터 — 프론트 계약(app/frontend/src/lib/api.ts contentApi)과 1:1 정렬.
// "보기용" 시드이므로 DB가 아닌 큐레이션 fixtures를 직접 제공해 형태 불일치를 제거.

export const communityPosts = [
  { id: 'c1', type: 'expert', category: '임신', weekTag: '12주차', title: '입덧이 가장 심한 시기, 이렇게 넘기세요', body: '임신 12주차는 입덧의 정점입니다. 소량씩 자주 드시고, 단백질과 수분을 충분히...', author: '김산부 전문의', authorRole: '산부인과 전문의', likes: 248, comments: 41, shares: 18, replies: 12, grade: undefined, createdAt: '2026-05-30T09:00:00Z' },
  { id: 'c2', type: 'user', category: '이유식', weekTag: undefined, title: '초기 이유식 거부하는 아기, 다들 어떻게 하셨어요?', body: '6개월 시작했는데 자꾸 뱉어내요ㅠㅠ 선배맘님들 팁 좀 주세요!', author: '서윤맘', authorRole: undefined, likes: 132, comments: 87, shares: 5, replies: 23, grade: undefined, createdAt: '2026-05-29T13:20:00Z' },
  { id: 'c3', type: 'expert', category: '수유', weekTag: undefined, title: '모유수유 중 엄마가 피해야 할 음식 정리', body: '카페인은 하루 300mg 이하로, 고등어 등 생선은 주 2회 이내가 권장됩니다...', author: '이수유 컨설턴트', authorRole: '국제수유상담가(IBCLC)', likes: 301, comments: 28, shares: 44, replies: 9, grade: 'SILVER', createdAt: '2026-05-28T10:00:00Z' },
  { id: 'c4', type: 'user', category: '임신', weekTag: '28주차', title: '28주 막달 검사 후기 + 준비물 리스트 공유', body: '오늘 임신성 당뇨 검사 다녀왔어요. 출산가방 리스트도 정리해봤습니다!', author: '하준맘', authorRole: undefined, likes: 95, comments: 33, shares: 21, replies: 7, grade: undefined, createdAt: '2026-05-27T16:45:00Z' },
  { id: 'c5', type: 'expert', category: '수면', weekTag: undefined, title: '아기 수면교육, 언제 시작하는 게 좋을까요', body: '생후 4개월 전후로 수면 리듬이 생깁니다. 일관된 수면 의식(루틴)이 핵심...', author: '박소아 전문의', authorRole: '소아청소년과 전문의', likes: 412, comments: 56, shares: 88, replies: 15, grade: 'GOLD', createdAt: '2026-05-26T08:30:00Z' },
  { id: 'c6', type: 'user', category: '임신준비', weekTag: undefined, title: '엽산 언제부터 먹어야 하나요? 임신 준비 3개월차', body: '임신 준비 중인데 영양제 추천 부탁드려요. 엽산 외에 뭐 챙기셨나요?', author: '예비맘쏭', authorRole: undefined, likes: 67, comments: 49, shares: 3, replies: 19, grade: undefined, createdAt: '2026-05-25T11:10:00Z' },
  { id: 'c7', type: 'user', category: '육아용품', weekTag: undefined, title: '신생아 필수템 vs 사고 후회한 템 솔직 리뷰', body: '둘째 낳고 보니 정말 필요한 것만 보이네요. 1년 써본 솔직 후기 공유합니다.', author: '두아이맘', authorRole: undefined, likes: 188, comments: 72, shares: 34, replies: 28, grade: undefined, createdAt: '2026-05-24T14:00:00Z' },
  { id: 'c8', type: 'expert', category: '발달', weekTag: undefined, title: '돌 전 아기 언어발달, 이렇게 도와주세요', body: '아기와 눈을 맞추고 반응을 보이는 것만으로도 언어 자극이 됩니다...', author: '최발달 박사', authorRole: '아동발달 전문가', likes: 224, comments: 19, shares: 51, replies: 6, grade: 'SILVER', createdAt: '2026-05-23T09:40:00Z' },
  { id: 'c9', type: 'user', category: '임신', weekTag: '16주차', title: '성별 알게 된 날! 태명 추천 받아요', body: '드디어 딸인 거 확인했어요💕 태명 예쁜 거 추천해주세요!', author: '봄이맘', authorRole: undefined, likes: 156, comments: 103, shares: 8, replies: 41, grade: undefined, createdAt: '2026-05-22T18:25:00Z' },
  { id: 'c10', type: 'user', category: '이유식', weekTag: undefined, title: '중기 이유식 식단표 2주치 공유합니다 (사진多)', body: '직접 만든 중기 이유식 식단표예요. 알러지 체크하면서 진행한 기록 공유!', author: '튼튼이맘', authorRole: undefined, likes: 277, comments: 64, shares: 92, replies: 17, grade: undefined, createdAt: '2026-05-21T10:05:00Z' },
];

export const libraryItems = [
  { id: 'l1', lifecycle: 'prep', lifecycleLabel: '임신준비', category: '영양', title: '임신 준비 영양제 완벽 가이드', summary: '엽산·철분·비타민D, 시기별로 꼭 챙겨야 할 영양제를 정리했습니다.', author: '맘앤베이비 에디터', readMinutes: 5, imageEmoji: '🌱', createdAt: '2026-05-30T09:00:00Z' },
  { id: 'l2', lifecycle: 'prep', lifecycleLabel: '임신준비', category: '건강', title: '난임 검사, 부부가 함께 알아야 할 것', summary: '임신이 잘 안 될 때 고려할 기본 검사와 병원 방문 타이밍.', author: '김산부 전문의', readMinutes: 7, imageEmoji: '🩺', createdAt: '2026-05-28T09:00:00Z' },
  { id: 'l3', lifecycle: 'pregnancy', lifecycleLabel: '임신', category: '주차별', title: '임신 주차별 태아 발달 한눈에 보기', summary: '4주부터 40주까지, 우리 아기는 지금 어떻게 자라고 있을까요?', author: '맘앤베이비 에디터', readMinutes: 8, imageEmoji: '🤰', createdAt: '2026-05-27T09:00:00Z' },
  { id: 'l4', lifecycle: 'pregnancy', lifecycleLabel: '임신', category: '운동', title: '임산부 요가, 주차별 안전 동작', summary: '허리 통증 완화와 순산을 돕는 임신 중 요가 루틴.', author: '이필라 강사', readMinutes: 6, imageEmoji: '🧘', createdAt: '2026-05-26T09:00:00Z' },
  { id: 'l5', lifecycle: 'pregnancy', lifecycleLabel: '임신', category: '영양', title: '임신 중 체중 관리와 식단', summary: '주차별 권장 체중 증가량과 균형 잡힌 식단 구성법.', author: '박영양 영양사', readMinutes: 5, imageEmoji: '🥗', createdAt: '2026-05-25T09:00:00Z' },
  { id: 'l6', lifecycle: 'parenting', lifecycleLabel: '육아', category: '수면', title: '신생아 수면 패턴 이해하기', summary: '밤낮이 바뀐 우리 아기, 수면 리듬을 잡아주는 방법.', author: '박소아 전문의', readMinutes: 6, imageEmoji: '🌙', createdAt: '2026-05-24T09:00:00Z' },
  { id: 'l7', lifecycle: 'parenting', lifecycleLabel: '육아', category: '이유식', title: '초기·중기·후기 이유식 단계별 가이드', summary: '시기별 식재료와 농도, 알러지 체크 방법까지.', author: '맘앤베이비 에디터', readMinutes: 9, imageEmoji: '🍚', createdAt: '2026-05-23T09:00:00Z' },
  { id: 'l8', lifecycle: 'parenting', lifecycleLabel: '육아', category: '발달', title: '월령별 놀이와 발달 자극', summary: '우리 아기 발달 단계에 맞는 놀이로 두뇌를 자극해요.', author: '최발달 박사', readMinutes: 7, imageEmoji: '🧸', createdAt: '2026-05-22T09:00:00Z' },
  { id: 'l9', lifecycle: 'parenting', lifecycleLabel: '육아', category: '건강', title: '영유아 예방접종 스케줄 총정리', summary: '국가필수접종부터 선택접종까지 시기별 체크리스트.', author: '박소아 전문의', readMinutes: 5, imageEmoji: '💉', createdAt: '2026-05-21T09:00:00Z' },
];

export const newsArticles = [
  { id: 'n1', type: 'notice', title: '[공지] 맘앤베이비 멤버십 리뉴얼 오픈 안내', summary: '새로워진 멤버십 사이트와 등급별 혜택을 만나보세요.', createdAt: '2026-05-31T09:00:00Z' },
  { id: 'n2', type: 'news', title: '다자녀 가구 웰컴기프트 혜택 확대', summary: '둘째·셋째 출산 시 받을 수 있는 원타임 혜택이 늘어났습니다.', createdAt: '2026-05-29T09:00:00Z' },
  { id: 'n3', type: 'notice', title: '[공지] 6월 정기 점검 안내 (6/15 02:00~04:00)', summary: '서비스 안정화를 위한 정기 점검이 진행됩니다.', createdAt: '2026-05-28T09:00:00Z' },
  { id: 'n4', type: 'news', title: '전문가 Q&A 코너, 산부인과 전문의 합류', summary: '커뮤니티 전문가 답변에 산부인과·소아과 전문의가 함께합니다.', createdAt: '2026-05-26T09:00:00Z' },
  { id: 'n5', type: 'news', title: '임신·육아 라이브러리 콘텐츠 200건 돌파', summary: '생애주기별 검증된 정보 콘텐츠를 무료로 제공합니다.', createdAt: '2026-05-24T09:00:00Z' },
  { id: 'n6', type: 'notice', title: '[공지] 앱 출시 사전알림 신청 이벤트', summary: '곧 출시될 모바일 앱 사전알림 신청하고 쿠폰 받으세요.', createdAt: '2026-05-22T09:00:00Z' },
];

export const events = [
  { id: 'e1', title: '신규 회원 웰컴 클래스 — 초보맘 영양 세미나', status: 'recruiting', statusLabel: '모집 중', description: '임신·수유기 영양 관리를 전문가와 함께 배우는 온라인 클래스.', startDate: '2026-06-01', endDate: '2026-06-15', imageEmoji: '🎓', participants: 124 },
  { id: 'e2', title: '6월 앰배서더 모집 — 맘앤베이비 서포터즈', status: 'recruiting', statusLabel: '모집 중', description: '브랜드와 함께 성장할 앰배서더를 모집합니다. 다양한 혜택 제공.', startDate: '2026-06-03', endDate: '2026-06-20', imageEmoji: '⭐', participants: 88 },
  { id: 'e3', title: '신생아 수면 워크숍 (초대 이벤트)', status: 'applied', statusLabel: '신청 완료', description: '수면교육 전문가 초청 워크숍. 신청이 마감되었습니다.', startDate: '2026-05-20', endDate: '2026-05-28', imageEmoji: '🌙', participants: 200 },
  { id: 'e4', title: '이유식 레시피 공모전', status: 'applied', statusLabel: '신청 완료', description: '나만의 이유식 레시피를 공유하고 상품을 받아가세요.', startDate: '2026-05-18', endDate: '2026-05-30', imageEmoji: '🍲', participants: 312 },
  { id: 'e5', title: '5월 베이비 페어 사전예약 이벤트', status: 'winner', statusLabel: '당첨 발표', description: '사전예약 당첨자를 발표합니다. 마이페이지에서 확인하세요.', startDate: '2026-05-01', endDate: '2026-05-15', imageEmoji: '🎁', participants: 540 },
  { id: 'e6', title: 'Co-promotion: 유아용품 브랜드 체험단', status: 'winner', statusLabel: '당첨 발표', description: '제휴 브랜드 체험단 당첨자 발표. 축하드립니다!', startDate: '2026-04-25', endDate: '2026-05-10', imageEmoji: '🧴', participants: 150 },
  { id: 'e7', title: '봄맞이 산모 건강 서베이', status: 'review', statusLabel: '후기 보기', description: '참여해주신 분들의 후기를 확인해보세요. 다음 이벤트에 반영됩니다.', startDate: '2026-04-10', endDate: '2026-04-25', imageEmoji: '📝', participants: 420 },
  { id: 'e8', title: '첫 돌 기념 포토 챌린지', status: 'review', statusLabel: '후기 보기', description: '아기의 첫 생일을 기념한 포토 챌린지 후기 모음.', startDate: '2026-03-15', endDate: '2026-04-01', imageEmoji: '📸', participants: 268 },
];
