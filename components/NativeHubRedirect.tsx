'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isNativeApp } from '@/lib/backend';

// 앱(안드로이드·iOS) 안에서만 동작해요.
// 앱은 '/study/'처럼 끝에 파일 이름이 없는 주소를 새로 불러오면 늘 첫 소개 화면(/)을 보내 줘요.
// 그래서 소개 화면이 뜨면:
// - 주소가 '/'가 아니면(예: 로그인 뒤 '/study/'로 새로 불러옴) 가려던 주소를 기억해 두고 '/'로 다시 불러온 뒤,
// - '/'에서 앱 안 이동으로 가려던 화면(없으면 '오늘의 학습')을 열어요.
// 웹 브라우저에서는 아무 일도 하지 않아요.
const KEY = 'app-go-after-hub';

export default function NativeHubRedirect() {
  const router = useRouter();
  useEffect(() => {
    if (!isNativeApp()) return;
    const { pathname, search, hash } = window.location;
    if (pathname !== '/' && pathname !== '/index.html') {
      try { sessionStorage.setItem(KEY, pathname + search + hash); } catch {}
      window.location.replace('/');
      return;
    }
    let target = '/study/';
    try {
      const saved = sessionStorage.getItem(KEY);
      sessionStorage.removeItem(KEY);
      if (saved && saved.startsWith('/') && !saved.startsWith('//')) target = saved;
    } catch {}
    console.info('[앱] 첫 화면에서 이동', target);
    router.replace(target);
  }, [router]);
  return null;
}
