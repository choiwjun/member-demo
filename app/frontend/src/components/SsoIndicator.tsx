// @file src/components/SsoIndicator.tsx
// Shared SSO status bar shown in both 자사몰 and 멤버십 split-view.
// Calls GET /auth/session and shows real validation result.

import { useAuth } from '../lib/AuthContext'
import styles from './SsoIndicator.module.css'

export function SsoIndicator() {
  const { member, sessionValid, loading } = useAuth()

  if (loading) {
    return (
      <div className={styles.bar} data-status="loading">
        <span className={styles.dot} />
        <span className={styles.text}>세션 확인 중...</span>
      </div>
    )
  }

  if (sessionValid && member) {
    return (
      <div className={styles.bar} data-status="valid">
        <span className={styles.dot} />
        <span className={styles.text}>
          SSO 토큰 유효 &mdash; <strong>{member.name}</strong> 님 로그인 중
          <span className={styles.grade}>{member.grade}</span>
        </span>
      </div>
    )
  }

  return (
    <div className={styles.bar} data-status="invalid">
      <span className={styles.dot} />
      <span className={styles.text}>SSO 토큰 만료 / 미로그인</span>
    </div>
  )
}
