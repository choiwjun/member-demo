// @file .../content/CommunityPage.tsx — lucide icons, no emoji

import { useEffect, useState } from 'react'
import { Heart, MessageCircle, Share2, CornerUpLeft, Stethoscope, PenLine, Lock } from 'lucide-react'
import { contentApi, type CommunityPost } from '../../../../lib/api'
import { useAuth } from '../../../../lib/AuthContext'
import uiStyles from '../../../../components/ui.module.css'
import styles from './CommunityPage.module.css'

// Fallback seed when backend not running
const SEED_POSTS: CommunityPost[] = [
  { id:'c1', type:'user', category:'임신', title:'임신 10주차인데 입덧이 너무 심해요 😭', body:'아침마다 구역질이 심해서 출근이 힘드네요. 비슷한 경험 있으신 분 계신가요?', author:'예비맘지은', likes:42, comments:18, shares:3, replies:12, weekTag:'10주차', createdAt:'2025-05-28T09:00:00Z' },
  { id:'c2', type:'expert', category:'모유수유', title:'[전문가] 초유의 중요성과 올바른 수유 자세', body:'초유에는 면역 물질이 풍부하게 들어 있어 신생아 면역력에 큰 도움이 됩니다.', author:'이정민 수유 전문가', authorRole:'전문가', likes:128, comments:34, shares:19, replies:22, createdAt:'2025-05-27T14:00:00Z' },
  { id:'c3', type:'user', category:'이유식', title:'6개월 이유식 시작, 어떤 재료부터 써야 하나요?', body:'소아과 의사 선생님은 쌀미음부터 시작하라고 하던데, 다들 어떻게 시작하셨어요?', author:'첫아기도전중', likes:67, comments:29, shares:8, replies:15, weekTag:'6개월', grade:'SILVER', createdAt:'2025-05-26T11:00:00Z' },
  { id:'c4', type:'expert', category:'임신', title:'[전문가] 임신 중 안전한 운동 가이드', body:'임신 14주 이후부터는 저강도 유산소 운동을 적극 권장합니다. 수영, 워킹이 가장 좋습니다.', author:'박미라 산부인과 전문의', authorRole:'전문가', likes:203, comments:56, shares:41, createdAt:'2025-05-25T16:00:00Z' },
  { id:'c5', type:'user', category:'육아', title:'둘째 낳고 첫째 질투심 어떻게 다루셨나요?', body:'둘째 6개월됐는데 첫째가 엄마한테 너무 달라붙어요. 따로 놀이 시간 주는 게 도움이 될까요?', author:'두아이맘', likes:89, comments:45, shares:12, replies:31, createdAt:'2025-05-24T10:00:00Z' },
  { id:'c6', type:'user', category:'임신준비', title:'임신 준비 중인데 엽산 언제부터 먹어야 할까요?', body:'임신 계획 중인데 엽산 복용 시기가 궁금합니다. 계획임신부터 먹는 게 맞나요?', author:'꿈꾸는예비맘', likes:55, comments:23, shares:6, weekTag:'임신준비', createdAt:'2025-05-23T09:00:00Z' },
]

const CATEGORIES = ['전체', '임신준비', '임신', '이유식', '모유수유', '육아']
const POST_TYPES = [
  { value: 'all',    label: '전체' },
  { value: 'user',   label: '유저 이야기' },
  { value: 'expert', label: '전문가 답변' },
]

