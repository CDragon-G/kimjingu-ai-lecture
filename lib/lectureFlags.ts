// 강의 공개 여부. 관리자 웹에서 정한 값을 저장소(lectures 표)에서 읽어요.
// 저장소가 없거나 표가 비어 있으면 null을 돌려주고, 화면은 지금처럼 모든 강의를 보여 줘요.
import { SB_KEY, SB_URL, backendOn } from '@/lib/backend';

export type LectureFlag = { id: string; review: 'draft' | 'checking' | 'approved'; published: boolean; free_preview: boolean };

let cache: Promise<Record<string, LectureFlag> | null> | null = null;

export function lectureFlags(): Promise<Record<string, LectureFlag> | null> {
  if (!backendOn()) return Promise.resolve(null);
  if (!cache) {
    cache = fetch(SB_URL + '/rest/v1/lectures?select=id,review,published,free_preview', {
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: LectureFlag[]) => {
        if (!rows.length) return null;
        const m: Record<string, LectureFlag> = {};
        rows.forEach((x) => (m[x.id] = x));
        return m;
      })
      .catch(() => null);
  }
  return cache;
}

export function clearLectureFlags() {
  cache = null;
}

// 수강생에게 이 강의를 열어 줄지. 관리자·검수자는 언제나 볼 수 있어요.
export function lectureOpen(flags: Record<string, LectureFlag> | null, id: string | undefined, staff: boolean) {
  if (staff || !flags || !id) return true;
  const f = flags[id];
  return f ? f.published : false;
}
