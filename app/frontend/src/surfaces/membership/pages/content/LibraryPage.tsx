// @file .../content/LibraryPage.tsx
// 라이브러리 — GET /content/library
// 생애주기(임신준비/임신/육아) 탭 + 관심사 필터 + 카드 그리드

import { useEffect, useState } from 'react'
import { BookOpen, ArrowLeft } from 'lucide-react'
import { contentApi, type LibraryItem } from '../../../../lib/api'
import uiStyles from '../../../../components/ui.module.css'
import styles from './LibraryPage.module.css'

// gradient index 1-5 cycling
const GI = (id: string) => ((id.charCodeAt(id.length-1) % 5) + 1) as 1|2|3|4|5

const SEED_ITEMS: LibraryItem[] = [
  { id:'l1', lifecycle:'prep',      lifecycleLabel:'임신준비', category:'영양',    title:'임신 준비를 위한 필수 영양소 가이드',      summary:'엽산, 철분, 칼슘 — 임신 준비 단계에서 꼭 챙겨야 할 영양소를 전문가가 정리했습니다.',           author:'박미라 전문의', readMinutes:5,  imageEmoji:'🥗', createdAt:'2025-05-20T00:00:00Z' },
  { id:'l2', lifecycle:'prep',      lifecycleLabel:'임신준비', category:'심리',    title:'임신 준비 스트레스 관리법',                summary:'임신을 기다리는 기간의 불안과 스트레스를 건강하게 다루는 방법.',                                  author:'김수진 상담사', readMinutes:4,  imageEmoji:'🧘', createdAt:'2025-05-19T00:00:00Z' },
  { id:'l3', lifecycle:'pregnancy', lifecycleLabel:'임신',    category:'영양',    title:'임신 1분기 식단 완벽 가이드',              summary:'입덧을 줄이면서도 태아에게 필요한 영양을 공급하는 음식 리스트와 레시피.',                       author:'이정민 영양사', readMinutes:7,  imageEmoji:'🍎', createdAt:'2025-05-18T00:00:00Z' },
  { id:'l4', lifecycle:'pregnancy', lifecycleLabel:'임신',    category:'운동',    title:'임신 중 안전한 운동 — 주차별 가이드',      summary:'임신 14주부터 가능한 운동과 하면 안 되는 운동을 주차별로 정리했습니다.',                        author:'최재원 스포츠의학', readMinutes:6, imageEmoji:'🏊', createdAt:'2025-05-17T00:00:00Z' },
  { id:'l5', lifecycle:'pregnancy', lifecycleLabel:'임신',    category:'심리',    title:'출산 불안 극복하기',                       summary:'처음 출산을 앞두고 느끼는 공포와 불안을 이해하고 극복하는 법.',                                  author:'정소영 심리사', readMinutes:5,  imageEmoji:'💆', createdAt:'2025-05-16T00:00:00Z' },
  { id:'l6', lifecycle:'parenting', lifecycleLabel:'육아',    category:'수면',    title:'신생아 수면 교육의 모든 것',               summary:'퍼버법부터 무눈물 수면 교육까지 — 우리 아기에게 맞는 방법 찾기.',                              author:'조현지 수면 전문가', readMinutes:8, imageEmoji:'😴', createdAt:'2025-05-15T00:00:00Z' },
  { id:'l7', lifecycle:'parenting', lifecycleLabel:'육아',    category:'이유식', title:'6개월 이유식 시작 완전 가이드',             summary:'초기 이유식 재료 선택, 알레르기 확인 방법, 조리 도구까지 한 번에 정리.',                        author:'강혜림 소아과', readMinutes:10, imageEmoji:'🥣', createdAt:'2025-05-14T00:00:00Z' },
  { id:'l8', lifecycle:'parenting', lifecycleLabel:'육아',    category:'발달',   title:'월령별 아기 발달 체크리스트',               summary:'생후 0~12개월 아기가 달성해야 할 발달 이정표를 월령별로 정리했습니다.',                          author:'박지수 소아청소년과', readMinutes:6, imageEmoji:'📈', createdAt:'2025-05-13T00:00:00Z' },
]

