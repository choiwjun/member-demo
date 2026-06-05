// @file src/lib/api.ts
// API client — base http://localhost:4000
// Attaches Authorization: Bearer <token> from localStorage["demo_sso_token"]
// Unwraps { ok, data } / { ok, error }

// Prod (Vercel): same-origin serverless function under /api. Dev: local backend on :4000.
const BASE_URL = import.meta.env.PROD ? '/api' : 'http://localhost:4000'
const TOKEN_KEY = 'demo_sso_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

// Admin role stored separately for demo role-toggle
const ADMIN_ROLE_KEY = 'demo_admin_role'
export function getAdminRole(): string {
  return localStorage.getItem(ADMIN_ROLE_KEY) ?? 'admin'
}
export function setAdminRole(role: 'superadmin' | 'admin'): void {
  localStorage.setItem(ADMIN_ROLE_KEY, role)
}

// ----------------------------------------------------------------
// Core fetch wrapper
// ----------------------------------------------------------------
interface ApiOk<T> {
  ok: true
  data: T
}
interface ApiError {
  ok: false
  error: { code: string; message: string }
}
export type ApiResult<T> = ApiOk<T> | ApiError

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  extraHeaders?: Record<string, string>
): Promise<ApiResult<T>> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  }

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })

    // Try to parse JSON regardless of status
    let json: unknown
    try {
      json = await res.json()
    } catch {
      return {
        ok: false,
        error: { code: 'PARSE_ERROR', message: '응답을 파싱할 수 없습니다.' },
      }
    }

    return json as ApiResult<T>
  } catch (err) {
    // Network error (backend not running, etc.)
    const message =
      err instanceof Error ? err.message : '서버에 연결할 수 없습니다.'
    return {
      ok: false,
      error: { code: 'NETWORK_ERROR', message },
    }
  }
}

function get<T>(path: string, extraHeaders?: Record<string, string>) {
  return request<T>('GET', path, undefined, extraHeaders)
}
function post<T>(path: string, body?: unknown, extraHeaders?: Record<string, string>) {
  return request<T>('POST', path, body, extraHeaders)
}

// ----------------------------------------------------------------
// Auth
// ----------------------------------------------------------------
export interface Member {
  id: string
  email: string
  name: string
  birthDate: string | null
  gender: 'M' | 'F' | null
  status: 'pending' | 'active'
  grade: 'BRONZE' | 'SILVER' | 'GOLD' | 'VIP'
  profileComplete: boolean
  joinedVia: string
}

export interface SocialLoginData {
  token: string
  member: Member
  profileComplete: boolean
}

export const authApi = {
  socialLogin: (provider: 'kakao' | 'naver' | 'google' | 'apple') =>
    post<SocialLoginData>(`/auth/social/${provider}`),

  signup: (payload: {
    provider: string
    email: string
    name: string
    birthDate: string
    gender: 'M' | 'F'
    document?: { type: string }
  }) => post<{ token: string; member: Member }>('/auth/signup', payload),

  completeProfile: (payload: { birthDate: string; gender: 'M' | 'F' }) =>
    post<{ member: Member }>('/auth/profile', payload),

  getSession: () =>
    get<{ valid: boolean; member: Member }>('/auth/session'),

  logout: () => post<Record<string, never>>('/auth/logout'),
}

// ----------------------------------------------------------------
// Members / Children / Coupons
// ----------------------------------------------------------------
export interface Child {
  id: string
  name: string
  birthDate: string
  childOrder: number
}

export interface Coupon {
  id: string
  title: string
  type: 'welcome' | 'dtc_bundle' | 'multichild'
  status: 'active'
  issuedAt: string
  sourceLogId: string
}

export interface GrantResult {
  status: 'SUCCESS' | 'FAILED'
  benefitCode?: string
  title?: string
  logId: string
}