export function CommunityPage() {
  const { member } = useAuth()
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [loading, setLoading] = useState(true)
  const [typeTab, setTypeTab] = useState<'all'|'user'|'expert'>('all')
  const [category, setCategory] = useState('전체')
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    contentApi.getCommunity().then(res => {
      setLoading(false)
      if (res.ok && res.data.posts.length > 0) {
        setPosts(res.data.posts)
      } else {
        setPosts(SEED_POSTS)
      }
    })
  }, [])

  const filtered = posts.filter(p => {
    const matchType = typeTab === 'all' || p.type === typeTab
    const matchCat  = category === '전체' || p.category === category
    return matchType && matchCat
  })

  return (
    <div className={styles.page}>
      {/* Type tabs */}
      <div className={styles.typeTabs}>
        {POST_TYPES.map(t => (
          <button
            key={t.value}
            className={styles.typeTab}
            data-active={typeTab === t.value}
            onClick={() => setTypeTab(t.value as typeof typeTab)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className={styles.catScroll}>
        {CATEGORIES.map(cat => (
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
        <div className={styles.skelList}>
          {[1,2,3].map(i => <div key={i} className={`${uiStyles.skel} ${styles.skelItem}`} />)}
        </div>
      ) : (
        <div className={styles.list}>
          {filtered.length === 0 ? (
            <div className={styles.empty}>
              <p>해당하는 게시글이 없습니다.</p>
            </div>
          ) : filtered.map(post => (
            <PostCard
              key={post.id}
              post={post}
              memberGrade={member?.grade}
              expanded={expanded === post.id}
              onToggle={() => setExpanded(expanded === post.id ? null : post.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function PostCard({
  post, memberGrade, expanded, onToggle
}: {
  post: CommunityPost
  memberGrade?: string
  expanded: boolean
  onToggle: () => void
}) {
  const GRADE_ORDER = ['BRONZE','SILVER','GOLD','VIP']
  const locked = post.grade &&
    (!memberGrade || GRADE_ORDER.indexOf(memberGrade) < GRADE_ORDER.indexOf(post.grade))

  return (
    <article className={`${styles.card} ${post.type === 'expert' ? styles.expertCard : ''} ${locked ? styles.lockedCard : ''}`}>
      {/* Header */}
      <div className={styles.cardTop}>
        <div className={styles.cardMeta}>
          {post.type === 'expert' && (
            <span className={styles.expertBadge}>전문가</span>
          )}
          {post.weekTag && (
            <span className={styles.weekTag}>{post.weekTag}</span>
          )}
          {post.grade && (
            <span className={styles.gradeBadge} data-grade={post.grade}>{post.grade}+</span>
          )}
          <span className={styles.categoryTag}>{post.category}</span>
        </div>
        <button
          className={styles.cardTitle}
          onClick={locked ? undefined : onToggle}
          aria-expanded={!locked ? expanded : undefined}
        >
          {locked && <Lock size={13} strokeWidth={2} aria-hidden="true" style={{ flexShrink:0, opacity:.45, marginRight:4 }} />}
          {post.title}
        </button>
        {locked && (
          <p className={styles.lockedMsg}>{post.grade} 등급 이상 열람 가능합니다.</p>
        )}
      </div>

      {/* Expanded body */}
      {expanded && !locked && (
        <div className={styles.cardBody}>
          <p>{post.body}</p>
        </div>
      )}

      {/* Footer: stats */}
      <div className={styles.cardFooter}>
        <span className={styles.author}>
          {post.authorRole
            ? <Stethoscope size={12} strokeWidth={2} aria-hidden="true" />
            : <PenLine size={12} strokeWidth={2} aria-hidden="true" />}
          {post.author}
        </span>
        <div className={styles.stats}>
          <span className={styles.stat}><Heart size={12} strokeWidth={1.75} aria-hidden="true" />{post.likes}</span>
          <span className={styles.stat}><MessageCircle size={12} strokeWidth={1.75} aria-hidden="true" />{post.comments}</span>
          {post.replies != null && <span className={styles.stat}><CornerUpLeft size={12} strokeWidth={1.75} aria-hidden="true" />{post.replies}</span>}
          <span className={styles.stat}><Share2 size={12} strokeWidth={1.75} aria-hidden="true" />{post.shares}</span>
        </div>
        <button className={styles.subscribeBtn}>구독</button>
      </div>
    </article>
  )
}

