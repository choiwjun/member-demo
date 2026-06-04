// @file CouponWallet.tsx — GET /members/me/coupons
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gift, Tag, ShoppingBag, Star } from 'lucide-react'
import { memberApi, type Coupon } from '../../../lib/api'
import { useAuth } from '../../../lib/AuthContext'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import styles from './CouponWallet.module.css'

const TYPE_META: Record<string, { label:string; Icon:typeof Gift; color:string; bg:string }> = {
  welcome:    { label:'웰컴기프트',     Icon:Gift,       color:'var(--tier-bronze)', bg:'var(--tier-bronze-bg)' },
  dtc_bundle: { label:'DTC 번들쿠폰',  Icon:ShoppingBag, color:'var(--tier-silver)', bg:'var(--tier-silver-bg)' },
  multichild: { label:'다자녀 프리미엄',Icon:Star,        color:'var(--tier-gold)',   bg:'var(--tier-gold-bg)' },
}

export function CouponWallet() {
  const { member } = useAuth()
  const navigate = useNavigate()
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)

  useEffect(() => {
    if (!member) { navigate('/membership/login'); return }
    memberApi.getCoupons().then(res => {
      setLoading(false)
      if (res.ok) setCoupons(res.data.coupons)
      else setError(res.error.message)
    })
  }, [member])

  if (!member) return null

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>쿠폰함</h1>
        {coupons.length > 0 && (
          <span className={`${uiStyles.badge} ${uiStyles.badgePrimary}`}>{coupons.length}개</span>
        )}
      </div>

      {loading && (
        <div className={styles.skelList}>
          {[1,2,3].map(i=>(
            <div key={i} className={`${uiStyles.skel} ${styles.skelItem}`} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className={styles.errorBanner} role="alert">{error}</div>
      )}

      {!loading && !error && coupons.length === 0 && (
        <div className={styles.empty}>
          <Tag size={40} strokeWidth={1.25} className={styles.emptyIcon} aria-hidden="true" />
          <h2 className={styles.emptyTitle}>보유 쿠폰이 없습니다</h2>
          <p className={styles.emptyDesc}>자녀를 등록하면 자녀수별 혜택 쿠폰이 자동 발급됩니다.</p>
          <Btn variant="soft" size="sm" onClick={() => navigate('/membership/mypage')}>
            자녀 등록하기
          </Btn>
        </div>
      )}

      {!loading && coupons.length > 0 && (
        <div className={styles.list}>
          {coupons.map(coupon => {
            const meta = TYPE_META[coupon.type] ?? { label:coupon.type, Icon:Tag, color:'var(--ink-muted)', bg:'var(--surface)' }
            const { Icon } = meta
            return (
              <div key={coupon.id} className={styles.couponCard}
                style={{ background: meta.bg }}>
                <div className={styles.couponLeft}>
                  <div className={styles.couponIconWrap} style={{ color: meta.color }}>
                    <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div>
                    <p className={styles.couponType} style={{ color: meta.color }}>{meta.label}</p>
                    <p className={styles.couponTitle}>{coupon.title}</p>
                    <p className={styles.couponDate}>
                      {new Date(coupon.issuedAt).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'})} 발급
                    </p>
                  </div>
                </div>
                <span className={`${uiStyles.badge} ${uiStyles.badgeSuccess}`}>사용 가능</span>
              </div>
            )
          })}
        </div>
      )}

      <p className={styles.notice}>쿠폰은 고도몰 API를 통해 자동 발급됩니다.</p>
    </div>
  )
}
