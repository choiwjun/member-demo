// @file src/surfaces/godomall/GodomallPage.tsx
// 자사몰 (고도몰 시뮬레이션) surface
// Reads same localStorage token → proves SSO session sharing

import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import styles from './GodomallPage.module.css'

const PRODUCTS = [
  { id: 1, name: '프리미엄 모유수유 브라', price: '32,000원', badge: '인기', img: '👙' },
  { id: 2, name: '유기농 아기 로션 세트',  price: '24,500원', badge: '신규', img: '🧴' },
  { id: 3, name: '임산부 철분제 3개월분',  price: '48,000원', badge: '',    img: '💊' },
  { id: 4, name: '신생아 순면 바디수트',   price: '15,800원', badge: '베스트', img: '👶' },
  { id: 5, name: '엄마 쿨 산후조리원복',   price: '38,000원', badge: '',    img: '👗' },
  { id: 6, name: '아기 아토피 크림',       price: '22,000원', badge: 'MD추천', img: '🌿' },
]

export function GodomallPage() {
  const { member, sessionValid, loading } = useAuth()
  const navigate = useNavigate()

  return (
    <div className={styles.page}>
      {/* Store header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span>🛒</span>
            <span className={styles.storeName}>맘앤베이비 자사몰</span>
            <span className={styles.godoLabel}>고도몰 시뮬</span>
          </div>

          {/* SSO session status */}
          <div className={styles.ssoStatus} data-valid={sessionValid ?? false}>
            {loading ? (
              <span>세션 확인 중...</span>
            ) : sessionValid && member ? (
              <span>👤 {member.name} 님 로그인 중</span>
            ) : (
              <button className={styles.loginPrompt} onClick={() => navigate('/membership/login')}>
                로그인 →
              </button>
            )}
          </div>
        </div>
      </header>

      {/* SSO proof banner */}
      <div className={styles.ssoBanner} data-valid={sessionValid ?? false}>
        {sessionValid && member ? (
          <div className={styles.bannerContent}>
            <span className={styles.bannerDot} />
            <div>
              <strong>SSO 세션 유효</strong> — 멤버십 로그인 토큰이 자사몰에서도 인식됩니다.
              <span className={styles.bannerMeta}> 토큰 키: demo_sso_token</span>
            </div>
          </div>
        ) : (
          <div className={styles.bannerContent}>
            <span className={styles.bannerDotOff} />
            <span>멤버십에서 로그인하면 이 화면에도 자동 반영됩니다.</span>
          </div>
        )}
      </div>

      {/* Category nav */}
      <nav className={styles.categoryNav}>
        {['전체', '임산부', '신생아', '건강식품', '육아용품', '의류'].map(cat => (
          <button key={cat} className={styles.catBtn} data-active={cat === '전체'}>
            {cat}
          </button>
        ))}
      </nav>

      {/* Products grid */}
      <main className={styles.products}>
        {PRODUCTS.map(p => (
          <div key={p.id} className={styles.productCard}>
            <div className={styles.productImg}>{p.img}</div>
            {p.badge && <span className={styles.productBadge}>{p.badge}</span>}
            <div className={styles.productInfo}>
              <p className={styles.productName}>{p.name}</p>
              <p className={styles.productPrice}>{p.price}</p>
            </div>
            <button className={styles.cartBtn}>장바구니</button>
          </div>
        ))}
      </main>

      {/* Footer note */}
      <div className={styles.footerNote}>
        📌 이 화면은 고도몰 자사몰 시뮬레이션입니다. 실제 구매는 불가합니다.
      </div>
    </div>
  )
}
