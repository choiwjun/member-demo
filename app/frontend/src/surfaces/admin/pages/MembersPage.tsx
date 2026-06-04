import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { adminApi, type Member } from '../../../lib/api'
import uiStyles from '../../../components/ui.module.css'
import a from '../admin.module.css'

const TIER_CLS: Record<string,string> = {
  BRONZE:uiStyles.tierBronze, SILVER:uiStyles.tierSilver, GOLD:uiStyles.tierGold, VIP:uiStyles.tierVip
}

export function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)

  useEffect(() => {
    adminApi.getMembers().then(res => {
      setLoading(false)
      if (res.ok) setMembers(res.data.members)
      else setError(res.error.message)
    })
  }, [])

  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>회원 관리</h1>
          <p className={a.pageSub}>전체 회원 목록 — 최고관리자 전용</p>
        </div>
        {members.length > 0 && (
          <span className={`${uiStyles.badge} ${uiStyles.badgeNeutral}`}>{members.length}명</span>
        )}
      </div>
      {error && <div className={a.errorBanner}>{error}</div>}
      {loading ? (
        <div className={a.skelTableWrap}>
          {[1,2,3,4].map(i=><div key={i} className={`${a.skelBlock} ${a.skelRow}`}/>)}
        </div>
      ) : members.length === 0 ? (
        <div className={a.emptyState}>
          <Users size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true"/>
          <p className={a.emptyTitle}>회원이 없습니다</p>
        </div>
      ) : (
        <div className={a.tableWrap}>
          <table className={a.table}>
            <thead><tr>
              <th>이름</th><th>이메일</th><th>등급</th><th>상태</th><th>가입 경로</th>
            </tr></thead>
            <tbody>
              {members.map(m => (
                <tr key={m.id}>
                  <td className={a.cellBold}>{m.name}</td>
                  <td className={a.cellMuted}>{m.email}</td>
                  <td>
                    <span className={`${uiStyles.badge} ${TIER_CLS[m.grade]??uiStyles.badgeNeutral}`}>
                      {m.grade}
                    </span>
                  </td>
                  <td>
                    <span className={`${uiStyles.badge} ${m.status==='active'?uiStyles.badgeSuccess:uiStyles.badgeWarning}`}>
                      {m.status==='active'?'활성':'대기'}
                    </span>
                  </td>
                  <td className={a.cellMuted}>{m.joinedVia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
