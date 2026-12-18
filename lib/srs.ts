// 사이트 전체 간격 복습 기록.
// 강의 파일(public/lec/<id>.html)도 같은 저장소('kjg-ai:srs:v1')를 읽고 써요.
// 일정 계산(sched)은 lectures/engine/engine.js 의 sched 와 같아야 해요. 한쪽을 고치면 다른 쪽도 고쳐 주세요.
// 브라우저에 저장하고, 로그인했으면 lib/sync.ts 가 같은 모양 그대로 계정(user_state 표)과 맞춰요.

export type SrItem = { box: number; due: number; last: number; miss?: number };
export type LecProgress = { title: string; num: string; subject: string; seen: number; total: number; idx: number; at: number };
export type Store = { v: 1; items: Record<string, SrItem>; days: string[]; lectures: Record<string, LecProgress> };
export type Question = { id: string; si: number; tag: string; q: string; o: string[]; a: number; e: string; wq: string; wa: string; fin: boolean };
export type Lecture = {
  id: string; exam: string; subject: string; unit: string; num: string; minutes: string; title: string;
  review: string; reviewLabel: string; basis: string; url: string; script: string;
  scenes: string[]; questions: Question[]; cards: [string, string][];
};
export type DueItem =
  | { kind: 'q'; key: string; lec: Lecture; q: Question; item: SrItem }
  | { kind: 'card'; key: string; lec: Lecture; i: number; item: SrItem };
export type Result = 'wrong' | 'unsure' | 'sure';

export const GKEY = 'kjg-ai:srs:v1';
const DAY = 864e5;
const IV = [1, 1, 3, 7, 14, 30];

// ?day=3 을 붙이면 사흘 뒤 화면을 미리 볼 수 있어요(시연용).
export function dayOffset(): number {
  if (typeof window === 'undefined') return 0;
  const m = /[?&]day=(\d{1,3})/.exec(window.location.search);
  return m ? Number(m[1]) * DAY : 0;
}
export const now = () => Date.now() + dayOffset();
export const dnum = (t: number) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY);
const dueAt = (n: number) => {
  const d = new Date(now());
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.getTime();
};
const dayKey = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function loadStore(): Store {
  const empty: Store = { v: 1, items: {}, days: [], lectures: {} };
  if (typeof window === 'undefined') return empty;
  try {
    const g = JSON.parse(window.localStorage.getItem(GKEY) || 'null') as Partial<Store> | null;
    if (g && g.items) return { v: 1, items: g.items, days: g.days || [], lectures: g.lectures || {} };
  } catch {
    /* 저장소를 못 쓰는 브라우저 */
  }
  return empty;
}

export function saveStore(s: Store) {
  try {
    const t = dayKey(new Date());
    if (!s.days.includes(t)) s.days = [...s.days, t].sort().slice(-60);
    window.localStorage.setItem(GKEY, JSON.stringify(s));
    window.dispatchEvent(new Event('kjg-local-change')); // 로그인했으면 계정에도 저장(lib/sync.ts)
  } catch {
    /* 저장소를 못 쓰는 브라우저 */
  }
}

// 틀림 → 상자 0, 내일 다시 / 맞았지만 확신 없음 → 내일 다시 /
// 확신하고 맞힘 → 처음엔 상자 1, 그 뒤 날을 달리해 맞힐 때마다 한 칸씩. 간격 1·3·7·14·30일. 상자 2 이상이면 숙달.
export function sched(s: Store, key: string, res: Result) {
  const t = now();
  const prev = s.items[key];
  const it: SrItem = prev ? { ...prev } : { box: -1, due: 0, last: 0 };
  const first = it.box < 0;
  const newDay = !first && dnum(t) > dnum(it.last || 0);
  if (res === 'wrong') {
    it.box = 0;
    it.due = dueAt(1);
    it.miss = (it.miss || 0) + 1;
  } else if (res === 'unsure') {
    it.box = Math.max(0, it.box);
    it.due = dueAt(1);
  } else {
    if (it.box < 1) it.box = 1;
    else if (newDay) it.box = Math.min(5, it.box + 1);
    it.due = dueAt(IV[it.box]);
  }
  it.last = t;
  s.items[key] = it;
}

export async function loadCatalog(): Promise<Lecture[]> {
  const r = await fetch('/lec/index.json', { cache: 'no-store' });
  if (!r.ok) throw new Error('강의 목록을 불러오지 못했어요');
  const j = (await r.json()) as { lectures: Lecture[] };
  return j.lectures;
}

export const qKey = (lec: string, id: string) => lec + ':' + id;
export const cKey = (lec: string, i: number) => lec + ':k' + i;

function allTracked(s: Store, cat: Lecture[]): DueItem[] {
  const out: DueItem[] = [];
  for (const lec of cat) {
    for (const q of lec.questions) {
      const key = qKey(lec.id, q.id), item = s.items[key];
      if (item) out.push({ kind: 'q', key, lec, q, item });
    }
    lec.cards.forEach((_, i) => {
      const key = cKey(lec.id, i), item = s.items[key];
      if (item) out.push({ kind: 'card', key, lec, i, item });
    });
  }
  return out;
}

// 오늘 할 것: 기한이 된 것만. 여러 강의와 장면이 섞이도록 순서를 섞어요(섞어 복습).
export function dueItems(s: Store, cat: Lecture[]): DueItem[] {
  const t = now();
  const due = allTracked(s, cat).filter((d) => d.item.due <= t);
  for (let i = due.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [due[i], due[j]] = [due[j], due[i]];
  }
  const scene = (d: DueItem) => d.lec.id + ':' + (d.kind === 'q' ? d.q.si : 'c');
  for (let i = 1; i < due.length; i++) {
    if (scene(due[i]) === scene(due[i - 1])) {
      const k = due.findIndex((d, j) => j > i && scene(d) !== scene(due[i - 1]));
      if (k > 0) [due[i], due[k]] = [due[k], due[i]];
    }
  }
  return due;
}

export function nextDue(s: Store, cat: Lecture[]): { when: number; count: number } | null {
  const t = now();
  const later = allTracked(s, cat).filter((d) => d.item.due > t);
  if (!later.length) return null;
  const first = Math.min(...later.map((d) => d.item.due));
  return { when: first, count: later.filter((d) => dnum(d.item.due) === dnum(first)).length };
}

export function lectureStats(s: Store, lec: Lecture) {
  const p = s.lectures[lec.id];
  const qs = lec.questions.map((q) => s.items[qKey(lec.id, q.id)]);
  return {
    seen: p ? p.seen : 0,
    total: p ? p.total : lec.scenes.length,
    started: !!p,
    answered: qs.filter(Boolean).length,
    mastered: qs.filter((x) => x && x.box >= 2).length,
    qTotal: lec.questions.length,
  };
}

export function whenText(t: number) {
  const d = dnum(t) - dnum(now());
  return d <= 0 ? '오늘' : d === 1 ? '내일' : d + '일 뒤';
}

export function streak(s: Store) {
  let n = 0;
  const d = new Date();
  for (;;) {
    if (s.days.includes(dayKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  return n;
}
