import { useEffect, useState, useCallback } from 'react'
import { CheckCircle, XCircle, RefreshCw, Inbox } from 'lucide-react'
import { adminApi, type SignupQueueItem } from '../../../lib/api'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import a from '../admin.module.css'

export function SignupQueuePage() {
  const [queue, setQueue] = useState<SignupQueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const [lastAction, setLastAction] = useState<{id:string;action:'approved'|'rejected'}|null>(null)
  const [error, setError] = useState<string|null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await adminApi.getSignupQueue()
    setLoading(false)
    if (res.ok) setQueue(res.data.queue)
    else setError(res.error.message)
  }, [])
  useEffect(() => { load() }, [load])

  async function handleAction(id:string, action:'approve'|'reject') {
    setProcessing(id)
    const res = action === 'approve' ? await adminApi.approveSignup(id) : await adminApi.rejectSignup(id)
    setProcessing(null)
    if (res.ok) { setLastAction({ id, action: action==='approve'?'approved':'rejected' }); load() }
  }

  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>가입 승인 큐</h1>
          <p className={a.pageSub}>OCR 서류 검토 후 수동 승인/반려</p>
        </div>
        <Btn variant="ghost" size="sm" loading={loading}
          icon={<RefreshCw size={14} strokeWidth={2.5} aria-hidden="true"/>}
          onClick={load}>새로고침</Btn>
      </div>

      {lastAction && (
        <div className={a.successBanner} role="alert">
          {lastAction.action==='approved' ? <CheckCircle size={16} aria-hidden="true"/> : <XCircle size={16} aria-hidden="true"/>}
          {lastAction.action==='approved' ? '승인 완료 — 회원 활성화됨' : '반려 처리됨'}
        </div>
      )}
      {error && <div className={a.errorBanner}>{error}</div>}

      {loading ? (
        <div className={a.skelTableWrap}>
          {[1,2,3].map(i => <div key={i} className={`${a.skelBlock} ${a.skelRow}`}/>)}
        </div>
      ) : queue.length === 0 ? (
        <div className={a.emptyState}>
          <Inbox size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true"/>
          <p className={a.emptyTitle}>처리 대기 항목이 없습니다</p>
          <p className={a.emptyDesc}>신규 가입 서류가 제출되면 여기에 표시됩니다.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:'var(--sp-3)'}}>
          {queue.map(item => {
            const ocrOk = item.ocrStatus === 'recognized'
            return (
              <div key={item.docId} className={a.queueCard}>
                <div className={a.queueInfo}>
                  <p className={a.queueName}>{item.name}</p>
                  <p className={a.queueEmail}>{item.email}</p>
                  <div className={a.queueMeta}>
                    <span className={`${uiStyles.badge} ${ocrOk ? a.ocrRecognized : a.ocrUnrecognized}`}>
                      {ocrOk
                        ? `AI 자동인식 ✓${item.ocrConfidence != null ? ` ${Math.round(item.ocrConfidence * 100)}%` : ''}`
                        : '수동 확인 필요'}
                    </span>
                    {item.docType && (
                      <span className={`${uiStyles.badge} ${uiStyles.badgeNeutral}`}>{item.docType}</span>
                    )}
                  </div>
                </div>
                <div className={a.queueActions}>
                  <Btn size="sm"
                    icon={<CheckCircle size={14} strokeWidth={2.5} aria-hidden="true"/>}
                    loading={processing===item.memberId}
                    onClick={() => handleAction(item.memberId,'approve')}>승인</Btn>
                  <Btn variant="outline" size="sm"
                    icon={<XCircle size={14} strokeWidth={2.5} aria-hidden="true"/>}
                    onClick={() => handleAction(item.memberId,'reject')}
                    disabled={processing===item.memberId}>반려</Btn>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
