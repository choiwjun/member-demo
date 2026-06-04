// @file src/surfaces/godomall/GodomallApp.tsx
// 자사몰(고도몰 시뮬) — 성의 있는 상품 그리드 + SSO 확인

import { useState } from 'react'
import { ShoppingCart, Search, Tag } from 'lucide-react'
import { useAuth } from '../../lib/AuthContext'
import styles from './GodomallApp.module.css'

const CATEGORIES = ['전체', '임산부', '신생아', '건강', '의류', '용품']

const PRODUCTS = [
  { id:1, name:'프리미엄 유기농 아기 로션',     price:28000, badge:'베스트', gradient:1, img:'/images/products/p1.jpg' },
  { id:2, name:'임산부 철분제 3개월 세트',      price:45000, badge:'',      gradient:2, img:'/images/products/p2.jpg' },
  { id:3, name:'신생아 100% 순면 바디수트 5종', price:32000, badge:'신규',  gradient:3, img:'/images/products/p3.jpg' },
  { id:4, name:'임산부 산전·산후 복대',         price:38000, badge:'',      gradient:4, img:'/images/products/p4.jpg' },
  { id:5, name:'아기 천연 아토피 크림',         price:22000, badge:'MD추천', gradient:5, img:'/images/products/p5.jpg' },
  { id:6, name:'모유수유 브라 2종 세트',        price:34000, badge:'',      gradient:1, img:'/images/products/p6.jpg' },
  { id:7, name:'임산부 DHA 오메가3',           price:52000, badge:'인기',   gradient:2, img:'/images/products/p7.jpg' },
  { id:8, name:'신생아 무형광 이불 세트',       price:68000, badge:'',      gradient:3, img:'/images/products/p8.jpg' },
]

const gradientClass = ['', styles.g1, styles.g2, styles.g3, styles.g4, styles.g5]

// 실제 상품 이미지 + 로드 실패 시 그라데이션 폴백 (데모 무중단)
function ProductImage({ p }: { p: (typeof PRODUCTS)[number] }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={`${styles.productImg} ${gradientClass[p.gradient]}`}>
      {!failed && (
        <img
          src={p.img}
          alt={p.name}
          className={styles.productImgEl}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      {p.badge && <span className={styles.productBadge}>{p.badge}</span>}
    </div>
  )
}

export function GodomallApp() {
  const { member, sessionValid } = useAuth()

  return (
    <div className={styles.page}>
      {/* SSO proof banner */}
      <div className={styles.ssoBanner} data-active={sessionValid === true}>
        <div className={styles.ssoDot} aria-hidden="true" />
        {sessionValid && member
          ? <>멤버십 회원 <strong>{member.name}</strong> 님으로 자동 로그인 되었습니다. <span className={styles.ssoNote}>동일 SSO 토큰 공유 중</span></>
          : <>멤버십에서 로그인하면 자사몰에도 자동 로그인됩니다.</>
        }
      </div>

      {/* Search bar */}
      <div className={styles.searchRow}>
        <div className={styles.searchBox}>
          <Search size={16} strokeWidth={2} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.searchInput}
            placeholder="상품 검색"
            aria-label="상품 검색"
          />
        </div>
        <button className={styles.cartBtn} aria-label="장바구니">
          <ShoppingCart size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Category chips */}
      <div className={styles.cats} role="list" aria-label="카테고리">
        {CATEGORIES.map((c, i) => (
          <button key={c} role="listitem"
            className={`${styles.cat} ${i === 0 ? styles.catActive : ''}`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Hero banner */}
      <div className={styles.hero} aria-hidden="true">
        <div className={styles.heroText}>
          <p className={styles.heroSub}>맘앤베이비 멤버십 회원 전용</p>
          <h2 className={styles.heroTitle}>5월 특별 혜택전</h2>
          <p className={styles.heroMeta}>멤버십 등급별 추가 할인 적용</p>
        </div>
        <div className={styles.heroVisual} />
      </div>

      {/* Products grid */}
      <section aria-label="상품 목록">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>추천 상품</h2>
          <span className={styles.sectionMeta}>{PRODUCTS.length}개 상품</span>
        </div>
        <div className={styles.grid}>
          {PRODUCTS.map(p => (
            <article key={p.id} className={styles.productCard}>
              <ProductImage p={p} />
              <div className={styles.productInfo}>
                <p className={styles.productName}>{p.name}</p>
                <div className={styles.productPriceRow}>
                  <span className={styles.productPrice}>{p.price.toLocaleString()}원</span>
                  {member && (
                    <span className={styles.memberDiscount}>
                      <Tag size={10} strokeWidth={2.5} aria-hidden="true" />
                      회원 할인
                    </span>
                  )}
                </div>
              </div>
              <button className={styles.addToCart} aria-label={`${p.name} 장바구니에 담기`}>
                장바구니 담기
              </button>
            </article>
          ))}
        </div>
      </section>

      <p className={styles.simNote}>고도몰 Open API 연동 시뮬레이션 화면입니다.</p>
    </div>
  )
}
