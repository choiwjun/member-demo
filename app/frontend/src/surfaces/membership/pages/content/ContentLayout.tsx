// @file ContentLayout.tsx — shared tab bar for 4 content sub-pages
import { NavLink, Outlet } from 'react-router-dom'
import { MessageCircle, BookOpen, Newspaper, Calendar } from 'lucide-react'
import styles from './ContentLayout.module.css'

const TABS = [
  { to:'/membership/content',          label:'커뮤니티', Icon:MessageCircle, exact:true },
  { to:'/membership/content/library',  label:'라이브러리', Icon:BookOpen },
  { to:'/membership/content/news',     label:'뉴스',    Icon:Newspaper },
  { to:'/membership/content/events',   label:'이벤트',  Icon:Calendar },
]

export function ContentLayout() {
  return (
    <div className={styles.shell}>
      <nav className={styles.tabs} aria-label="콘텐츠 탭">
        {TABS.map(({ to, label, Icon, exact }) => (
          <NavLink key={to} to={to} end={exact}
            className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabActive : ''}`}>
            {({ isActive }) => (
              <>
                <Icon size={16} strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className={styles.body}><Outlet /></div>
    </div>
  )
}
