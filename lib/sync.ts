// 학습 기록을 로그인한 계정과 맞추는 곳.
// 강의 화면(public/lec/*.html)과 사이트는 지금처럼 브라우저 저장소에 쓰고,
// 여기서 그 기록을 계정 저장소(user_state 표)와 주고받아요. 그래서 강의 엔진은 고칠 필요가 없어요.
// 맞출 기록: 'kjg-ai:srs:v1'(사이트 전체 복습) 과 'kjg-ai-lecture:<강의>:v1'(강의별 진도·답·노트).
// 같은 기록을 두 기기에서 따로 바꿨으면 합쳐요(문제·카드는 마지막에 푼 쪽, 노트는 나중에 쓴 쪽, 날짜·본 장면은 합집합).

import { backendOn, db, loadSession } from './backend';

const META = 'kjg-ai:sync:v1';
type Meta = { uid: string; at: Record<string, { h: number; t: string }> };
type Row = { key: string; data: unknown; updated_at: string };

export const isSyncKey = (k: string) => k === 'kjg-ai:srs:v1' || /^kjg-ai-lecture:[a-z0-9-]+:v1$/.test(k);

function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return h;
}

function loadMeta(uid: string): Meta {
  try {
    const m = JSON.parse(localStorage.getItem(META) || 'null') as Meta | null;
    if (m && m.uid === uid && m.at) return m;
  } catch {
    /* 처음 */
  }
  return { uid, at: {} };
}

function localKeys(): string[] {
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && isSyncKey(k)) out.push(k);
  }
  return out;
}

type Obj = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const later = (a: Obj | undefined, b: Obj | undefined) => ((a?.last || 0) >= (b?.last || 0) ? a : b);
const unionDays = (a: unknown, b: unknown) =>
  [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])].sort().slice(-60);

function mergeByLast(a: Obj = {}, b: Obj = {}) {
  const out: Obj = { ...b };
  for (const k in a) out[k] = b[k] ? later(a[k], b[k]) : a[k];
  return out;
}

export function mergeData(key: string, local: Obj, remote: Obj): Obj {
  if (key === 'kjg-ai:srs:v1') {
    const lec: Obj = { ...(remote.lectures || {}) };
    for (const id in local.lectures || {}) {
      const l = local.lectures[id], r = lec[id];
      lec[id] = !r || (l.at || 0) >= (r.at || 0) ? l : r;
    }
    return { v: 1, items: mergeByLast(local.items, remote.items), days: unionDays(local.days, remote.days), lectures: lec };
  }
  // 강의별 기록(엔진의 DB)
  const out: Obj = { ...remote, ...local };
  out.sr = mergeByLast(local.sr, remote.sr);
  out.seen = [...new Set([...(local.seen || []), ...(remote.seen || [])])];
  out.days = unionDays(local.days, remote.days);
  out.ans = { ...(remote.ans || {}), ...(local.ans || {}) };
  out.cards = { ...(remote.cards || {}), ...(local.cards || {}) };
  const miss: Obj = { ...(remote.miss || {}) };
  for (const k in local.miss || {}) miss[k] = Math.max(local.miss[k] || 0, miss[k] || 0);
  out.miss = miss;
  if ((remote.noteAt || 0) > (local.noteAt || 0)) {
    out.note = remote.note;
    out.noteAt = remote.noteAt;
  }
  return out;
}

export type SyncState = { at: number; ok: boolean; msg?: string; pushed: number; pulled: number };

let running: Promise<SyncState> | null = null;

export function syncNow(): Promise<SyncState> {
  if (!running) running = doSync().finally(() => { running = null; });
  return running;
}

async function doSync(): Promise<SyncState> {
  const s = loadSession();
  if (!backendOn() || !s) return { at: Date.now(), ok: false, msg: '로그인 전', pushed: 0, pulled: 0 };
  const uid = s.user.id;
  const meta = loadMeta(uid);
  let pushed = 0, pulled = 0;
  try {
    const rows = await db<Row[]>('user_state?select=key,data,updated_at&user_id=eq.' + uid);
    const remote = new Map<string, Row>(rows.filter((r) => isSyncKey(r.key)).map((r) => [r.key, r] as [string, Row]));
    const keys = new Set([...localKeys(), ...remote.keys()]);
    const changedLocal: string[] = [];
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      const row = remote.get(key);
      const last = meta.at[key];
      const lChanged = raw !== null && (!last || last.h !== hash(raw));
      const rChanged = !!row && (!last || last.t !== row.updated_at);
      if (rChanged && !lChanged) {
        const txt = JSON.stringify(row!.data);
        localStorage.setItem(key, txt);
        meta.at[key] = { h: hash(txt), t: row!.updated_at };
        changedLocal.push(key);
        pulled++;
      } else if (lChanged) {
        let data: Obj;
        try {
          data = JSON.parse(raw!) as Obj;
        } catch {
          continue;
        }
        if (rChanged && row && row.data && typeof row.data === 'object') {
          data = mergeData(key, data, row.data as Obj);
          changedLocal.push(key);
          pulled++;
        }
        const saved = await db<Row[]>('user_state?on_conflict=user_id,key', {
          method: 'POST',
          body: { user_id: uid, key, data },
          prefer: 'resolution=merge-duplicates,return=representation',
        });
        const txt = JSON.stringify(data);
        localStorage.setItem(key, txt);
        meta.at[key] = { h: hash(txt), t: saved[0]?.updated_at || '' };
        pushed++;
      }
    }
    localStorage.setItem(META, JSON.stringify(meta));
    if (changedLocal.length) window.dispatchEvent(new CustomEvent('kjg-synced', { detail: changedLocal }));
    return { at: Date.now(), ok: true, pushed, pulled };
  } catch (e) {
    return { at: Date.now(), ok: false, msg: e instanceof Error ? e.message : String(e), pushed, pulled };
  }
}

// 로그아웃할 때: 같은 기기를 다른 사람이 쓰지 않게 이 브라우저의 학습 기록을 지워요(계정에는 남아 있어요).
export function clearLocalLearning() {
  for (const k of localKeys()) localStorage.removeItem(k);
  localStorage.removeItem(META);
}
