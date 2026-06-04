// @file src/surfaces/admin/pages/ApiLogsPage.tsx
// API monitoring: GET /admin/api-logs + POST /admin/api-logs/:id/retry
// This is the demo climax: shows SUCCESS/FAILED logs, Retry button

import { useEffect, useState, useCallback } from 'react'
import { RefreshCw, RotateCcw, Activity } from 'lucide-react'
import { adminApi, type ApiLog, type Coupon } from '../../../lib/api'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import styles from './ApiLogsPage.module.css'

export function ApiLogsPage() {
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retrying, setRetrying] = useState<string | null>(null)
  const [retryResult, setRetryResult] = useState<{ logId: string; coupon?: Coupon } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await adminApi.getLogs()
    setLoading(false)
    if (res.ok) setLogs(res.data.logs)
    else setError(res.error.message)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleRetry(logId: string) {
    setRetrying(logId)
    setRetryResult(null)
    const res = await adminApi.retryLog(logId)
    setRetrying(null)
    if (res.ok) {
      setRetryResult({ logId, coupon: res.data.coupon })
      load()  // Refresh log list
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>API 연동 모니터링</h1>
          <p className={styles.subtitle}>고도몰 Mock API 호출 성공/실패 로그</p>
        </div>
        <Btn variant="ghost" size="sm"
          icon={<RefreshCw size={14} strokeWidth={2.5} aria-hidden="true" />}
          loading={loading} onClick={load}>
          새로고침
        </Btn>
      </div>

      {retryResult && (
        <div className={`${uiStyles.badge} ${uiStyles.badgeSuccess} ${styles.retrySuccess}`} role="alert">
          Retry 성공 — {retryResult.coupon ? `쿠폰 발급: ${retryResult.coupon.title}` : '로그 SUCCESS 전환'}
        </div>
      )}

      {error && (
        <div className={styles.error} role="alert">{error}</div>
      )}

      {loading && logs.length === 0 ? (
        <div className={styles.skelRows}>
          {[1,2,3,4].map(i=>(
            <div key={i} className={`${uiStyles.skel} ${styles.skelRow}`} />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className={styles.empty}>
          <Activity size={36} strokeWidth={1.25} className={styles.emptyIcon} aria-hidden="true" />
          <p>아직 API 호출 로그가 없습니다.</p>
          <p className={styles.emptyHint}>멤버십 마이페이지에서 자녀를 등록하면 로그가 생성됩니다.</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>시각</th>
                <th>엔드포인트</th>
                <th>회원 ID</th>
                <th>상태</th>
                <th>재시도</th>
                <th>액션</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className={styles.row} data-status={log.status}>
                  <td className={styles.dateCell}>
                    {new Date(log.createdAt).toLocaleTimeString('ko-KR')}
                  </td>
                  <td className={styles.endpointCell}>{log.endpoint}</td>
                  <td className={styles.memberCell}>{log.memberId}</td>
                  <td>
                    <span className={`${uiStyles.badge} ${log.status==='SUCCESS' ? uiStyles.badgeSuccess : uiStyles.badgeDanger}`}>
                      {log.status === 'SUCCESS' ? '성공' : '실패'}
                    </span>
                  </td>
                  <td>
                    {log.retried && (
                      <span className={`${uiStyles.badge} ${uiStyles.badgeInfo}`}>재처리됨</span>
                    )}
                  </td>
                  <td>
                    {log.status === 'FAILED' && !log.retried && (
                      <Btn variant="soft" size="sm"
                        icon={<RotateCcw size={12} strokeWidth={2.5} aria-hidden="true" />}
                        loading={retrying === log.id}
                        onClick={() => handleRetry(log.id)}
                        title="고도몰 API 재호출">
                        {retrying === log.id ? '재처리 중...' : 'Retry'}
                      </Btn>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className={styles.legend}>
        <span className={styles.legendItem} data-status="SUCCESS">✓ 성공 — 혜택 발급 완료</span>
        <span className={styles.legendItem} data-status="FAILED">✗ 실패 — 쿠폰 미발급, Retry 필요</span>
      </div>
    </div>
  )
}
