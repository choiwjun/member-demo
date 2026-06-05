// TierProgress — metallic badge + step bar + benefits (Nike/Starbucks rewards feel)
import type { TierInfo } from '../lib/api'
import styles from './TierProgress.module.css'

interface Props { grade: string; tier?: TierInfo | string | null }

const GRADES = ['BRONZE','SILVER','GOLD','VIP'] as const
type Grade = typeof GRADES[number]

const META: Record<Grade, {
  label:string; icon:string;
  color:string; bg:string; ring:string;
  benefits:string[]; nextDesc:string
}> = {
  BRONZE:{ label:'브론즈', icon:'B', color:'var(--tier-bronze)', bg:'var(--tier-bronze-bg)', ring:'oklch(0.63 0.08 55 / 0.25)',
    benefits:['월 1회 할인 쿠폰','생일 특별 혜택','콘텐츠 기본 열람'],
    nextDesc:'5회 구매 또는 30일 활동으로 실버 달성' },
  SILVER:{ label:'실버', icon:'S', color:'var(--tier-silver)', bg:'var(--tier-silver-bg)', ring:'oklch(0.54 0.012 250 / 0.25)',
    benefits:['무료배송 월 2회','쿠폰 5% 추가','전문가 Q&A 열람','라이브러리 전체'],
    nextDesc:'10회 구매 또는 3개월 연속 활동으로 골드 달성' },
  GOLD:  { label:'골드', icon:'G', color:'var(--tier-gold)', bg:'var(--tier-gold-bg)', ring:'oklch(0.72 0.12 88 / 0.25)',
    benefits:['무료배송 무제한','쿠폰 10% 추가','DTC 전용관 입장','전문가 상담 월 1회'],
    nextDesc:'20회 구매 또는 VIP 추천으로 VIP 달성' },
  VIP:   { label:'VIP', icon:'V', color:'var(--tier-vip)', bg:'var(--tier-vip-bg)', ring:'oklch(0.45 0.07 300 / 0.25)',
    benefits:['전 혜택 포함','전담 케어 매니저','시즌 한정 선물','다자녀 혜택 우선'],
    nextDesc:'최고 등급입니다' },
}

const DEFAULT_PCT: Record<Grade,number> = { BRONZE:32, SILVER:58, GOLD:78, VIP:100 }

function parseTier(grade:string, tier?:TierInfo|string|null): TierInfo {
  if (tier && typeof tier === 'object') {
    // Normalize: backend may send `progress` instead of `progressPct`
    const raw = tier as unknown as Record<string, unknown>
    const pct =
      typeof raw.progressPct === 'number' ? raw.progressPct :
      typeof raw.progress    === 'number' ? raw.progress    :
      null
    if (pct !== null) {
      const g2 = (GRADES.includes((raw.current as Grade)) ? raw.current : grade) as Grade
      const meta2 = META[g2] ?? META['BRONZE']
      return {
        current:      (raw.current as string)      ?? g2,
        currentLabel: (raw.currentLabel as string)  ?? meta2.label,
        next:         (raw.next as string|null)     ?? null,
        nextLabel:    (raw.nextLabel as string|null) ?? null,
        progressPct:  pct,
        progressDesc: (raw.progressDesc as string)  ?? meta2.nextDesc,
        benefits:     Array.isArray(raw.benefits)   ? (raw.benefits as string[]) : meta2.benefits,
      }
    }
  }
  // Pure static fallback — no usable progressPct from backend
  const g = (GRADES.includes(grade as Grade) ? grade : 'BRONZE') as Grade
  const idx = GRADES.indexOf(g)
  const meta = META[g]
  const next = idx < GRADES.length-1 ? GRADES[idx+1] : null
  return {
    current: g,
    currentLabel: meta.label,
    next,
    nextLabel: next ? META[next].label : null,
    progressPct: DEFAULT_PCT[g],
    progressDesc: meta.nextDesc,
    benefits: meta.benefits,
  }
}

export function TierProgress({ grade, tier }: Props) {
  const g = (GRADES.includes(grade as Grade) ? grade : 'BRONZE') as Grade
  const info = parseTier(grade, tier)
  const meta = META[g]
  const isMax = info.next === null
  const curIdx = GRADES.indexOf(g)

  return (
    <div className={styles.card} style={{ background: meta.bg }}>
      {/* Badge row */}
      <div className={styles.header}>
        <div className={styles.badge}
          style={{ color: meta.color, boxShadow: `0 0 0 3px ${meta.ring}` }}>
          <span className={styles.badgeIcon}>{meta.icon}</span>
          <span className={styles.badgeName}>{meta.label}</span>
        </div>
        {!isMax && info.nextLabel && (
          <div className={styles.nextGoal}>
            <span className={styles.nextLabel}>다음: {info.nextLabel}</span>
            <span className={styles.pct}>{info.progressPct}%</span>
          </div>
        )}
        {isMax && <span className={styles.maxLabel}>최고 등급</span>}
      </div>

      {/* Progress bar */}
      {!isMax && (
        <div className={styles.progressSection}>
          <div className={styles.track}>
            <div className={styles.fill}
              style={{ width:`${info.progressPct}%`, background: meta.color }} />
          </div>
          <p className={styles.progressDesc}>{info.progressDesc}</p>
        </div>
      )}

      {/* Grade steps */}
      <div className={styles.steps}>
        {GRADES.map((grd, i) => {
          const m = META[grd]
          const done = i <= curIdx
          const current = grd === g
          return (
            <div key={grd} className={styles.step}>
              {i > 0 && <div className={`${styles.stepLine} ${i <= curIdx ? styles.stepLineDone : ''}`} />}
              <div className={`${styles.stepDot} ${done ? styles.stepDotDone : ''} ${current ? styles.stepDotCurrent : ''}`}
                style={done ? { background: m.color, borderColor: m.color } : {}}
                aria-current={current ? 'step' : undefined}>
                {done && !current && <span className={styles.stepCheck}>✓</span>}
                {current && <span className={styles.stepCheck}>{m.icon}</span>}
              </div>
              <span className={styles.stepLabel}
                style={current ? { color: m.color, fontWeight:700 } : {}}>
                {m.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Benefits */}
      <ul className={styles.benefits} aria-label="등급 혜택">
        {info.benefits.map((b,i) => (
          <li key={i} className={styles.benefit}>
            <span className={styles.benefitDot} style={{ background: meta.color }} aria-hidden="true" />
            {b}
          </li>
        ))}
      </ul>
    </div>
  )
}
