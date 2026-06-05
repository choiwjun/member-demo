// @file EventsAdminPage.tsx
// GET /admin/events, PATCH /admin/events/:id (상태전환)
// GET /admin/events/:id/applicants, GET /admin/surveys, GET /admin/surveys/:id/results
import { useEffect, useState } from 'react'
import { CalendarDays, Users, RefreshCw, ChevronDown } from 'lucide-react'
import { adminEventsApi, type AdminEvent, type EventApplicant, type AdminSurvey } from '../../../lib/api'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import a from '../admin.module.css'

const STATUS_CLS: Record<string, string> = {
  recruiting: uiStyles.badgeSuccess,
  applying:   uiStyles.badgeInfo,
  announced:  uiStyles.badgeWarning,
  review:     uiStyles.badgePrimary,
  closed:     uiStyles.badgeNeutral,
}

const STATUS_LABEL: Record<string, string> = {
  recruiting: '모집 중', applying: '신청/심사 중', announced: '당첨 발표', review: '후기', closed: '종료',
}

const NEXT_STATUS: Partial<Record<AdminEvent['status'], AdminEvent['status']>> = {
  recruiting: 'applying',
  applying:   'announced',
  announced:  'review',
  review:     'closed',
}

type View = 'events' | 'surveys'

export function EventsAdminPage() {
  const [view, setView] = useState<View>('events')
  const [events, setEvents] = useState<AdminEvent[]>([])
  const [surveys, setSurveys] = useState<AdminSurvey[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [applicants, setApplicants] = useState<{ eventId: string; list: EventApplicant[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  async function loadEvents() {
    setLoading(true)
    const res = await adminEventsApi.list()
    setLoading(false)
    if (res.ok) setEvents(res.data.events)
    else setError(res.error.message)
  }

  async function loadSurveys() {
    setLoading(true)
    const res = await adminEventsApi.getSurveys()
    setLoading(false)
    if (res.ok) setSurveys(res.data.surveys)
    else setError(res.error.message)
  }

  useEffect(() => {
    if (view === 'events') loadEvents()
    else loadSurveys()
  }, [view])

  async function handleStatusChange(id: string, next: AdminEvent['status']) {
    setUpdating(id)
    const res = await adminEventsApi.updateStatus(id, next)
    setUpdating(null)
    if (res.ok) { setSuccessMsg(`상태 변경 완료: ${STATUS_LABEL[next]}`); loadEvents() }
    else setError(res.error.message)
  }

  async function toggleApplicants(eventId: string) {
    if (applicants?.eventId === eventId) { setApplicants(null); return }
    const res = await adminEventsApi.getApplicants(eventId)
    if (res.ok) setApplicants({ eventId, list: res.data.applicants })
  }

  const viewTabs: { value: View; label: string }[] = [
    { value: 'events',  label: '이벤트' },
    { value: 'surveys', label: '서베이' },
  ]

  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>이벤트·서베이 관리</h1>
          <p className={a.pageSub}>이벤트 상태 전환, 당첨 발표, 서베이 결과</p>
        </div>
        <Btn variant="ghost" size="sm" loading={loading}
          icon={<RefreshCw size={14} strokeWidth={2.5} aria-hidden="true" />}
          onClick={() => view === 'events' ? loadEvents() : loadSurveys()}>
          새로고침
        </Btn>
      </div>

      <div style={{ display:'flex', gap:'var(--sp-2)', marginBottom:'var(--sp-5)' }}>
        {viewTabs.map(t => (
          <button key={t.value}
            className={view === t.value
              ? `${uiStyles.badge} ${uiStyles.badgePrimary}`
              : `${uiStyles.badge} ${uiStyles.badgeNeutral}`}
            style={{ cursor:'pointer', height:'32px', padding:'0 14px' }}
            onClick={() => setView(t.value)}>
            {t.label}
          </button>
        ))}
      </div>

      {successMsg && <div className={a.successBanner} role="alert">{successMsg}</div>}
      {error && <div className={a.errorBanner}>{error}</div>}

      {view === 'events' && (
        loading ? (
          <div className={a.skelTableWrap}>
            {[1,2,3].map(i => <div key={i} className={`${a.skelBlock} ${a.skelRow}`} />)}
          </div>
        ) : events.length === 0 ? (
          <div className={a.emptyState}>
            <CalendarDays size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true" />
            <p className={a.emptyTitle}>이벤트가 없습니다</p>
          </div>
        ) : (
          <div className={a.tableWrap}>
            <table className={a.table}>
              <thead>
                <tr>
                  <th>제목</th><th>상태</th><th>기간</th><th>참여</th><th>상태 전환</th><th>신청자</th>
                </tr>
              </thead>
              <tbody>
                {events.flatMap(ev => {
                  const cls = STATUS_CLS[ev.status] ?? uiStyles.badgeNeutral
                  const next = NEXT_STATUS[ev.status]
                  const isExpanded = applicants?.eventId === ev.id
                  const rows = [
                    <tr key={ev.id}>
                      <td className={a.cellBold}>{ev.title}</td>
                      <td><span className={`${uiStyles.badge} ${cls}`}>{ev.statusLabel}</span></td>
                      <td className={a.cellTime}>{ev.period ?? '-'}</td>
                      <td className={a.cellMuted}>{ev.applicants ?? 0}명</td>
                      <td>
                        {next ? (
                          <Btn variant="soft" size="sm"
                            loading={updating === ev.id}
                            onClick={() => handleStatusChange(ev.id, next)}>
                            {STATUS_LABEL[next]}(으)로
                          </Btn>
                        ) : (
                          <span className={a.cellMuted}>—</span>
                        )}
                      </td>
                      <td>
                        <Btn variant="ghost" size="sm"
                          icon={<Users size={13} strokeWidth={2.5} aria-hidden="true" />}
                          iconRight={
                            <ChevronDown size={12} aria-hidden="true"
                              style={{ transform: isExpanded ? 'rotate(180deg)' : 'none',
                                       transition: 'transform 160ms' }} />
                          }
                          onClick={() => toggleApplicants(ev.id)}>
                          신청자
                        </Btn>
                      </td>
                    </tr>
                  ]
                  if (isExpanded) {
                    rows.push(
                      <tr key={`${ev.id}-ap`}>
                        <td colSpan={6} style={{ padding:'var(--sp-3) var(--sp-5)', background:'var(--surface)' }}>
                          {applicants!.list.length === 0
                            ? <span style={{ fontSize:'var(--text-small)', color:'var(--ink-faint)' }}>신청자 없음</span>
                            : <div style={{ display:'flex', flexWrap:'wrap', gap:'var(--sp-2)' }}>
                                {applicants!.list.map(ap => (
                                  <span key={ap.id}
                                    className={`${uiStyles.badge} ${ap.isWinner ? uiStyles.badgeWarning : uiStyles.badgeNeutral}`}>
                                    {ap.memberName ?? ap.name ?? ap.memberId}
                                    {ap.isWinner ? ' ★' : ''}
                                  </span>
                                ))}
                              </div>
                          }
                        </td>
                      </tr>
                    )
                  }
                  return rows
                })}
              </tbody>
            </table>
          </div>
        )
      )}

      {view === 'surveys' && (
        loading ? (
          <div className={a.skelTableWrap}>
            {[1,2,3].map(i => <div key={i} className={`${a.skelBlock} ${a.skelRow}`} />)}
          </div>
        ) : surveys.length === 0 ? (
          <div className={a.emptyState}>
            <CalendarDays size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true" />
            <p className={a.emptyTitle}>서베이가 없습니다</p>
          </div>
        ) : (
          <div className={a.tableWrap}>
            <table className={a.table}>
              <thead>
                <tr><th>제목</th><th>상태</th><th>응답 수</th><th>생성일</th><th>결과</th></tr>
              </thead>
              <tbody>
                {surveys.map(sv => (
                  <tr key={sv.id}>
                    <td className={a.cellBold}>{sv.title}</td>
                    <td>
                      <span className={`${uiStyles.badge} ${sv.status !== 'closed' ? uiStyles.badgeSuccess : uiStyles.badgeNeutral}`}>
                        {sv.statusLabel ?? (sv.status !== 'closed' ? '진행 중' : '종료')}
                      </span>
                    </td>
                    <td className={a.cellMuted}>{sv.responses}명</td>
                    <td className={a.cellTime}>{new Date(sv.createdAt).toLocaleDateString('ko-KR')}</td>
                    <td>
                      <Btn variant="ghost" size="sm"
                        onClick={() => adminEventsApi.getSurveyResults(sv.id)
                          .then(r => { if (r.ok) alert(`${r.data.summary.title} — 응답 ${r.data.summary.responses}건 (${r.data.summary.note ?? r.data.summary.status})`) })}>
                        결과 보기
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  )
}
