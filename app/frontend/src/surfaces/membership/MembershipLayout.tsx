// @file src/surfaces/membership/MembershipLayout.tsx
// Consumer-facing membership site shell with bottom nav (mobile-first)

import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import styles from './MembershipLayout.module.css'

const NAV_ITEMS = [
  { to: '/membership',         label: '홈',    icon: '🏠', exact: true },
  { to: '/membership/mypage',  label: '마이페이지', icon: '👤' },
  { to: '/membership/coupons', label: '쿠폰함',  icon: '🎟️' },
  { to: '/membership/content', label: '콘텐츠',  icon: '📚' },
]

export function MembershipLayout() {
  const { member, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/membership/login')
  }

  return (
    <div className={styles.shell}>
      {/* Top bar */}
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <span className={styles.brand}>🌸 맘앤베이비</span>
          {member ? (
            <div className={styles.userArea}>
              <span className={styles.userName}>{member.name}</span>
              <span className={styles.grade} data-grade={member.grade}>{member.grade}</span>
              {member.status === 'pending' && (
                <span className={styles.pendingBadge}>승인 대기</span>
              )}
              <button className={styles.logoutBtn} onClick={handleLogout}>로그아웃</button>
            </div>
          ) : (
            <button className={styles.loginBtn} onClick={() => navigate('/membership/login')}>
              로그인
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <main className={styles.content}>
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className={styles.bottomNav} aria-label="멤버십 메뉴">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navActive : ''}`
            }
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navLabel}>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
