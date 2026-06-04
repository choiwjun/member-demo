// @file src/surfaces/admin/AdminLayout.tsx
// Admin back-office — sidebar + topbar + role toggle (lucide icons)

import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, Activity, ClipboardList, Users, Baby, TrendingUp,
  ChevronLeft, ChevronRight, Star, Wrench, Shield, Lock,
  BookText, CalendarDays
} from 'lucide-react'
import { getAdminRole, setAdminRole } from '../../lib/api'
import styles from './AdminLayout.module.css'

type AdminRole = 'superadmin' | 'admin'

const NAV_ITEMS = [
  { to:'/admin',              label:'대시보드',     Icon:LayoutDashboard, exact:true, superadminOnly:false },
  { to:'/admin/api-logs',     label:'API 모니터링', Icon:Activity,                   superadminOnly:false },
  { to:'/admin/signup-queue', label:'가입 승인 큐', Icon:ClipboardList,               superadminOnly:false },
  { to:'/admin/members',      label:'회원 관리',    Icon:Users,                       superadminOnly:true  },
  { to:'/admin/children',     label:'다자녀 현황',  Icon:Baby,                        superadminOnly:false },
  { to:'/admin/grade-history',label:'등급 이력',    Icon:TrendingUp,                  superadminOnly:false },
  { to:'/admin/contents',     label:'콘텐츠 관리',  Icon:BookText,                    superadminOnly:false },
  { to:'/admin/events',       label:'이벤트·서베이', Icon:CalendarDays,                superadminOnly:false },
]

const CAP_MATRIX = {
  superadmin: [
    { label:'회원 관리',      on:true  },
    { label:'전체 컬럼 열람', on:true  },
    { label:'등급 배치 실행', on:true  },
    { label:'Retry 권한',    on:true  },
    { label:'가입 승인/반려', on:true  },
  ],
  admin: [
    { label:'회원 관리',      on:false },
    { label:'일부 컬럼 숨김', on:false },
    { label:'등급 배치 실행', on:true  },
    { label:'Retry 권한',    on:true  },
    { label:'가입 승인/반려', on:true  },
  ],
}

export function AdminLayout() {
  const [role, setRole] = useState<AdminRole>(() => getAdminRole() as AdminRole)
  const [open, setOpen] = useState(true)

  function toggleRole() {
    const next: AdminRole = role === 'superadmin' ? 'admin' : 'superadmin'
    setAdminRole(next); setRole(next)
  }

  const visible = NAV_ITEMS.filter(i => role === 'superadmin' || !i.superadminOnly)

  return (
    <div className={styles.shell} data-role={role}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : styles.sidebarClosed}`}
        data-role={role} aria-label="어드민 사이드바">
        {/* Header */}
        <div className={styles.sidebarHead}>
          <Shield size={20} strokeWidth={1.75} aria-hidden="true" className={styles.headIcon} />
          {open && <span className={styles.headTitle}>관리자 콘솔</span>}
        </div>

        {/* Role block */}
        {open && (
          <div className={styles.roleBlock} data-role={role}>
            <div className={styles.roleRow}>
              {role === 'superadmin'
                ? <Star size={16} strokeWidth={2} aria-hidden="true" />
                : <Wrench size={16} strokeWidth={2} aria-hidden="true" />}
              <div>
                <p className={styles.roleSubLabel}>현재 역할</p>
                <p className={styles.roleName} data-role={role}>
                  {role === 'superadmin' ? '최고관리자' : '관리자'}
                </p>
              </div>
            </div>
            <button className={styles.roleToggleBtn} data-role={role} onClick={toggleRole}>
              {role === 'superadmin' ? '관리자로 전환' : '최고관리자로 전환'}
            </button>
            <ul className={styles.capList} aria-label="역할 권한">
              {CAP_MATRIX[role].map(c => (
                <li key={c.label} className={c.on ? styles.capOn : styles.capOff}>
                  {c.on ? '✓' : '✗'} {c.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Nav */}
        <nav className={styles.nav}>
          {visible.map(({ to, label, Icon, exact, superadminOnly }) => (
            <NavLink key={to} to={to} end={exact}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navActive : ''} ${superadminOnly ? styles.navSA : ''}`}
              title={label}>
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" className={styles.navIcon} />
              {open && (
                <span className={styles.navLabel}>
                  {label}
                  {superadminOnly && <span className={styles.saBadge}>SA</span>}
                </span>
              )}
            </NavLink>
          ))}
          {role === 'admin' && open && (
            <div className={styles.lockedItem} title="최고관리자 전용">
              <Lock size={18} strokeWidth={1.75} aria-hidden="true" className={styles.navIcon} />
              <span className={styles.navLabel}>회원 관리</span>
            </div>
          )}
        </nav>

        <button className={styles.collapseBtn}
          onClick={() => setOpen(o => !o)}
          aria-label={open ? '사이드바 접기' : '사이드바 펼치기'}>
          {open
            ? <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
            : <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />}
        </button>
      </aside>

      {/* Main */}
      <div className={styles.main} style={{ marginLeft: open ? 240 : 56 }}>
        <header className={styles.topbar}>
          <span className={styles.topbarTitle}>맘앤베이비 관리자</span>
          <div className={styles.topbarRight}>
            <div className={styles.topbarRole} data-role={role}>
              {role === 'superadmin'
                ? <Star size={13} strokeWidth={2.5} aria-hidden="true" />
                : <Wrench size={13} strokeWidth={2.5} aria-hidden="true" />}
              {role === 'superadmin' ? '최고관리자' : '관리자'}
            </div>
            <button className={styles.topbarSwitchBtn} onClick={toggleRole}>역할 전환</button>
          </div>
        </header>
        <div className={styles.content}>
          <Outlet context={{ role }} />
        </div>
      </div>
    </div>
  )
}
