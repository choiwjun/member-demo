// @file src/surfaces/membership/MembershipApp.tsx
// 멤버십 풀스크린 앱 — SiteShell 안에서 라우팅

import { Routes, Route, Navigate, NavLink, Outlet } from 'react-router-dom'
import { Home, User, Ticket, BookOpen, LogIn } from 'lucide-react'
import { useAuth } from '../../lib/AuthContext'
import { useNavigate } from 'react-router-dom'

// Pages
import { HomePage } from './pages/HomePage'
import { MyPage } from './pages/MyPage'
import { CouponWallet } from './pages/CouponWallet'
import { ContentLayout } from './pages/content/ContentLayout'
import { CommunityPage } from './pages/content/CommunityPage'
import { LibraryPage } from './pages/content/LibraryPage'
import { NewsPage } from './pages/content/NewsPage'
import { EventsPage } from './pages/content/EventsPage'
import { SocialLoginPage } from '../../features/auth/SocialLoginPage'
import { SignupPage } from '../../features/auth/SignupPage'

import styles from './MembershipApp.module.css'

const NAV_ITEMS = [
  { to: '/membership',         label: '홈',     Icon: Home,     exact: true },
  { to: '/membership/mypage',  label: '마이',   Icon: User },
  { to: '/membership/coupons', label: '쿠폰',   Icon: Ticket },
  { to: '/membership/content', label: '콘텐츠', Icon: BookOpen },
]

function MembershipShell() {
  const { member } = useAuth()
  const navigate = useNavigate()
  return (
    <div className={styles.shell}>
      <main className={styles.content}>
        <Outlet />
      </main>
      <nav className={styles.bottomNav} aria-label="멤버십 내비게이션">
        {NAV_ITEMS.map(({ to, label, Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navActive : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                  className={styles.navIcon}
                />
                <span className={styles.navLabel}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
        {!member && (
          <button
            className={`${styles.navItem} ${styles.navLogin}`}
            onClick={() => navigate('/membership/login')}
          >
            <LogIn size={22} strokeWidth={1.75} aria-hidden="true" className={styles.navIcon} />
            <span className={styles.navLabel}>로그인</span>
          </button>
        )}
      </nav>
    </div>
  )
}

export function MembershipApp() {
  return (
    <Routes>
      <Route element={<MembershipShell />}>
        <Route index                     element={<Navigate to="membership" replace />} />
        <Route path="membership"         element={<HomePage />} />
        <Route path="membership/mypage"  element={<MyPage />} />
        <Route path="membership/coupons" element={<CouponWallet />} />
        <Route path="membership/content" element={<ContentLayout />}>
          <Route index          element={<CommunityPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="news"    element={<NewsPage />} />
          <Route path="events"  element={<EventsPage />} />
        </Route>
        <Route path="membership/login"   element={<SocialLoginPage />} />
        <Route path="membership/signup"  element={<SignupPage />} />
        <Route path="*"                  element={<Navigate to="membership" replace />} />
      </Route>
    </Routes>
  )
}
