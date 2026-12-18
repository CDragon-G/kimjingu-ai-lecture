'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isNativeApp } from '@/lib/backend';

// 안드로이드·iOS 앱(Capacitor) 안에서만 하는 일:
// - <html class="is-app"> 를 붙여 앱 전용 화면 규칙을 켜요.
// - 상태 표시줄 글자를 어두운색으로 맞춰요.
// - 안드로이드 뒤로 가기 버튼: 이전 화면이 있으면 뒤로, 첫 화면이면 앱을 닫아요.
// - 앱에는 소개용 첫 페이지(/)가 필요 없어서 바로 '오늘의 학습'으로 보내요.
// - 같은 앱 안의 페이지를 '새 창'으로 여는 링크는 앱 안에서 그대로 열어요(앱에는 새 창이 없어요).
export default function NativeBridge() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (isNativeApp() && (pathname === '/' || pathname === '')) router.replace('/study/');
  }, [pathname, router]);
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
        const h = await App.addListener('backButton', ({ canGoBack }) => {
          if (canGoBack && window.history.length > 1) window.history.back();
          else App.exitApp();
        });
        removeBack = () => { h.remove(); };
      } catch {}
      try {
        const { SplashScreen } = await import('@capacitor/splash-screen');
        await SplashScreen.hide();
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
