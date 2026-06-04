import { useNavigate } from 'react-router-dom'
import { Activity, ClipboardList, Users, Baby, TrendingUp, BookText, CalendarDays, ArrowRight } from 'lucide-react'
import a from '../admin.module.css'

const CARDS = [
  { to:'/admin/api-logs',     Icon:Activity,     label:'API 모니터링',  desc:'고도몰 호출 성공/실패 + Retry', highlight:'★ 핵심 데모' },
  { to:'/admin/signup-queue', Icon:ClipboardList, label:'가입 승인 큐',  desc:'OCR 서류 수동 승인/반려' },
  { to:'/admin/members',      Icon:Users,         label:'회원 관리',    desc:'전체 회원 목록 (최고관리자)' },
  { to:'/admin/children',     Icon:Baby,          label:'다자녀 현황',  desc:'자녀 등록 현황 조회' },
  { to:'/admin/grade-history',Icon:TrendingUp,    label:'등급 이력',    desc:'등급 변동 이력 + 배치' },
  { to:'/admin/contents',     Icon:BookText,      label:'콘텐츠 관리',  desc:'라이브러리·뉴스 CMS' },
  { to:'/admin/events',       Icon:CalendarDays,  label:'이벤트·서베이', desc:'이벤트 상태 전환·당첨 발표' },
]

const FLOW_STEPS = [
  '멤버십 마이페이지에서 자녀 등록',
  '백엔드 → 고도몰 API 혜택 발급 호출',
  '셋째 등록 시 API 실패 (504 timeout)',
  'API 모니터링에서 실패 로그 확인',
  'Retry → 성공 전환 + 쿠폰 발급',
]

export function AdminDashboard() {
  const navigate = useNavigate()
  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>관리자 대시보드</h1>
          <p className={a.pageSub}>맘앤베이비 멤버십 운영 현황</p>
        </div>
      </div>

      <div className={a.statGrid}>
        {CARDS.map(({ to, Icon, label, desc, highlight }) => (
          <button key={to} className={a.statCard} onClick={() => navigate(to)}>
            <div className={a.statIcon}><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></div>
            <p className={a.statLabel}>{label}</p>
            <p className={a.statTitle} style={{display:'flex',alignItems:'center',gap:'6px'}}>
              {label}
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" style={{opacity:.4}} />
            </p>
            <p className={a.statDesc}>{desc}</p>
            {highlight && <span className={a.statHighlight}>{highlight}</span>}
          </button>
        ))}
      </div>

      <div className={a.flowBox}>
        <p className={a.flowTitle}>데모 클라이맥스 흐름</p>
        <div className={a.flowSteps}>
          {FLOW_STEPS.map((text, i) => (
            <div key={i} className={a.flowStep}>
              <div className={a.flowNum}>{i + 1}</div>
              <span className={a.flowText}>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
