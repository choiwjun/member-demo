import { useEffect, useState } from 'react'
import { TrendingUp, Play } from 'lucide-react'
import { adminApi, type GradeHistoryItem } from '../../../lib/api'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import a from '../admin.module.css'

const TIER_CLS: Record<string,string> = {
  BRONZE:uiStyles.tierBronze, SILVER:uiStyles.tierSilver, GOLD:uiStyles.tierGold, VIP:uiStyles.tierVip
}

export function GradeHistoryPage() {
  const [history, setHistory] = useState<GradeHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [tierMsg, setTierMsg] = useState<string|null>(null)
  const [error, setError] = useState<string|null>(null)

  async function load() {
    setLoading(true)
    const res = await adminApi.getGradeHistory()
    setLoading(false)
    if (res.ok) setHistory(res.data.history)
    else setError(res.error.message)
  }
  useEffect(() => { load() }, [])

  async function runTiering() {
    setRunning(true); setTierMsg(null)
    const res = await adminApi.runTiering()
    setRunning(false)
    if (res.ok) { setTierMsg(`등급 산정 완료 — ${res.data.updated.length}명 업데이트`); load() }
    else setTierMsg('등급 산정 실패')
  }

  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>등급 이력</h1>
          <p className={a.pageSub}>회원 등급 변동 이력 및 배치 산정</p>
        </div>
        <Btn size="sm" icon={<Play size={14} strokeWidth={2.5} aria-hidden="true"/>}
          loading={running} onClick={runTiering}>
          등급 배치 실행
        </Btn>
      </div>
      {tierMsg && <div className={a.successBanner} role="alert">{tierMsg}</div>}
      {error   && <div className={a.errorBanner}>{error}</div>}
      {loading ? (
        <div className={a.skelTableWrap}>
          {[1,2,3].map(i=><div key={i} className={`${a.skelBlock} ${a.skelRow}`}/>)}
        </div>
      ) : history.length === 0 ? (
        <div className={a.emptyState}>
          <TrendingUp size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true"/>
          <p className={a.emptyTitle}>등급 변동 이력이 없습니다</p>
          <p className={a.emptyDesc}>등급 배치를 실행하면 이력이 생성됩니다.</p>
        </div>
      ) : (
        <div className={a.tableWrap}>
          <table className={a.table}>
            <thead><tr>
              <th>시각</th><th>회원</th><th>변경 전</th><th>변경 후</th><th>사유</th>
            </tr></thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id}>
                  <td className={a.cellTime}>{new Date(h.createdAt).toLocaleDateString('ko-KR')}</td>
                  <td className={a.cellBold}>{h.memberName ?? h.memberId}</td>
                  <td><span className={`${uiStyles.badge} ${TIER_CLS[h.fromGrade]??uiStyles.badgeNeutral}`}>{h.fromGrade}</span></td>
                  <td><span className={`${uiStyles.badge} ${TIER_CLS[h.toGrade]??uiStyles.badgeNeutral}`}>{h.toGrade}</span></td>
                  <td className={a.cellMuted}>{h.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
