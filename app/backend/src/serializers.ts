// @TASK BE-SERIALIZE - DB row → API object mappers
// @SPEC docs/features/membership-demo/API_SPEC.md#member-객체
export interface MemberRow {
  id: string;
  email: string;
  name: string;
  birth_date: string | null;
  gender: string | null;
  status: string;
  grade: string;
  joined_via: string | null;
  act_posts: number;
  act_attendance: number;
  act_events: number;
  act_surveys: number;
  created_at: string;
}

// 활동 세부 + 합산 점수 (M5, 요구2)
export function activityOf(m: MemberRow) {
  const activity = {
    posts: m.act_posts ?? 0,
    attendance: m.act_attendance ?? 0,
    events: m.act_events ?? 0,
    surveys: m.act_surveys ?? 0,
  };
  const activityScore = activity.posts + activity.attendance + activity.events + activity.surveys;
  return { activity, activityScore };
}

export function memberView(m: MemberRow) {
  const profileComplete = !!m.birth_date && !!m.gender;
  return {
    id: m.id,
    email: m.email,
    name: m.name,
    birthDate: m.birth_date ?? null,
    gender: m.gender ?? null,
    status: m.status as 'pending' | 'active',
    grade: m.grade as 'BRONZE' | 'SILVER' | 'GOLD' | 'VIP',
    profileComplete,
    joinedVia: m.joined_via ?? null,
  };
}

export interface ChildRow {
  id: string;
  member_id: string;
  name: string;
  birth_date: string | null;
  order_no: number;
  created_at: string;
}

export function childView(c: ChildRow) {
  return {
    id: c.id,
    name: c.name,
    birthDate: c.birth_date ?? null,
    childOrder: c.order_no,
  };
}

export interface CouponRow {
  id: string;
  member_id: string;
  title: string;
  type: string;
  status: string;
  issued_at: string;
  source_log_id: string | null;
}

export function couponView(c: CouponRow) {
  return {
    id: c.id,
    title: c.title,
    type: c.type as 'welcome' | 'dtc_bundle' | 'multichild',
    status: c.status as 'active',
    issuedAt: c.issued_at,
    sourceLogId: c.source_log_id ?? null,
  };
}

export interface LogRow {
  id: string;
  endpoint: string;
  member_id: string | null;
  request: string;
  response: string;
  status: string;
  retried: number;
  created_at: string;
}

export function logView(l: LogRow) {
  return {
    id: l.id,
    endpoint: l.endpoint,
    status: l.status as 'SUCCESS' | 'FAILED',
    memberId: l.member_id,
    request: safeParse(l.request),
    response: safeParse(l.response),
    retried: !!l.retried,
    createdAt: l.created_at,
  };
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
}
