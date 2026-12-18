// 관리자 웹이 쓰는 저장소 요청. 모두 로그인한 관리자·검수자 권한으로 불러요(RLS와 함수 안 권한 확인이 한 번 더 막아요).
import { db, rpc } from '@/lib/backend';

export type Role = 'student' | 'reviewer' | 'admin';
export const roleLabel: Record<Role, string> = { student: '수강생', reviewer: '검수자', admin: '관리자' };

// 이용권 이름. 가격은 아직 확정 전이라 이름만 둬요.
export const PLANS: { id: string; label: string }[] = [
  { id: 'free', label: '무료' },
  { id: 'launch', label: '런칭' },
  { id: 'standard', label: '표준' },
  { id: 'premium', label: '합격 보장형' },
  { id: 'imyong-cards', label: '임용 암기카드' },
  { id: 'staff', label: '운영·검수용' },
];
export const planLabel = (id: string) => PLANS.find((p) => p.id === id)?.label || id;

export type Stats = {
  members: number; staff: number; paid: number; new7: number; active7: number; reports_open: number;
  lectures: Partial<Record<'draft' | 'checking' | 'approved' | 'published', number>>;
};
export const adminStats = () => rpc<Stats>('admin_stats');

export type MemberRow = {
  id: string; email: string | null; display_name: string | null; role: Role; plan: string; plan_until: string | null;
  created_at: string; last_active: string | null; lectures: number;
};
export const adminMembers = (q = '', lim = 200) => rpc<MemberRow[]>('admin_members', { q, lim });
export const grantPlan = (target: string, plan: string, until: string | null, memo: string) =>
  rpc<void>('grant_plan', { target, new_plan: plan, new_until: until, memo });
export const setRole = (target: string, role: Role) => rpc<void>('set_role', { target, new_role: role });

export type PlanEvent = { id: number; plan: string; plan_until: string | null; memo: string | null; created_at: string };
export const planEvents = (userId: string) =>
  db<PlanEvent[]>('plan_events?user_id=eq.' + encodeURIComponent(userId) + '&select=id,plan,plan_until,memo,created_at&order=created_at.desc&limit=50');

export type ReportStatus = 'open' | 'fixing' | 'fixed' | 'rejected';
export const reportStatusLabel: Record<ReportStatus, { label: string; cls: string }> = {
  open: { label: '새 신고', cls: 'red' },
  fixing: { label: '고치는 중', cls: 'amber' },
  fixed: { label: '처리 완료', cls: 'green' },
  rejected: { label: '문제없음', cls: 'gray' },
};
export const reportKindLabel: Record<string, string> = {
  content: '내용 오류', question: '문제·정답', audio: '음성', screen: '화면', other: '기타',
};
export type ReportRow = {
  id: number; user_id: string | null; lecture_id: string; scene: number | null; kind: string; body: string;
  status: ReportStatus; admin_note: string | null; created_at: string; resolved_at: string | null;
};
export const listReports = () => db<ReportRow[]>('reports?select=*&order=created_at.desc&limit=300');
export const updateReport = (id: number, status: ReportStatus, note: string) =>
  db<void>('reports?id=eq.' + id, {
    method: 'PATCH',
    body: { status, admin_note: note.trim() || null, resolved_at: status === 'fixed' || status === 'rejected' ? new Date().toISOString() : null },
    prefer: 'return=minimal',
  });

export type LectureRow = {
  id: string; title: string; subject: string | null; num: string | null;
  review: 'draft' | 'checking' | 'approved'; published: boolean; free_preview: boolean; reviewer_note: string | null; updated_at?: string;
};
export const listLectureRows = () => db<LectureRow[]>('lectures?select=*');
export const saveLecture = (row: LectureRow) => {
  const body = { id: row.id, title: row.title, subject: row.subject, num: row.num, review: row.review, published: row.published, free_preview: row.free_preview, reviewer_note: row.reviewer_note };
  return db<LectureRow[]>('lectures?on_conflict=id', { method: 'POST', body, prefer: 'resolution=merge-duplicates,return=representation' });
};

// 강의 파일 목록(/lec/index.json)
export type LecIndex = { id: string; subject: string; unit: string; num: string; title: string; review: string; url: string; script: string; scenes: string[]; minutes?: string };
export async function lectureIndex(): Promise<LecIndex[]> {
  const r = await fetch('/lec/index.json', { cache: 'no-store' });
  if (!r.ok) return [];
  const j = await r.json();
  return (j.lectures || []) as LecIndex[];
}

export const fmtDate = (s: string | null | undefined) => {
  if (!s) return '-';
  const d = new Date(s);
  return d.toLocaleDateString('ko-KR', { year: '2-digit', month: 'numeric', day: 'numeric' });
};
export const fmtDateTime = (s: string | null | undefined) => {
  if (!s) return '-';
  const d = new Date(s);
  return d.toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};
export const errText = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e);
  if (/staff only|admin only/.test(m)) return '이 일은 관리자 권한이 있어야 해요.';
  if (/cannot change own role/.test(m)) return '내 역할은 내가 바꿀 수 없어요. 다른 관리자가 바꿔야 해요.';
  if (/Failed to fetch|NetworkError/.test(m)) return '인터넷 연결을 확인해 주세요.';
  return '처리하지 못했어요. ' + m.slice(0, 120);
};
