'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isNativeApp } from '@/lib/backend';

// 안드로이드·iOS 앱(Capacitor) 안에서만 하는 일:
// - <html class="is-app"> 를 붙여 앱 전용 화면 규칙을 켜요.
// - 상태 표시줄 글자를 어두운색으로 맞춰요.
// - 안드로이드 뒤로 가기 버튼: '오늘의 학습'에서는 앱을 내려 두고(닫지 않음), 다른 화면에서는 이전 화면으로 가요.
//   이전 화면이 없으면 '오늘의 학습'으로 가요.
// - 시작 화면(스플래시)은 첫 소개 화면(/)이 아닌 화면이 열린 뒤에 걷어요. 소개 화면은 NativeHubRedirect가 넘겨요.
// - 같은 앱 안의 페이지를 '새 창'으로 여는 링크는 앱 안에서 그대로 열어요(앱에는 새 창이 없어요).
export default function NativeBridge() {
  const pathname = usePathname();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;
  useEffect(() => {
    // 첫 소개 화면(/)은 앱에서 곧바로 다른 화면으로 넘어가요(NativeHubRedirect). 넘어간 뒤에 시작 화면을 걷어요.
    if (!isNativeApp() || pathname === '/' || pathname === '') return;
    console.info('[앱] 화면', pathname);
    (async () => {
      try {
        const { SplashScreen } = await import('@capacitor/splash-screen');
        await SplashScreen.hide();
      } catch {}
    })();
  }, [pathname]);
  useEffect(() => {
    if (!isNativeApp()) return;
    console.info('[앱] 시작', window.location.pathname);
    document.documentElement.classList.add('is-app');
    let removeBack: (() => void) | undefined;
    (async () => {
      try {
        const { StatusBar, Style } = await import('@capacitor/status-bar');
        await StatusBar.setStyle({ style: Style.Light });
      } catch {}
      try {
        const { App } = await import('@capacitor/app');
        const h = await App.addListener('backButton', () => {
          const fsExit = (window as unknown as { __lectureFsExit?: () => void }).__lectureFsExit;
          if (fsExit) { fsExit(); return; }
          if (!window.dispatchEvent(new Event('kjg-study-leave', { cancelable: true }))) return;
          const p = window.location.pathname;
          if (p === '/' || p === '/study/' || p === '/study') {
            App.minimizeApp().catch(() => App.exitApp());
            return;
          }
          const before = window.location.href;
          window.history.back();
          setTimeout(() => {
            if (window.location.href === before) routerRef.current.replace('/study/');
          }, 500);
        });
        removeBack = () => { h.remove(); };
      } catch {}
    })();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[target="_blank"]') as HTMLAnchorElement | null;
      if (!a || !a.href) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin) return;
      e.preventDefault();
      window.location.href = u.href;
    };
    document.addEventListener('click', onClick, true);
    return () => { document.removeEventListener('click', onClick, true); removeBack?.(); };
  }, []);
  return null;
}
