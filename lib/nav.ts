export type NavItem = { href: string; label: string; icon: string; short?: string };

export const studentNav: { group: string; items: NavItem[] }[] = [
  {
    group: '공부',
    items: [
      { href: '/study', label: '오늘의 학습', icon: '⌂', short: '홈' },
      { href: '/lectures', label: 'AI 복습 강의', icon: '▶', short: '강의' },
      { href: '/cards', label: '암기카드 · 변별', icon: '❏', short: '카드' },
      { href: '/review', label: '약점 맞춤 복습', icon: '◎' },
    ],
  },
  {
    group: 'AI 도우미',
    items: [
      { href: '/ask', label: '교재 기반 AI 질문', icon: '?', short: 'AI 질문' },
      { href: '/essay', label: '서술형 답안 첨삭', icon: '✎', short: '연습' },
      { href: '/counsel', label: '가상 내담자 상담 연습', icon: '◌' },
    ],
  },
  {
    group: '내 계정',
    items: [{ href: '/plans', label: '이용권', icon: '₩' }],
  },
];

export const studentBottom: NavItem[] = [
  { href: '/study', label: '홈', icon: '⌂' },
  { href: '/lectures', label: '강의', icon: '▶' },
  { href: '/cards', label: '카드', icon: '❏' },
  { href: '/ask', label: 'AI 질문', icon: '?' },
  { href: '/essay', label: '연습', icon: '✎' },
];

export const adminNav: { group: string; items: NavItem[] }[] = [
  {
    group: '운영',
    items: [
      { href: '/admin', label: '대시보드', icon: '▦' },
      { href: '/admin/pipeline', label: '강의 자동 제작', icon: '⚙' },
      { href: '/admin/reports', label: '오류 신고 검수', icon: '!' },
      { href: '/admin/members', label: '수강생 · 매출', icon: '₩' },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  const p = pathname.replace(/\/$/, '') || '/';
  if (href === '/admin') return p === '/admin';
  return p === href || p.startsWith(href + '/');
}
