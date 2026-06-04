// @file .../content/NewsPage.tsx
// 뉴스 — GET /content/news

import { useEffect, useState } from 'react'
import { Megaphone, Newspaper } from 'lucide-react'
import { contentApi, type NewsArticle } from '../../../../lib/api'
import uiStyles from '../../../../components/ui.module.css'
import styles from './NewsPage.module.css'

const SEED_NEWS: NewsArticle[] = [
  { id:'n1', type:'notice', title:'[공지] 맘앤베이비 멤버십 정식 오픈 안내', summary:'2025년 6월 1일부터 멤버십 서비스를 정식 오픈합니다. 많은 관심과 참여 부탁드립니다.', createdAt:'2025-06-01T09:00:00Z' },
  { id:'n2', type:'news',   title:'임신 중 커피 섭취, 하루 200mg 이하로', summary:'WHO 최신 가이드라인에 따르면 임신 중 카페인 섭취는 하루 200mg 이하를 권고합니다.', createdAt:'2025-05-28T10:00:00Z' },
  { id:'n3', type:'notice', title:'[공지] 앱 업데이트 2.1.0 — 쿠폰함 개선', summary:'쿠폰 만료일 알림, 자동 적용 기능이 추가되었습니다. 앱 스토어에서 업데이트해 주세요.', createdAt:'2025-05-25T11:00:00Z' },
  { id:'n4', type:'news',   title:'다자녀 가정 보육료 지원 2026년부터 확대', summary:'정부가 셋째 이상 자녀에 대한 보육료 지원을 월 50만원으로 확대한다고 발표했습니다.', createdAt:'2025-05-22T09:00:00Z' },
  { id:'n5', type:'news',   title:'신생아 아토피 예방을 위한 보습제 사용법', summary:'생후 2주부터 정기적으로 보습제를 바르면 아토피 발생률을 최대 50% 줄일 수 있다는 연구 결과가 나왔습니다.', createdAt:'2025-05-20T14:00:00Z' },
  { id:'n6', type:'notice', title:'[공지] 5월 이벤트 당첨자 발표', summary:'5월 "우리 아기 100일 사진" 이벤트 당첨자를 발표합니다. 마이페이지에서 확인해 주세요.', createdAt:'2025-05-18T12:00:00Z' },
]

const TYPE_TABS = [
  { value: 'all',    label: '전체' },
  { value: 'notice', label: '공지' },
  { value: 'news',   label: '뉴스' },
]

export function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [loading, setLoading]   = useState(true)
  const [typeFilter, setTypeFilter] = useState<'all'|'notice'|'news'>('all')

  useEffect(() => {
    setLoading(true)
    contentApi.getNews().then(res => {
      setLoading(false)
      if (res.ok && res.data.articles.length > 0) setArticles(res.data.articles)
      else setArticles(SEED_NEWS)
    })
  }, [])

  const shown = typeFilter === 'all' ? articles : articles.filter(a => a.type === typeFilter)

  return (
    <div className={styles.page}>
      <div className={styles.typeTabs}>
        {TYPE_TABS.map(t => (
          <button
            key={t.value}
            className={styles.typeTab}
            data-active={typeFilter === t.value}
            onClick={() => setTypeFilter(t.value as typeof typeFilter)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.skelList}>
          {[1,2,3,4].map(i => <div key={i} className={`${uiStyles.skel} ${styles.skelItem}`} />)}
        </div>
      ) : (
        <div className={styles.list}>
          {shown.map(article => (
            <div key={article.id} className={styles.item} data-type={article.type}>
              <div className={styles.itemLeft}>
                <span className={`${uiStyles.badge} ${article.type==='notice' ? uiStyles.badgeInfo : uiStyles.badgeNeutral}`}>
                  {article.type === 'notice'
                    ? <Megaphone size={10} strokeWidth={2.5} aria-hidden="true" />
                    : <Newspaper size={10} strokeWidth={2.5} aria-hidden="true" />}
                  {article.type === 'notice' ? '공지' : '뉴스'}
                </span>
                <div>
                  <h3 className={styles.itemTitle}>{article.title}</h3>
                  <p className={styles.itemSummary}>{article.summary}</p>
                  <p className={styles.itemDate}>
                    {new Date(article.createdAt).toLocaleDateString('ko-KR', { year:'numeric', month:'long', day:'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {shown.length === 0 && (
            <div className={styles.empty}>해당하는 글이 없습니다.</div>
          )}
        </div>
      )}
    </div>
  )
}
