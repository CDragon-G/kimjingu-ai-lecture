// 로그인과 계정 저장소(Supabase) 연결.
// 외부 라이브러리 없이 Supabase의 공개 REST 주소(Auth, PostgREST)를 fetch로 불러요.
// NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_ANON_KEY 가 없으면 '로컬 모드'로 돌아가요:
// 로그인 없이 지금처럼 이 브라우저에만 저장해요.

export const SB_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
export const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://kimjingu-ai-lecture.vercel.app').replace(/\/$/, '');

// 안드로이드·iOS 앱(Capacitor) 안에서 돌고 있는지
export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return !!cap?.isNativePlatform?.();
}
export const backendOn = () => !!(SB_URL && SB_KEY);

export type Session = {
  access_token: string;
  refresh_token: string;
  expires_at: number; // 초 단위
  user: { id: string; email?: string };
};

export type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: 'student' | 'reviewer' | 'admin';
  plan: string;
  plan_until: string | null;
  marketing_consent: boolean;
  terms_agreed_at: string | null;
  terms_version: string | null;
  created_at: string;
};

const SKEY = 'kjg-ai:auth:v1';

export function loadSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const s = JSON.parse(window.localStorage.getItem(SKEY) || 'null') as Session | null;
    return s && s.access_token && s.user ? s : null;
  } catch {
    return null;
  }
}

function saveSession(s: Session | null) {
  try {
    if (s) window.localStorage.setItem(SKEY, JSON.stringify(s));
    else window.localStorage.removeItem(SKEY);
  } catch {
    /* 저장소를 못 쓰는 브라우저 */
  }
  window.dispatchEvent(new Event('kjg-auth'));
}

type TokenReply = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user: { id: string; email?: string };
};

function toSession(r: TokenReply): Session {
  const exp = r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600);
  return { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: exp, user: { id: r.user.id, email: r.user.email } };
}

async function authFetch(path: string, body: unknown): Promise<unknown> {
  const r = await fetch(SB_URL + '/auth/v1' + path, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok) {
    const msg = String(j.msg || j.error_description || j.message || j.error || '');
    throw new Error(authMessage(r.status, msg));
  }
  return j;
}

function authMessage(status: number, msg: string): string {
  const m = msg.toLowerCase();
  if (status === 429 || m.includes('rate limit') || m.includes('seconds')) return '잠시 뒤에 다시 시도해 주세요. 메일을 너무 자주 요청했어요.';
  if (m.includes('expired') || m.includes('invalid')) return '코드가 맞지 않거나 시간이 지났어요. 새 코드를 받아 다시 넣어 주세요.';
  if (m.includes('email')) return '이메일 주소를 다시 확인해 주세요.';
  return '로그인 서버와 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
}

// 1단계: 이메일로 로그인 코드(와 링크)를 보내요. 처음이면 계정이 만들어져요.
export async function sendCode(email: string) {
  // 앱(Capacitor) 안에서는 주소가 https://localhost 라서, 메일 링크는 웹사이트 로그인 화면으로 보내요. 앱에서는 6자리 코드를 넣으면 돼요.
  const redirect = typeof window === 'undefined' ? '' : isNativeApp() ? SITE_URL + '/login/' : window.location.origin + '/login/';
  await fetch(SB_URL + '/auth/v1/otp?redirect_to=' + encodeURIComponent(redirect), {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, create_user: true }),
  }).then(async (r) => {
    if (!r.ok) {
      const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
      throw new Error(authMessage(r.status, String(j.msg || j.error_description || j.message || '')));
    }
  });
}

// 2단계: 메일로 받은 6자리 코드를 확인해요.
export async function verifyCode(email: string, token: string): Promise<Session> {
  const j = (await authFetch('/verify', { type: 'email', email, token: token.trim() })) as TokenReply;
  const s = toSession(j);
  saveSession(s);
  return s;
}

// 메일의 링크를 눌러 돌아온 경우: 주소 뒤 #access_token=... 을 세션으로 바꿔요.
export async function takeSessionFromUrl(): Promise<Session | null> {
  if (typeof window === 'undefined' || !window.location.hash.includes('access_token=')) return null;
  const p = new URLSearchParams(window.location.hash.slice(1));
  const at = p.get('access_token');
  const rt = p.get('refresh_token');
  history.replaceState(null, '', window.location.pathname + window.location.search);
  if (!at || !rt) return null;
  const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + at } });
  if (!r.ok) return null;
  const user = (await r.json()) as { id: string; email?: string };
  const s = toSession({ access_token: at, refresh_token: rt, expires_in: Number(p.get('expires_in') || 3600), expires_at: Number(p.get('expires_at') || 0) || undefined, user });
  saveSession(s);
  return s;
}

let refreshing: Promise<Session | null> | null = null;

// 만료 1분 전부터 새 토큰을 받아요.
export async function freshSession(): Promise<Session | null> {
  const s = loadSession();
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  if (!refreshing) {
    refreshing = authFetch('/token?grant_type=refresh_token', { refresh_token: s.refresh_token })
      .then((j) => {
        const n = toSession(j as TokenReply);
        saveSession(n);
        return n;
      })
      .catch(() => {
        saveSession(null);
        return null;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

export async function signOut() {
  const s = loadSession();
  if (s && backendOn()) {
    fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + s.access_token } }).catch(() => {});
  }
  saveSession(null);
}

// 데이터 주소(PostgREST) 부르기. 로그인한 사람의 권한으로 불러요(행 단위 보안 RLS 적용).
export async function db<T = unknown>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const s = await freshSession();
  if (!s) throw new Error('로그인이 필요해요');
  const headers: Record<string, string> = { apikey: SB_KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' };
  if (init.prefer) headers.Prefer = init.prefer;
  const r = await fetch(SB_URL + '/rest/v1/' + path, {
    method: init.method || 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    throw new Error('저장소 요청 실패 (' + r.status + ') ' + t.slice(0, 200));
  }
  if (r.status === 204) return undefined as T;
  const txt = await r.text();
  return (txt ? JSON.parse(txt) : undefined) as T;
}

export async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  return db<T>('rpc/' + fn, { method: 'POST', body: args });
}

export async function myProfile(): Promise<Profile | null> {
  const s = loadSession();
  if (!s) return null;
  const rows = await db<Profile[]>('profiles?id=eq.' + s.user.id + '&select=*');
  return rows[0] || null;
}