// Tier shape returned by GET /members/me (backend may extend this)
export interface TierInfo {
  current: string        // e.g. "SILVER"
  currentLabel: string   // e.g. "실버"
  next: string | null    // e.g. "GOLD"
  nextLabel: string | null
  progressPct: number    // 0–100
  progressDesc: string   // e.g. "구매 3회 더 하면 GOLD"
  benefits: string[]     // e.g. ["무료배송", "쿠폰 5% 추가"]
}

export const memberApi = {
  getMe: () =>
    get<{ member: Member; children: Child[]; coupons: Coupon[]; grade: string; tier: TierInfo | string }>('/members/me'),

  addChild: (payload: { name: string; birthDate: string }) =>
    post<{ child: Child; grant: GrantResult; coupons: Coupon[] }>('/members/me/children', payload),

  getChildren: () =>
    get<{ children: Child[] }>('/members/me/children'),

  getCoupons: () =>
    get<{ coupons: Coupon[] }>('/members/me/coupons'),
}

// ----------------------------------------------------------------
// Admin
// ----------------------------------------------------------------
export interface ApiLog {
  id: string
  endpoint: string
  status: 'SUCCESS' | 'FAILED'
  memberId: string
  request: string
  response: string
  retried: boolean
  createdAt: string
}

export interface SignupQueueItem {
  docId: string
  memberId: string
  name: string
  email: string
  ocrStatus: 'recognized' | 'unrecognized'
  ocrConfidence: number | null
  docType: string
  ocrLabel: string
  document?: { type: string; docType?: string; ocrStatus?: string }
  createdAt?: string
}

export interface GradeHistoryItem {
  id: string
  memberId: string
  memberName?: string
  fromGrade: string
  toGrade: string
  reason: string
  createdAt: string
}

export interface ChildRow {
  id: string
  memberId: string
  memberName?: string
  name: string
  birthDate: string
  childOrder: number
}

function adminHeaders() {
  return { 'X-Admin-Role': getAdminRole() }
}

export const adminApi = {
  getLogs: () =>
    get<{ logs: ApiLog[] }>('/admin/api-logs', adminHeaders()),

  retryLog: (id: string) =>
    post<{ log: ApiLog; coupon?: Coupon }>(`/admin/api-logs/${id}/retry`, undefined, adminHeaders()),

  getSignupQueue: () =>
    get<{ queue: SignupQueueItem[] }>('/admin/signup-queue', adminHeaders()),

  approveSignup: (id: string) =>
    post<{ member: Member }>(`/admin/signup-queue/${id}/approve`, undefined, adminHeaders()),

  rejectSignup: (id: string) =>
    post<{ member: Member }>(`/admin/signup-queue/${id}/reject`, undefined, adminHeaders()),

  getMembers: () =>
    get<{ members: Member[] }>('/admin/members', adminHeaders()),

  getGradeHistory: () =>
    get<{ history: GradeHistoryItem[] }>('/admin/grade-history', adminHeaders()),

  getChildren: () =>
    get<{ rows: ChildRow[] }>('/admin/children', adminHeaders()),

  runTiering: () =>
    post<{ updated: Member[] }>('/admin/tiering/run', undefined, adminHeaders()),
}

// ----------------------------------------------------------------
// Admin M5 — Contents CMS + Events/Surveys
// ----------------------------------------------------------------
export interface AdminContent {
  id: string
  kind: 'library' | 'news'
  title: string
  body?: string
  category?: string
  stage?: string          // backend alias for category (defensive)
  lifecycle?: string
  status?: 'published' | 'draft'  // may be absent; treat absence as 'published'
  createdAt: string
  updatedAt?: string
}

export interface AdminEvent {
  id: string
  title: string
  type?: string
  status: 'recruiting' | 'applying' | 'announced' | 'review' | 'closed'
  statusLabel: string
  summary?: string
  period?: string
  applicants?: number
  winners?: number
  createdAt?: string
}