type Lifecycle = 'prep' | 'pregnancy' | 'parenting'
const LIFECYCLE_TABS: { value: Lifecycle; label: string; icon: string }[] = [
  { value:'prep',      label:'임신준비', icon:'🌱' },
  { value:'pregnancy', label:'임신',    icon:'🤰' },
  { value:'parenting', label:'육아',    icon:'👶' },
]

export function LibraryPage() {
  const [items, setItems]     = useState<LibraryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState<Lifecycle>('pregnancy')
  const [category, setCategory] = useState('전체')
  const [detail, setDetail]   = useState<LibraryItem | null>(null)

  useEffect(() => {
    setLoading(true)
    contentApi.getLibrary().then(res => {
      setLoading(false)
      if (res.ok && res.data.items.length > 0) setItems(res.data.items)
      else setItems(SEED_ITEMS)
    })
  }, [])

  const filtered = items.filter(i => i.lifecycle === tab)
  const categories = ['전체', ...Array.from(new Set(filtered.map(i => i.category)))]
  const shown = category === '전체' ? filtered : filtered.filter(i => i.category === category)

  if (detail) {
    return (
      <div className={styles.detail}>
        <button className={styles.backBtn} onClick={() => setDetail(null)}>
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          목록
        </button>
        <div className={styles.detailHero}>
          <div className={`${styles.detailThumb} ${uiStyles['thumbGradient' + GI(detail.id)]}`}>
            <BookOpen size={32} strokeWidth={1.25} aria-hidden="true" className={styles.cardImgIcon} />
          </div>
          <div className={styles.detailMeta}>
            <span className={styles.detailLifecycle}>{detail.lifecycleLabel}</span>
            <span className={styles.detailCategory}>{detail.category}</span>
          </div>
          <h1 className={styles.detailTitle}>{detail.title}</h1>
          <p className={styles.detailAuthor}>{detail.author} · {detail.readMinutes}분 읽기</p>
        </div>
        <div className={styles.detailBody}>
          <p>{detail.summary}</p>
          <p className={styles.detailPlaceholder}>
            전체 콘텐츠는 서비스 오픈 시 채워집니다. 현재는 요약 미리보기입니다.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {/* Lifecycle tabs */}
      <div className={styles.lifecycleTabs}>
        {LIFECYCLE_TABS.map(t => (
          <button
            key={t.value}
            className={styles.lifecycleTab}
            data-active={tab === t.value}
            onClick={() => { setTab(t.value); setCategory('전체') }}
          >
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Category chips */}
      <div className={styles.catRow}>
        {categories.map(cat => (
          <button
            key={cat}
            className={styles.catChip}
            data-active={category === cat}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.skelGrid}>
          {[1,2,3,4].map(i => <div key={i} className={`${uiStyles.skel} ${styles.skelCard}`} />)}
        </div>
      ) : (
        <div className={styles.grid}>
          {shown.map(item => (
            <button
              key={item.id}
              className={styles.card}
              onClick={() => setDetail(item)}
            >
              <div className={`${styles.cardImg} ${uiStyles['thumbGradient' + GI(item.id)]}`}>
                <BookOpen size={28} strokeWidth={1.25} aria-hidden="true" className={styles.cardImgIcon} />
              </div>
              <div className={styles.cardInfo}>
                <div className={styles.cardMeta}>
                  <span className={styles.cardCat}>{item.category}</span>
                  <span className={styles.cardTime}>{item.readMinutes}분</span>
                </div>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardSummary}>{item.summary}</p>
                <p className={styles.cardAuthor}>{item.author}</p>
              </div>
            </button>
          ))}
          {shown.length === 0 && (
            <div className={styles.empty}>해당 콘텐츠가 없습니다.</div>
          )}
        </div>
      )}
    </div>
  )
}
