// @file src/surfaces/membership/pages/HomePage.tsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Gift, Baby, Star, BookOpen } from 'lucide-react'
import { memberApi, type TierInfo } from '../../../lib/api'
import { useAuth } from '../../../lib/AuthContext'
import { TierProgress } from '../../../components/TierProgress'
import styles from './HomePage.module.css'

const QUICK_LINKS = [
  { to:'/membership/mypage',  label:'자녀 등록',   Icon:Baby,     desc:'혜택 받기' },
  { to:'/membership/coupons', label:'쿠폰함',       Icon:Gift,     desc:'보유 쿠폰' },
  { to:'/membership/content', label:'콘텐츠',       Icon:BookOpen, desc:'육아 정보' },
  { to:'/membership/mypage',  label:'내 등급',      Icon:Star,     desc:'혜택 확인' },
]

const BENEFIT_MAP = [
  { order:'첫째', benefit:'웰컴기프트', color:'var(--tier-bronze-bg)', textColor:'var(--tier-bronze)' },
  { order:'둘째', benefit:'DTC 번들쿠폰', color:'var(--tier-silver-bg)', textColor:'var(--tier-silver)' },
  { order:'셋째+', benefit:'다자녀 프리미엄', color:'var(--tier-gold-bg)', textColor:'var(--tier-gold)' },
]

export function HomePage() {
  const { member } = useAuth()
  const navigate = useNavigate()
  const [tier, setTier] = useState<TierInfo | string | null>(null)

  useEffect(() => {
    if (member) memberApi.getMe().then(r => { if (r.ok) setTier(r.data.tier) })
  }, [member])

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        {member ? (
          <>
            <p className={styles.heroGreeting}>안녕하세요,</p>
            <h1 className={styles.heroName}>{member.name} 님</h1>
            {member.status === 'pending' && (
              <div className={styles.pendingBanner}>
                서류 검토 중입니다. 승인 완료 후 모든 혜택이 활성화됩니다.
              </div>
            )}
          </>
        ) : (
          <>
            <p className={styles.heroTagline}>임신·출산·육아의 모든 순간</p>
            <h1 className={styles.heroTitle}>맘앤베이비 멤버십</h1>
            <button className={styles.heroCtaBtn} onClick={() => navigate('/membership/login')}>
              멤버십 시작하기
              <ChevronRight size={16} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </>
        )}
      </section>

      {/* Quick links */}
      <nav className={styles.quickGrid} aria-label="빠른 메뉴">
        {QUICK_LINKS.map(({ to, label, Icon, desc }) => (
          <button key={label} className={styles.quickItem} onClick={() => navigate(to)}>
            <div className={styles.quickIconWrap} aria-hidden="true">
              <Icon size={20} strokeWidth={1.75} />
            </div>
            <span className={styles.quickLabel}>{label}</span>
            <span className={styles.quickDesc}>{desc}</span>
          </button>
        ))}
      </nav>

      {/* Tier progress — only when logged in */}
      {member && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>나의 등급</h2>
            <button className={styles.sectionMore} onClick={() => navigate('/membership/mypage')}>
              상세 <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
          <TierProgress grade={member.grade} tier={tier} />
        </section>
      )}

      {/* Benefits */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>자녀수별 혜택</h2>
        <div className={styles.benefitList}>
          {BENEFIT_MAP.map(b => (
            <div key={b.order} className={styles.benefitRow}
              style={{ background: b.color }}>
              <span className={styles.benefitOrder} style={{ color: b.textColor }}>{b.order}</span>
              <span className={styles.benefitName}>{b.benefit}</span>
              <ChevronRight size={14} strokeWidth={2.5} className={styles.benefitArrow} aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
