// @file src/surfaces/DemoSplitView.tsx
// "/" — 자사몰 (고도몰) + 멤버십 side by side with shared SSO indicator.
// Proves SSO: both panels read the same localStorage token.

import { useNavigate } from 'react-router-dom'
import { SsoIndicator } from '../components/SsoIndicator'
import { GodomallPage } from './godomall/GodomallPage'
import styles from './DemoSplitView.module.css'

export function DemoSplitView() {
  const navigate = useNavigate()

  return (
    <div className={styles.shell}>
      {/* Demo meta bar */}
      <header className={styles.metaBar}>
        <div className={styles.metaLeft}>
          <span className={styles.demoLabel}>📺 데모 분할 화면 — SSO 세션 공유 증명</span>
        </div>
        <SsoIndicator />
        <nav className={styles.metaNav}>
          <button className={styles.navBtn} onClick={() => navigate('/membership')}>
            멤버십 전체화면
          </button>
          <button className={styles.navBtn} onClick={() => navigate('/admin')}>
            어드민
          </button>
        </nav>
      </header>

      {/* Split panels */}
      <div className={styles.panels}>
        {/* Left: 자사몰 */}
        <div className={styles.panel}>
          <div className={styles.panelLabel} data-surface="godomall">
            🛒 자사몰 (고도몰 시뮬)
          </div>
          <div className={styles.panelContent}>
            <GodomallPage />
          </div>
        </div>

        <div className={styles.divider} />

        {/* Right: 멤버십 — iframe-like embedded view */}
        <div className={styles.panel}>
          <div className={styles.panelLabel} data-surface="membership">
            🌸 멤버십 사이트
          </div>
          <div className={styles.panelContent}>
            <MembershipEmbed />
          </div>
        </div>
      </div>
    </div>
  )
}

// Compact membership preview for split view
function MembershipEmbed() {
  const navigate = useNavigate()

  return (
    <div style={{ padding: '16px', textAlign: 'center' }}>
      <p style={{ fontSize: '0.875rem', color: '#9e9e9e', marginBottom: '16px' }}>
        멤버십 사이트 (클릭하여 전체화면으로)
      </p>
      <button
        onClick={() => navigate('/membership')}
        style={{
          padding: '12px 24px',
          background: 'var(--color-brand-500)',
          color: 'white',
          border: 'none',
          borderRadius: '24px',
          fontSize: '0.875rem',
          fontWeight: '600',
          fontFamily: 'inherit',
          cursor: 'pointer',
          display: 'block',
          width: '100%',
          marginBottom: '12px',
        }}
      >
        🌸 멤버십 홈 열기
      </button>
      <button
        onClick={() => navigate('/membership/login')}
        style={{
          padding: '12px 24px',
          background: 'transparent',
          color: 'var(--color-brand-500)',
          border: '1.5px solid var(--color-brand-300)',
          borderRadius: '24px',
          fontSize: '0.875rem',
          fontWeight: '600',
          fontFamily: 'inherit',
          cursor: 'pointer',
          display: 'block',
          width: '100%',
          marginBottom: '12px',
        }}
      >
        로그인 / 소셜 로그인
      </button>
      <button
        onClick={() => navigate('/membership/mypage')}
        style={{
          padding: '12px 24px',
          background: 'transparent',
          color: 'var(--color-neutral-600)',
          border: '1.5px solid var(--color-neutral-300)',
          borderRadius: '24px',
          fontSize: '0.875rem',
          fontWeight: '500',
          fontFamily: 'inherit',
          cursor: 'pointer',
          display: 'block',
          width: '100%',
        }}
      >
        마이페이지 (자녀 등록)
      </button>
      <div style={{
        marginTop: '16px',
        padding: '12px',
        background: 'var(--color-neutral-100)',
        borderRadius: '8px',
        fontSize: '0.75rem',
        color: 'var(--color-neutral-500)',
        lineHeight: '1.6',
      }}>
        💡 멤버십에서 로그인하면 왼쪽 자사몰 상단에 로그인 상태가 즉시 반영됩니다.<br />
        (동일 <code>demo_sso_token</code> 키 사용)
      </div>
    </div>
  )
}
