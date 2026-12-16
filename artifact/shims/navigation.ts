import { useEffect, useState } from 'react';
export function hashToPath(h: string) {
  const s = h.replace(/^#/, '');
  if (!s || s === 'tour') return '/';
  if (s === 'lectures-play') return '/lectures/play';
  if (s.startsWith('admin-')) return '/admin/' + s.slice(6);
  return '/' + s;
}
export function usePathname() {
  const [p, setP] = useState(() => hashToPath(typeof location !== 'undefined' ? location.hash : ''));
  useEffect(() => {
    const on = () => { setP(hashToPath(location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return p;
}
