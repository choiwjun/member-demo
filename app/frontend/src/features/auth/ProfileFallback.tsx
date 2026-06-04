// @file src/features/auth/ProfileFallback.tsx
// Required fallback UI when profileComplete=false after social login.
// Collects 생년월일 and 성별, then calls POST /auth/profile.

import { useState } from 'react'
import { ClipboardList } from 'lucide-react'
import { authApi } from '../../lib/api'
import { useAuth } from '../../lib/AuthContext'
import styles from './ProfileFallback.module.css'

interface Props {
  onComplete: () => void
  onCancel: () => void
}

export function ProfileFallback({ onComplete, onCancel }: Props) {
  const { loginWithToken } = useAuth()
  const [birthDate, setBirthDate] = useState('')
  const [gender, setGender] = useState<'M' | 'F' | ''>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Validation
  const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(birthDate)
  const canSubmit = isValidDate && gender !== '' && !loading

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    setError(null)

    const res = await authApi.completeProfile({
      birthDate,
      gender: gender as 'M' | 'F',
    })
    setLoading(false)

    if (!res.ok) {
      setError(res.error.message || '프로필 저장 중 오류가 발생했습니다.')
      return
    }

    // POST /auth/profile returns { member } with profileComplete=true
    // Token is already in localStorage from the social login step.
    // Use the member from the response directly; fall back to session check.
    const updatedMember = res.data.member
    const token = localStorage.getItem('demo_sso_token') ?? ''
    if (token && updatedMember) {
      loginWithToken(token, updatedMember)
    } else {
      // Fallback: re-verify session
      const sessionRes = await authApi.getSession()
      if (sessionRes.ok && sessionRes.data.valid) {
        loginWithToken(token, sessionRes.data.member)
      }
    }
    onComplete()
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <div className={styles.icon}><ClipboardList size={24} strokeWidth={1.75} aria-hidden="true" /></div>
        <h2 id="profile-title" className={styles.title}>추가 정보 입력</h2>
        <p className={styles.desc}>
          맞춤 혜택을 제공하기 위해 생년월일과 성별을 알려주세요.
          <br />
          <strong>필수 항목</strong>입니다.
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="birthDate" className={styles.label}>
              생년월일 <span className={styles.required}>*</span>
            </label>
            <input
              id="birthDate"
              type="date"
              className={styles.input}
              value={birthDate}
              onChange={e => setBirthDate(e.target.value)}
              required
              max={new Date().toISOString().split('T')[0]}
              aria-describedby={!isValidDate && birthDate ? 'birthDate-error' : undefined}
              aria-invalid={!isValidDate && birthDate ? true : undefined}
            />
            {!isValidDate && birthDate && (
              <span id="birthDate-error" className={styles.fieldError} role="alert">
                올바른 날짜를 입력해주세요.
              </span>
            )}
          </div>

          <div className={styles.field}>
            <fieldset className={styles.fieldset}>
              <legend className={styles.label}>
                성별 <span className={styles.required}>*</span>
              </legend>
              <div className={styles.genderGroup}>
                <label className={`${styles.genderBtn} ${gender === 'F' ? styles.genderSelected : ''}`}>
                  <input
                    type="radio"
                    name="gender"
                    value="F"
                    checked={gender === 'F'}
                    onChange={() => setGender('F')}
                  />
                  <span>👩 여성</span>
                </label>
                <label className={`${styles.genderBtn} ${gender === 'M' ? styles.genderSelected : ''}`}>
                  <input
                    type="radio"
                    name="gender"
                    value="M"
                    checked={gender === 'M'}
                    onChange={() => setGender('M')}
                  />
                  <span>👨 남성</span>
                </label>
              </div>
            </fieldset>
          </div>

          {error && (
            <div className={styles.error} role="alert">
              <span>⚠</span> {error}
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={!canSubmit}>
            {loading ? <><span className={styles.spinner} aria-hidden="true" /> 저장 중...</> : '정보 저장하고 시작하기'}
          </button>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            취소
          </button>
        </form>
      </div>
    </div>
  )
}
