// @file src/features/auth/SignupPage.tsx
// Signup flow: collects email, name, birthDate (required), gender (required),
// optional document type → POST /auth/signup → shows "승인 대기" notice.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../../lib/api'
import { useAuth } from '../../lib/AuthContext'
import { Spinner } from '../../components/Spinner'
import styles from './SignupPage.module.css'

const PROVIDERS = [
  { value: 'kakao', label: '카카오' },
  { value: 'naver', label: '네이버' },
  { value: 'google', label: 'Google' },
  { value: 'apple', label: 'Apple' },
] as const

type ProviderValue = typeof PROVIDERS[number]['value']

const DOC_TYPES = [
  { value: '', label: '서류 없음 (나중에 제출)' },
  { value: 'pregnancy', label: '임신 확인서' },
  { value: 'birth', label: '출생증명서' },
  { value: 'family', label: '가족관계증명서' },
]

export function SignupPage() {
  const navigate = useNavigate()
  const { loginWithToken } = useAuth()
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    provider: 'kakao' as ProviderValue,
    email: '',
    name: '',
    birthDate: '',
    gender: '' as 'M' | 'F' | '',
    docType: '',
  })

  function setField<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const isValid =
    form.email.includes('@') &&
    form.name.trim().length >= 2 &&
    /^\d{4}-\d{2}-\d{2}$/.test(form.birthDate) &&
    form.gender !== ''

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || loading) return
    setLoading(true)
    setError(null)

    const payload = {
      provider: form.provider,
      email: form.email,
      name: form.name,
      birthDate: form.birthDate,
      gender: form.gender as 'M' | 'F',
      ...(form.docType ? { document: { type: form.docType } } : {}),
    }

    const res = await authApi.signup(payload)
    setLoading(false)

    if (!res.ok) {
      setError(res.error.message || '가입 중 오류가 발생했습니다.')
      return
    }

    // member.status = 'pending' — show approval notice
    loginWithToken(res.data.token, res.data.member)
    setDone(true)
  }

  if (done) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.successIcon}>⏳</div>
          <h2 className={styles.successTitle}>가입 신청 완료!</h2>
          <p className={styles.successDesc}>
            서류 검토 후 관리자 승인이 완료되면 멤버십 혜택을 이용하실 수 있습니다.
            <br />
            승인 대기 중에도 일부 서비스를 둘러볼 수 있습니다.
          </p>
          <div className={styles.statusBadge}>
            <span>📋</span> 승인 대기 중
          </div>
          <button className={styles.primaryBtn} onClick={() => navigate('/membership')}>
            멤버십 홈으로
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <button className={styles.backBtn} onClick={() => navigate('/membership/login')}>
          ← 로그인으로
        </button>

        <div className={styles.header}>
          <h1 className={styles.title}>회원 가입</h1>
          <p className={styles.subtitle}>맘앤베이비 멤버십 회원이 되어보세요</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {/* Provider */}
          <div className={styles.field}>
            <label className={styles.label}>소셜 계정 *</label>
            <div className={styles.providerGroup}>
              {PROVIDERS.map(p => (
                <button
                  key={p.value}
                  type="button"
                  className={`${styles.providerBtn} ${form.provider === p.value ? styles.selected : ''}`}
                  onClick={() => setField('provider', p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Email */}
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>이메일 *</label>
            <input
              id="email"
              type="email"
              className={styles.input}
              placeholder="example@email.com"
              value={form.email}
              onChange={e => setField('email', e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* Name */}
          <div className={styles.field}>
            <label htmlFor="name" className={styles.label}>이름 *</label>
            <input
              id="name"
              type="text"
              className={styles.input}
              placeholder="홍길동"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          {/* BirthDate */}
          <div className={styles.field}>
            <label htmlFor="birthDate" className={styles.label}>생년월일 *</label>
            <input
              id="birthDate"
              type="date"
              className={styles.input}
              value={form.birthDate}
              onChange={e => setField('birthDate', e.target.value)}
              required
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* Gender */}
          <div className={styles.field}>
            <fieldset className={styles.fieldset}>
              <legend className={styles.label}>성별 *</legend>
              <div className={styles.genderGroup}>
                {(['F', 'M'] as const).map(g => (
                  <label
                    key={g}
                    className={`${styles.genderBtn} ${form.gender === g ? styles.selected : ''}`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={() => setField('gender', g)}
                    />
                    {g === 'F' ? '👩 여성' : '👨 남성'}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Document */}
          <div className={styles.field}>
            <label htmlFor="docType" className={styles.label}>
              서류 제출 <span className={styles.optional}>(선택)</span>
            </label>
            <select
              id="docType"
              className={styles.input}
              value={form.docType}
              onChange={e => setField('docType', e.target.value)}
            >
              {DOC_TYPES.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            {form.docType && (
              <p className={styles.docHint}>
                📎 서류는 관리자가 검토 후 승인합니다.
              </p>
            )}
          </div>

          {error && (
            <div className={styles.error} role="alert">
              <span>⚠</span> {error}
            </div>
          )}

          <button type="submit" className={styles.primaryBtn} disabled={!isValid || loading}>
            {loading ? <><Spinner size="sm" color="#fff" /> 가입 중...</> : '가입 신청하기'}
          </button>
        </form>
      </div>
    </div>
  )
}