export interface EventApplicant {
  id: string
  memberId: string
  memberName?: string
  name?: string           // backend alias for memberName (defensive)
  appliedAt: string
  isWinner?: boolean
}

export interface AdminSurvey {
  id: string
  title: string
  status: string
  statusLabel?: string
  responses: number
  createdAt: string
}

export interface SurveyResultSummary {
  surveyId: string
  title: string
  status: string
  responses: number
  note?: string
}

export const adminContentsApi = {
  list: (kind?: 'library' | 'news') =>
    get<{ contents: AdminContent[] }>(`/admin/contents${kind ? `?kind=${kind}` : ''}`, adminHeaders()),
  create: (payload: Partial<AdminContent>) =>
    post<{ content: AdminContent }>('/admin/contents', payload, adminHeaders()),
  update: (id: string, payload: Partial<AdminContent>) =>
    request_patch<{ content: AdminContent }>(`/admin/contents/${id}`, payload, adminHeaders()),
  remove: (id: string) =>
    request_delete<Record<string, never>>(`/admin/contents/${id}`, adminHeaders()),
}

export const adminEventsApi = {
  list: () =>
    get<{ events: AdminEvent[] }>('/admin/events', adminHeaders()),
  updateStatus: (id: string, status: AdminEvent['status']) =>
    request_patch<{ event: AdminEvent }>(`/admin/events/${id}`, { status }, adminHeaders()),
  getApplicants: (id: string) =>
    get<{ applicants: EventApplicant[] }>(`/admin/events/${id}/applicants`, adminHeaders()),
  getSurveys: () =>
    get<{ surveys: AdminSurvey[] }>('/admin/surveys', adminHeaders()),
  getSurveyResults: (id: string) =>
    get<{ summary: SurveyResultSummary }>(`/admin/surveys/${id}/results`, adminHeaders()),
}

// PATCH / DELETE helpers (not exposed at top level to keep api.ts clean)
async function request_patch<T>(path: string, body: unknown, extraHeaders?: Record<string, string>) {
  return request<T>('PATCH', path, body, extraHeaders)
}
async function request_delete<T>(path: string, extraHeaders?: Record<string, string>) {
  return request<T>('DELETE', path, undefined, extraHeaders)
}

// ----------------------------------------------------------------
// Content types — API_SPEC §Mock 데이터 조회 (보기용 시드)
// Backend returns these shapes; frontend renders as-is with graceful fallback
// ----------------------------------------------------------------
export interface CommunityPost {
  id: string
  type: 'user' | 'expert'
  category: string        // e.g. "임신 10주차", "모유수유", "이유식"
  title: string
  body: string
  author: string
  authorRole?: string     // "전문가" | undefined
  likes: number
  comments: number
  shares: number
  replies?: number
  grade?: string          // required grade to view, e.g. "SILVER"
  weekTag?: string        // e.g. "10주차"
  createdAt: string
}

export interface LibraryItem {
  id: string
  lifecycle: 'prep' | 'pregnancy' | 'parenting'   // 임신준비/임신/육아
  lifecycleLabel: string
  category: string        // e.g. "영양", "운동", "심리"
  title: string
  summary: string
  author: string
  readMinutes: number
  imageEmoji: string
  createdAt: string
}

export interface NewsArticle {
  id: string
  type: 'notice' | 'news'
  title: string
  summary: string
  createdAt: string
}

export interface EventItem {
  id: string
  title: string
  status: 'recruiting' | 'applied' | 'winner' | 'review'
  statusLabel: string
  description: string
  startDate: string
  endDate: string
  imageEmoji: string
  participants?: number
}

export const contentApi = {
  getCommunity: () => get<{ posts: CommunityPost[] }>('/content/community'),
  getLibrary:   () => get<{ items: LibraryItem[] }>('/content/library'),
  getNews:      () => get<{ articles: NewsArticle[] }>('/content/news'),
  getEvents:    () => get<{ events: EventItem[] }>('/content/events'),
}
