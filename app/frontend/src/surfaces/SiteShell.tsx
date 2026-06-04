// @file src/surfaces/SiteShell.tsx
// ★ 분할화면 폐기 — 멤버십 풀스크린 + [멤버십|자사몰] 세그먼트 pill
// SSO 인디케이터: 계정 칩 + "멤버십 계정으로 자동 로그인 · SSO" 배지
// 전환: fade+8px slide (prefers-reduced-motion: instant)

import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Store, Users, ChevronDown, LogOut, LogIn } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { MembershipApp } from './membership/MembershipApp'
import { GodomallApp } from './godomall/GodomallApp'
import styles from './SiteShell.module.css'

type Site = 'membership' | 'godomall'

export function SiteShell() {
  const { member, sessionValid, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [site, setSite] = useState<Site>('membership')
  const [animating, setAnimating] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function switchSite(next: Site) {
    if (next === site) return
    setAnimating(true)
    setTimeout(() => {
      setSite(next)
      setAnimating(false)
    }, 160)
  }

  async function handleLogout() {
    setAccountOpen(false)
    await logout()
    navigate('/membership/login')
  }

  const tierLabel: Record<string, string> = {
    BRONZE: '브론즈', SILVER: '실버', GOLD: '골드', VIP: 'VIP'
  }

  return (
    <div className={styles.shell}>
      {/* ── Global top bar ───────────────────────────────── */}
      <header className={styles.topbar} role="banner">
        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandMark} aria-hidden="true" />
          <span className={styles.brandName}>맘앤베이비</span>
        </div>

        {/* Segment pill */}
        <nav className={styles.segmentPill} aria-label="사이트 전환">
          <button
            className={`${styles.seg} ${site === 'membership' ? styles.segActive : ''}`}
            onClick={() => switchSite('membership')}
            aria-current={site === 'membership' ? 'page' : undefined}
          >
            <Users size={14} strokeWidth={2} aria-hidden="true" />
            멤버십
          </button>
          <button
            className={`${styles.seg} ${site === 'godomall' ? styles.segActive : ''}`}
            onClick={() => switchSite('godomall')}
            aria-current={site === 'godomall' ? 'page' : undefined}
          >
            <Store size={14} strokeWidth={2} aria-hidden="true" />
            자사몰
          </button>
        </nav>

        {/* Right: SSO indicator + account chip */}
        <div className={styles.right}>
          {/* SSO status dot */}
          {!loading && (
            <div
              className={styles.ssoChip}
              data-valid={sessionValid === true}
              title={sessionValid ? 'SSO 세션 유효 — 두 사이트에서 동일 토큰 공유' : 'SSO 미로그인'}
            >
              <ShieldCheck size={13} strokeWidth={2.5} aria-hidden="true" />
              <span>{sessionValid ? 'SSO 활성' : 'SSO 비활성'}</span>
            </div>
          )}

          {/* Account chip */}
          {member ? (
            <div className={styles.accountWrap} ref={accountRef}>
              <button
                className={styles.accountChip}
                onClick={() => setAccountOpen(o => !o)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <div className={styles.accountAvatar} aria-hidden="true">
                  {member.name[0]}
                </div>
                <span className={styles.accountName}>{member.name}</span>
                {member.grade && (
                  <span className={`${styles.tierPill} ${styles['tier' + member.grade]}`}>
                    {tierLabel[member.grade] ?? member.grade}
                  </span>
                )}
                <ChevronDown size={14} strokeWidth={2} aria-hidden="true"
                  className={styles.chevron}
                  style={{ transform: accountOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>

              {accountOpen && (
                <div className={styles.accountMenu} role="menu">
                  <div className={styles.menuMeta}>
                    <p className={styles.menuName}>{member.name}</p>
                    <p className={styles.menuEmail}>{member.email}</p>
                    <div className={styles.ssoProof}>
                      <ShieldCheck size={11} strokeWidth={2.5} aria-hidden="true" />
                      멤버십 계정으로 자동 로그인 · SSO
                    </div>
                  </div>
                  <hr className={styles.menuDivider} />
                  <button
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => { setAccountOpen(false); navigate('/membership/mypage') }}
                  >
                    마이페이지
                  </button>
                  <button
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => { setAccountOpen(false); navigate('/admin') }}
                  >
                    어드민
                  </button>
                  <hr className={styles.menuDivider} />
                  <button
                    className={`${styles.menuItem} ${styles.menuItemDanger}`}
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <LogOut size={14} strokeWidth={2} aria-hidden="true" />
                    로그아웃
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className={styles.loginBtn}
              onClick={() => navigate('/membership/login')}
            >
              <LogIn size={15} strokeWidth={2} aria-hidden="true" />
              로그인
            </button>
          )}
        </div>
      </header>

      {/* ── Site content (animated swap) ─────────────────── */}
      <main
        className={`${styles.siteContent} ${animating ? styles.siteExit : styles.siteEnter}`}
        aria-live="polite"
      >
        {site === 'membership'
          ? <MembershipApp />
          : <GodomallApp />
        }
      </main>
    </div>
  )
}
