import { useEffect, useState } from 'react'
import { Baby } from 'lucide-react'
import { adminApi, type ChildRow } from '../../../lib/api'
import uiStyles from '../../../components/ui.module.css'
import a from '../admin.module.css'

const ORD = ['','첫째','둘째','셋째','넷째','다섯째']
const ORD_CLS: Record<number,string> = { 1:uiStyles.tierBronze, 2:uiStyles.tierSilver, 3:uiStyles.tierGold }

export function ChildrenPage() {
  const [rows, setRows] = useState<ChildRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)

  useEffect(() => {
    adminApi.getChildren().then(res => {
      setLoading(false)
      if (res.ok) setRows(res.data.rows)
      else setError(res.error.message)
    })
  }, [])

  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>다자녀 등록 현황</h1>
          <p className={a.pageSub}>전체 회원 자녀 등록 현황 조회</p>
        </div>
        {rows.length > 0 && (
          <span className={`${uiStyles.badge} ${uiStyles.badgeNeutral}`}>{rows.length}건</span>
        )}
      </div>
      {error && <div className={a.errorBanner}>{error}</div>}
      {loading ? (
        <div className={a.skelTableWrap}>
          {[1,2,3].map(i=><div key={i} className={`${a.skelBlock} ${a.skelRow}`}/>)}
        </div>
      ) : rows.length === 0 ? (
        <div className={a.emptyState}>
          <Baby size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true"/>
          <p className={a.emptyTitle}>등록된 자녀가 없습니다</p>
        </div>
      ) : (
        <div className={a.tableWrap}>
          <table className={a.table}>
            <thead><tr>
              <th>아이 이름</th><th>생년월일</th><th>순서</th><th>회원 ID</th>
            </tr></thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id}>
                  <td className={a.cellBold}>{row.name}</td>
                  <td className={a.cellMuted}>{row.birthDate}</td>
                  <td>
                    <span className={`${uiStyles.badge} ${ORD_CLS[row.childOrder]??uiStyles.badgeNeutral}`}>
                      {ORD[row.childOrder] ?? `${row.childOrder}째`}
                    </span>
                  </td>
                  <td className={a.cellMono}>{row.memberId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
