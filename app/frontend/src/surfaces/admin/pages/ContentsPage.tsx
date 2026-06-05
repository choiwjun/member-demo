// @file ContentsPage.tsx — GET/POST/PATCH/DELETE /admin/contents?kind=library|news
import { useEffect, useState } from 'react'
import { BookText, Plus, Pencil, Trash2, RefreshCw } from 'lucide-react'
import { adminContentsApi, type AdminContent } from '../../../lib/api'
import { Btn } from '../../../components/Btn'
import uiStyles from '../../../components/ui.module.css'
import a from '../admin.module.css'

type KindFilter = 'all' | 'library' | 'news'

export function ContentsPage() {
  const [contents, setContents] = useState<AdminContent[]>([])
  const [loading, setLoading] = useState(true)
  const [kind, setKind] = useState<KindFilter>('all')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const k = kind === 'all' ? undefined : kind
    const res = await adminContentsApi.list(k)
    setLoading(false)
    if (res.ok) setContents(res.data.contents)
    else setError(res.error.message)
  }
  useEffect(() => { load() }, [kind])

  async function handleDelete(id: string, title: string) {
    if (!confirm(`"${title}" 을(를) 삭제하시겠습니까?`)) return
    setDeleting(id)
    const res = await adminContentsApi.remove(id)
    setDeleting(null)
    if (res.ok) { setSuccessMsg('삭제 완료'); load() }
    else setError(res.error.message)
  }

  const KIND_TABS: { value: KindFilter; label: string }[] = [
    { value: 'all', label: '전체' },
    { value: 'library', label: '라이브러리' },
    { value: 'news', label: '뉴스' },
  ]

  return (
    <div className={a.page}>
      <div className={a.pageHead}>
        <div>
          <h1 className={a.pageTitle}>콘텐츠 관리</h1>
          <p className={a.pageSub}>라이브러리·뉴스 업로드 및 수정 CMS</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Btn variant="ghost" size="sm" loading={loading}
            icon={<RefreshCw size={14} strokeWidth={2.5} aria-hidden="true" />}
            onClick={load}>새로고침</Btn>
          <Btn size="sm"
            icon={<Plus size={14} strokeWidth={2.5} aria-hidden="true" />}
            onClick={() => alert('콘텐츠 작성 모달 — M5 완성 시 구현')}>
            콘텐츠 추가
          </Btn>
        </div>
      </div>

      {successMsg && <div className={a.successBanner} role="alert">{successMsg}</div>}
      {error && <div className={a.errorBanner}>{error}</div>}

      {/* Kind filter */}
      <div style={{ display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-4)' }}>
        {KIND_TABS.map(t => (
          <button key={t.value}
            className={kind === t.value ? `${uiStyles.badge} ${uiStyles.badgePrimary}` : `${uiStyles.badge} ${uiStyles.badgeNeutral}`}
            style={{ cursor: 'pointer', height: '32px', padding: '0 12px' }}
            onClick={() => setKind(t.value)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={a.skelTableWrap}>
          {[1,2,3,4].map(i => <div key={i} className={`${a.skelBlock} ${a.skelRow}`} />)}
        </div>
      ) : contents.length === 0 ? (
        <div className={a.emptyState}>
          <BookText size={40} strokeWidth={1.25} className={a.emptyIcon} aria-hidden="true" />
          <p className={a.emptyTitle}>콘텐츠가 없습니다</p>
          <p className={a.emptyDesc}>콘텐츠 추가 버튼을 눌러 라이브러리 또는 뉴스를 등록하세요.</p>
        </div>
      ) : (
        <div className={a.tableWrap}>
          <table className={a.table}>
            <thead><tr>
              <th>종류</th><th>제목</th><th>카테고리</th><th>상태</th><th>수정일</th><th>액션</th>
            </tr></thead>
            <tbody>
              {contents.map(c => (
                <tr key={c.id}>
                  <td>
                    <span className={`${uiStyles.badge} ${c.kind==='library'?uiStyles.badgePrimary:uiStyles.badgeNeutral}`}>
                      {c.kind==='library'?'라이브러리':'뉴스'}
                    </span>
                  </td>
                  <td className={a.cellBold}>{c.title}</td>
                  <td className={a.cellMuted}>{c.category ?? c.stage ?? '-'}</td>
                  <td>
                    {(() => {
                      const s = c.status
                      const isDraft = s === 'draft'
                      return (
                        <span className={`${uiStyles.badge} ${isDraft ? uiStyles.badgeWarning : uiStyles.badgeSuccess}`}>
                          {isDraft ? '임시저장' : '게시됨'}
                        </span>
                      )
                    })()}
                  </td>
                  <td className={a.cellTime}>
                    {(c.updatedAt ?? c.createdAt)
                      ? new Date(c.updatedAt ?? c.createdAt).toLocaleDateString('ko-KR')
                      : '-'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                      <Btn variant="ghost" size="sm"
                        icon={<Pencil size={13} strokeWidth={2.5} aria-hidden="true" />}
                        onClick={() => alert(`"${c.title}" 수정 — M5 완성 시 구현`)}>
                        수정
                      </Btn>
                      <Btn variant="ghost" size="sm"
                        icon={<Trash2 size={13} strokeWidth={2.5} aria-hidden="true" />}
                        loading={deleting === c.id}
                        onClick={() => handleDelete(c.id, c.title)}>
                        삭제
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
