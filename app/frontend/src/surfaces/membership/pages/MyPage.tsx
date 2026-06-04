// @file src/surfaces/membership/pages/MyPage.tsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, X, ChevronRight } from 'lucide-react'
import { memberApi, type Member, type Child, type Coupon, type TierInfo } from '../../../lib/api'
import { useAuth } from '../../../lib/AuthContext'
import { TierProgress } from '../../../components/TierProgress'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import styles from './MyPage.module.css'

interface PageData { member:Member; children:Child[]; coupons:Coupon[]; tier:TierInfo|string }

export function MyPage() {
  const { member:authMember } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<PageData|null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)
  const [showForm, setShowForm] = useState(false)
  const [childName, setChildName] = useState('')
  const [childBirth, setChildBirth] = useState('')
  const [adding, setAdding] = useState(false)
  const [grant, setGrant] = useState<{status:string;title?:string}|null>(null)

  useEffect(() => {
    if (!authMember) { navigate('/membership/login'); return }
    load()
  }, [authMember])

  async function load() {
    setLoading(true)
    const res = await memberApi.getMe()
    setLoading(false)
    if (res.ok) setData(res.data as PageData)
    else setError(res.error.message)
  }

  async function handleAddChild(e: React.FormEvent) {
    e.preventDefault()
    if (!childName.trim()||!childBirth) return
    setAdding(true); setGrant(null)
    const res = await memberApi.addChild({ name:childName, birthDate:childBirth })
    setAdding(false)
    if (res.ok) {
      setGrant({ status:res.data.grant.status, title:res.data.grant.title })
      setChildName(''); setChildBirth(''); setShowForm(false)
      load()
    } else setGrant({ status:'ERROR' })
  }

  if (!authMember) return null

  // Skeleton while loading
  if (loading) return (
    <div className={styles.page}>
      <div className={`${uiStyles.skel} ${styles.skelCard}`} />
      <div className={`${uiStyles.skel} ${styles.skelSection}`} />
      <div className={`${uiStyles.skel} ${styles.skelSection}`} />
    </div>
  )

  if (error) return (
    <div className={styles.errorState}>
      <p>데이터를 불러올 수 없습니다.</p>
      <Btn variant="soft" size="sm" onClick={load}>다시 시도</Btn>
    </div>
  )

  const member = data?.member ?? authMember
  const children = data?.children ?? []
  const CHILD_ORD = ['첫째','둘째','셋째','넷째','다섯째']

  return (
    <div className={styles.page}>
      {/* Profile */}
      <div className={styles.profileCard}>
        <div className={styles.avatar}>{member.name[0]}</div>
        <div className={styles.profileInfo}>
          <h1 className={styles.profileName}>{member.name}</h1>
          <p className={styles.profileEmail}>{member.email}</p>
          <div className={styles.profileBadges}>
            <span className={`${uiStyles.badge} ${
              member.grade === 'BRONZE' ? uiStyles.tierBronze :
              member.grade === 'SILVER' ? uiStyles.tierSilver :
              member.grade === 'GOLD'   ? uiStyles.tierGold   : uiStyles.tierVip}`}>
              {member.grade}
            </span>
            <span className={`${uiStyles.badge} ${member.status==='active' ? uiStyles.badgeSuccess : uiStyles.badgeWarning}`}>
              {member.status==='active' ? '활성' : '승인 대기'}
            </span>
          </div>
        </div>
      </div>

      {/* Children */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>자녀 정보</h2>
          <Btn variant="soft" size="sm" icon={showForm ? <X size={14} strokeWidth={2.5}/> : <Plus size={14} strokeWidth={2.5}/>}
            onClick={() => setShowForm(f=>!f)}>
            {showForm ? '취소' : '자녀 추가'}
          </Btn>
        </div>

        {grant && (
          <div className={`${styles.grantNotice} ${
            grant.status==='SUCCESS' ? styles.grantSuccess :
            grant.status==='FAILED'  ? styles.grantFailed  : styles.grantError}`}
            role="alert">
            {grant.status==='SUCCESS' && <>혜택 발급 완료 — <strong>{grant.title}</strong></>}
            {grant.status==='FAILED'  && <>혜택 발급 실패. 어드민에서 재처리 가능합니다.</>}
            {grant.status==='ERROR'   && <>자녀 등록 중 오류가 발생했습니다.</>}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleAddChild} className={styles.childForm}>
            <div className={styles.formRow}>
              <div className={styles.fieldGroup}>
                <label htmlFor="childName" className={styles.fieldLabel}>이름</label>
                <input id="childName" type="text"
                  className={`${uiStyles.input}`}
                  value={childName} onChange={e=>setChildName(e.target.value)}
                  placeholder="홍길동" required />
              </div>
              <div className={styles.fieldGroup}>
                <label htmlFor="childBirth" className={styles.fieldLabel}>생년월일</label>
                <input id="childBirth" type="date"
                  className={`${uiStyles.input} ${uiStyles.inputDate}`}
                  value={childBirth} onChange={e=>setChildBirth(e.target.value)}
                  required max={new Date().toISOString().split('T')[0]} />
              </div>
            </div>
            <Btn type="submit" full loading={adding}>등록하기</Btn>
          </form>
        )}

        {children.length === 0 && !showForm ? (
          <div className={styles.emptyChildren}>
            <p>등록된 자녀가 없습니다.</p>
            <p className={styles.emptyHint}>자녀를 등록하면 자녀수별 혜택 쿠폰이 발급됩니다.</p>
            <Btn variant="soft" size="sm" icon={<Plus size={14} strokeWidth={2.5}/>}
              onClick={()=>setShowForm(true)}>
              첫 번째 자녀 등록
            </Btn>
          </div>
        ) : (
          <div className={styles.childList}>
            {children.map(child=>(
              <div key={child.id} className={styles.childRow}>
                <div className={styles.childOrdBadge}>{CHILD_ORD[child.childOrder-1] ?? `${child.childOrder}째`}</div>
                <div className={styles.childInfo}>
                  <span className={styles.childName}>{child.name}</span>
                  <span className={styles.childBirth}>{child.birthDate}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Tier */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>나의 등급</h2>
          <button className={styles.moreBtn} onClick={() => navigate('/membership/coupons')}>
            쿠폰함 <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true"/>
          </button>
        </div>
        <TierProgress grade={member.grade} tier={data?.tier} />
      </section>
    </div>
  )
}
