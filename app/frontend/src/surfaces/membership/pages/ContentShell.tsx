// @file src/surfaces/membership/pages/ContentShell.tsx
// Content placeholder shell (M4 fills community/library/news/events)

import styles from './ContentShell.module.css'

const CONTENT_SECTIONS = [
  {
    icon: '💬',
    title: '커뮤니티',
    desc: '임신·육아 전문가 답변, 주차별 육아 이야기',
    badge: 'M4 예정',
  },
  {
    icon: '📚',
    title: '라이브러리',
    desc: '생애주기별 임신준비·임신·육아 전문 콘텐츠',
    badge: 'M4 예정',
  },
  {
    icon: '📰',
    title: '뉴스',
    desc: '육아·건강·제품 최신 뉴스',
    badge: 'M4 예정',
  },
  {
    icon: '🎪',
    title: '이벤트',
    desc: '모집·당첨·후기 이벤트 참여',
    badge: 'M4 예정',
  },
]

export function ContentShell() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>콘텐츠</h1>
      <p className={styles.subtitle}>
        육아의 모든 것, 맘앤베이비 콘텐츠에서 만나보세요.
      </p>

      <div className={styles.grid}>
        {CONTENT_SECTIONS.map(section => (
          <div key={section.title} className={styles.card}>
            <span className={styles.icon}>{section.icon}</span>
            <div className={styles.info}>
              <div className={styles.titleRow}>
                <h2 className={styles.cardTitle}>{section.title}</h2>
                <span className={styles.badge}>{section.badge}</span>
              </div>
              <p className={styles.desc}>{section.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.notice}>
        📋 이 화면은 UX 방향 제안입니다. M4에서 실제 API 연동 콘텐츠가 채워집니다.
      </div>
    </div>
  )
}
