// @file src/features/auth/SocialLoginPage.tsx
// Premium social login — 4 providers + profile fallback
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi, setToken } from '../../lib/api'
import { useAuth } from '../../lib/AuthContext'
import { ProfileFallback } from './ProfileFallback'
import styles from './SocialLoginPage.module.css'

type Provider = 'kakao'|'naver'|'google'|'apple'

export function SocialLoginPage() {
  const navigate = useNavigate()
  const { loginWithToken } = useAuth()
  const [loading, setLoading] = useState<Provider|null>(null)
  const [error, setError] = useState<string|null>(null)
  const [pendingProfile, setPendingProfile] = useState<{token:string;memberId:string}|null>(null)

  async function handleSocialLogin(provider: Provider) {
    setLoading(provider); setError(null)
    const res = await authApi.socialLogin(provider)
    setLoading(null)
    if (!res.ok) { setError(res.error.message || '로그인 중 오류가 발생했습니다.'); return }
    const { token, member, profileComplete } = res.data
    if (!profileComplete) {
      setToken(token)
      setPendingProfile({ token, memberId: member.id })
      return
    }
    loginWithToken(token, member)
    navigate('/membership')
  }

  if (pendingProfile) {
    return (
      <ProfileFallback
        onComplete={() => { setPendingProfile(null); navigate('/membership') }}
        onCancel={() => setPendingProfile(null)}
      />
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoMark} aria-hidden="true" />
          <h1 className={styles.title}>맘앤베이비 멤버십</h1>
          <p className={styles.subtitle}>소셜 계정으로 간편하게 시작하세요</p>
        </div>

        <div className={styles.buttons}>
          <SocialBtn provider="kakao"  label="카카오로 계속하기"  loading={loading==='kakao'}  onClick={() => handleSocialLogin('kakao')} />
          <SocialBtn provider="naver"  label="네이버로 계속하기"  loading={loading==='naver'}  onClick={() => handleSocialLogin('naver')} />
          <SocialBtn provider="google" label="Google로 계속하기"  loading={loading==='google'} onClick={() => handleSocialLogin('google')} />
          <SocialBtn provider="apple"  label="Apple로 계속하기"   loading={loading==='apple'}  onClick={() => handleSocialLogin('apple')} />
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.divider}><span>또는</span></div>
        <button className={styles.signupBtn} onClick={() => navigate('/membership/signup')}>
          신규 회원 가입하기
        </button>

        <div className={styles.hint}>
          <p className={styles.hintTitle}>데모 시나리오</p>
          <p>카카오 / 네이버 → 시드 회원(김지은) 즉시 로그인</p>
          <p>Apple → profileComplete=false → 생년월일·성별 수집 모달</p>
        </div>
      </div>
    </div>
  )
}

const PROVIDER_STYLE: Record<Provider,{bg:string;color:string;border?:string}> = {
  kakao:  { bg:'var(--kakao)',       color:'var(--kakao-ink)' },
  naver:  { bg:'var(--naver)',       color:'var(--naver-ink)' },
  google: { bg:'var(--bg)',          color:'var(--google-ink)', border:'1.5px solid var(--google-border)' },
  apple:  { bg:'var(--apple-bg)',    color:'var(--apple-ink)' },
}

function SocialBtn({ provider, label, loading, onClick }:
  { provider:Provider; label:string; loading:boolean; onClick:()=>void }) {
  const s = PROVIDER_STYLE[provider]
  return (
    <button
      className={styles.socialBtn}
      style={{ background:s.bg, color:s.color, border:s.border??'none' }}
      onClick={onClick}
      disabled={loading}
      aria-label={label}
    >
      {loading
        ? <span className={styles.spinner} aria-hidden="true" />
        : <span className={styles.providerDot} data-provider={provider} aria-hidden="true" />
      }
      <span>{loading ? '로그인 중...' : label}</span>
    </button>
  )
}
