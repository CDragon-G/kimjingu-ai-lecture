'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { backendOn, freshSession, loadSession, myProfile, signOut, takeSessionFromUrl, type Profile, type Session } from '@/lib/backend';
import { clearLocalLearning, isSyncKey, syncNow, type SyncState } from '@/lib/sync';

type Ctx = {
  on: boolean; // 계정 저장소가 연결돼 있는지
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  sync: SyncState | null;
  syncing: boolean;
  syncAgain: () => void;
  logout: () => Promise<void>;
  reloadProfile: () => void;
};

const AccountCtx = createContext<Ctx>({
  on: false, ready: false, session: null, profile: null, sync: null, syncing: false,
  syncAgain: () => {}, logout: async () => {}, reloadProfile: () => {},
});

export const useAccount = () => useContext(AccountCtx);

export default function AccountProvider({ children }: { children: React.ReactNode }) {
  const on = backendOn();
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sync, setSync] = useState<SyncState | null>(null);
  const [syncing, setSyncing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSync = useCallback(() => {
    if (!on || !loadSession()) return;
    setSyncing(true);
    syncNow()
      .then(setSync)
      .finally(() => setSyncing(false));
  }, [on]);

  const soon = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(runSync, 3000);
  }, [runSync]);

  const reloadProfile = useCallback(() => {
    if (!on || !loadSession()) return setProfile(null);
    myProfile().then(setProfile).catch(() => setProfile(null));
  }, [on]);

  useEffect(() => {
    if (!on) {
      setReady(true);
      return;
    }
    let alive = true;
    (async () => {
      await takeSessionFromUrl().catch(() => null);
      const s = await freshSession();
      if (!alive) return;
      setSession(s);
      setReady(true);
      if (s) {
        reloadProfile();
        runSync();
      }
    })();
    const onAuth = () => {
      const s = loadSession();
      setSession(s);
      if (s) {
        reloadProfile();
        runSync();
      } else setProfile(null);
    };
    // 강의 화면(iframe)이 브라우저 저장소에 쓰면 이 창에 storage 이벤트가 와요.
    const onStorage = (e: StorageEvent) => {
      if (e.key && isSyncKey(e.key)) soon();
    };
    const onLocal = () => soon();
    const onHide = () => {
      if (document.visibilityState === 'hidden') runSync();
    };
    const iv = setInterval(runSync, 60000);
    window.addEventListener('kjg-auth', onAuth);
    window.addEventListener('storage', onStorage);
    window.addEventListener('kjg-local-change', onLocal);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      alive = false;
      clearInterval(iv);
      window.removeEventListener('kjg-auth', onAuth);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('kjg-local-change', onLocal);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [on, runSync, soon, reloadProfile]);

  const logout = useCallback(async () => {
    await syncNow().catch(() => null);
    await signOut();
    clearLocalLearning();
    setSync(null);
  }, []);

  return (
    <AccountCtx.Provider value={{ on, ready, session, profile, sync, syncing, syncAgain: runSync, logout, reloadProfile }}>
      {children}
    </AccountCtx.Provider>
  );
}
