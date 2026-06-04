// @file .../content/EventsPage.tsx
// 이벤트 — GET /content/events
// 모집→신청→당첨→후기 상태 흐름 카드 + 상세

import { useEffect, useState } from 'react'
import { Calendar, ArrowLeft } from 'lucide-react'
import { contentApi, type EventItem } from '../../../../lib/api'
import uiStyles from '../../../../components/ui.module.css'
import styles from './EventsPage.module.css'

const GI = (id: string) => ((id.charCodeAt(id.length-1) % 5) + 1) as 1|2|3|4|5

const SEED_EVENTS: EventItem[] = [
  { id:'e1', title:'우리 아기 100일 사진 이벤트', status:'winner', statusLabel:'당첨 발표', description:'100일 된 아기 사진을 공유하고 육아 선물 세트를 받아가세요! 총 50명 당첨.', startDate:'2025-05-01', endDate:'2025-05-31', imageEmoji:'📸', participants:1240 },
  { id:'e2', title:'임산부 무료 요가 클래스 신청', status:'recruiting', statusLabel:'모집 중', description:'전문 강사와 함께하는 임산부 요가 클래스. 매주 토요일 온라인 진행, 12주 과정.', startDate:'2025-06-01', endDate:'2025-06-15', imageEmoji:'🧘', participants:89 },
  { id:'e3', title:'육아 필수품 리뷰어 모집', status:'applied', statusLabel:'신청 완료', description:'신생아 필수 제품 3종을 무료로 사용하고 진솔한 리뷰를 남겨주세요.', startDate:'2025-05-20', endDate:'2025-06-10', imageEmoji:'📦', participants:340 },
  { id:'e4', title:'6월 모성 포토 에세이 공모', status:'recruiting', statusLabel:'모집 중', description:'임신·출산·육아의 순간을 담은 사진과 에세이를 접수하세요. 대상 상금 50만원.', startDate:'2025-06-01', endDate:'2025-06-30', imageEmoji:'🌺', participants:23 },
  { id:'e5', title:'4월 출산선물 당첨자 후기', status:'review', statusLabel:'후기 보기', description:'4월 당첨자 10분의 솔직한 출산선물 후기입니다. 출산 준비에 참고하세요.', startDate:'2025-04-01', endDate:'2025-04-30', imageEmoji:'🎁', participants:580 },
]

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  recruiting: { label: '모집 중',   color: '#16a34a', bg: '#f0fdf4' },
  applied:    { label: '신청 완료', color: '#2563eb', bg: '#eff6ff' },
  winner:     { label: '당첨 발표', color: '#d97706', bg: '#fffbeb' },
  review:     { label: '후기 보기', color: '#6d28d9', bg: '#f5f3ff' },
}

const STATUS_FILTERS = [
  { value:'all',        label:'전체' },
  { value:'recruiting', label:'모집 중' },
  { value:'applied',    label:'신청 완료' },
  { value:'winner',     label:'당첨 발표' },
  { value:'review',     label:'후기' },
]

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [detail, setDetail] = useState<EventItem | null>(null)

  useEffect(() => {
    setLoading(true)
    contentApi.getEvents().then(res => {
      setLoading(false)
      if (res.ok && res.data.events.length > 0) setEvents(res.data.events)
      else setEvents(SEED_EVENTS)
    })
  }, [])

  const shown = filter === 'all' ? events : events.filter(e => e.status === filter)

  if (detail) {
    const meta = STATUS_META[detail.status] ?? { label: detail.statusLabel, color: '#6b7280', bg: '#f9fafb' }
    return (
      <div className={styles.detail}>
        <button className={styles.backBtn} onClick={() => setDetail(null)}>
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />목록
        </button>
        <div className={styles.detailHero}>
          <div className={`${styles.detailThumb} ${uiStyles['thumbGradient' + GI(detail.id)]}`}>
            <Calendar size={28} strokeWidth={1.25} aria-hidden="true" className={styles.thumbIcon} />
          </div>
          <span className={styles.detailStatus} style={{ color: meta.color, background: meta.bg }}>
            {meta.label}
          </span>
          <h1 className={styles.detailTitle}>{detail.title}</h1>
          <p className={styles.detailDates}>{detail.startDate} ~ {detail.endDate}</p>
          {detail.participants != null && (
            <p className={styles.detailParticipants}>{detail.participants.toLocaleString()}명 참여</p>
          )}
        </div>
        <div className={styles.detailBody}>
          <p>{detail.description}</p>
        </div>
        {detail.status === 'recruiting' && (
          <button className={styles.applyBtn}>신청하기</button>
        )}
        {detail.status === 'winner' && (
          <div className={styles.winnerNotice}>
            당첨자 발표가 완료되었습니다. 마이페이지에서 확인하세요.
          </div>
        )}
        {detail.status === 'review' && (
          <div className={styles.reviewNotice}>
            후기 열람은 후기 탭에서 확인 가능합니다.
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {/* Status flow indicator */}
      <div className={styles.flowBar}>
        {(['recruiting','applied','winner','review'] as const).map((s, i) => (
          <div key={s} className={styles.flowStep}>
            <div className={styles.flowDot}
              style={{ background: STATUS_META[s].color }}
            />
            <span className={styles.flowLabel}>{STATUS_META[s].label}</span>
            {i < 3 && <span className={styles.flowArrow}>→</span>}
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className={styles.filters}>
        {STATUS_FILTERS.map(f => (
          <button
            key={f.value}
            className={styles.filterChip}
            data-active={filter === f.value}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.skelList}>
          {[1,2,3].map(i => <div key={i} className={`${uiStyles.skel} ${styles.skelItem}`} />)}
        </div>
      ) : (
        <div className={styles.list}>
          {shown.map(event => {
            const meta = STATUS_META[event.status] ?? { label: event.statusLabel, color: 'var(--ink-faint)', bg: 'var(--surface-2)' }
            return (
              <button
                key={event.id}
                className={styles.card}
                onClick={() => setDetail(event)}
              >
                <div className={styles.cardLeft}>
                  <div className={`${styles.cardThumb} ${uiStyles['thumbGradient' + GI(event.id)]}`}>
                    <Calendar size={20} strokeWidth={1.5} aria-hidden="true" className={styles.thumbIcon} />
                  </div>
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.cardMeta}>
                    <span className={uiStyles.badge} style={{ color: meta.color, background: meta.bg }}>
                      {meta.label}
                    </span>
                    {event.participants != null && (
                      <span className={styles.participants}>{event.participants.toLocaleString()}명</span>
                    )}
                  </div>
                  <h3 className={styles.cardTitle}>{event.title}</h3>
                  <p className={styles.cardDesc}>{event.description}</p>
                  <p className={styles.cardDates}>{event.startDate} ~ {event.endDate}</p>
                </div>
              </button>
            )
          })}
          {shown.length === 0 && (
            <div className={styles.empty}>해당하는 이벤트가 없습니다.</div>
          )}
        </div>
      )}
    </div>
  )
}
