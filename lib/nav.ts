// webOnly: 웹에서만 보이는 메뉴(앱 스토어 규칙상 앱 안에는 가격·결제 안내를 두지 않아요). appOnly: 앱에서만 보이는 메뉴.
export type NavItem = { href: string; label: string; icon: string; short?: string; adminOnly?: boolean; webOnly?: boolean; appOnly?: boolean };

export const studentNav: { group: string; items: NavItem[] }[] = [
  {
    group: '청소년상담사 3급',
    items: [
      { href: '/study', label: '오늘의 학습', icon: '⌂', short: '홈' },
      { href: '/lectures', label: 'AI 강의', icon: '▶', short: '강의' },
      { href: '/cards', label: '암기카드', icon: '❏', short: '암기카드' },
      { href: '/review', label: '강의 복습', icon: '◎', short: '강의 복습' },
      { href: '/ask', label: 'AI에게 묻기', icon: '?', short: 'AI 질문', webOnly: true },
      { href: '/counsel', label: '2차 면접 연습', icon: '◌', webOnly: true },
    ],
  },
  {
    group: '전문상담교사 임용',
    items: [
      { href: '/cards/imyong', label: '임용 암기카드', icon: '❐' },
      { href: '/cards/imyong/focus', label: '임용 집중 복습', icon: '◎' },
      { href: '/essay', label: '서술형 답안 첨삭', icon: '✎', webOnly: true },
    ],
  },
  {
    group: '내 계정',
    items: [
      { href: '/account', label: '내 계정 · 학습 기록', icon: '◍' },
      { href: '/plans', label: '이용권', icon: '₩', webOnly: true },
    ],
  },
];

export const studentBottom: NavItem[] = [
  { href: '/study', label: '홈', icon: '⌂' },
  { href: '/lectures', label: '강의', icon: '▶' },
  { href: '/cards', label: '암기카드', icon: '❏' },
  { href: '/ask', label: 'AI에게 묻기', icon: '?', webOnly: true },
  { href: '/review', label: '강의 복습', icon: '◎', appOnly: true },
  { href: '/plans', label: '이용권', icon: '₩', webOnly: true },
  { href: '/account', label: '내 계정', icon: '◍', appOnly: true },
];

// 같은 화면에서도 사이드바와 하단 메뉴의 단계가 달라요. 각 메뉴에서 가장 가까운 항목 하나만 표시합니다.
export function currentStudentHref(pathname: string, items: NavItem[]) {
  const path = pathname.replace(/\/$/, '') || '/';
  let current = '';
  for (const { href } of items) {
    if (href.length > current.length && (path === href || path.startsWith(href + '/'))) current = href;
  }
  return current;
}

export const adminNav: { group: string; items: NavItem[] }[] = [
  {
    group: '운영',
    items: [
      { href: '/admin', label: '대시보드', icon: '▦' },
      { href: '/admin/lectures', label: '강의 검수 · 공개', icon: '▶' },
      { href: '/admin/reports', label: '오류 신고 처리', icon: '!' },
      { href: '/admin/members', label: '수강생 · 이용권', icon: '₩', adminOnly: true },
    ],
  },
  {
    group: '참고',
    items: [{ href: '/admin/pipeline', label: '강의 제작 흐름 (예시)', icon: '⚙' }],
  },
];

export function isActive(pathname: string, href: string) {
  const p = pathname.replace(/\/$/, '') || '/';
  if (href === '/admin' || href === '/cards') return p === href;
  return p === href || p.startsWith(href + '/');
}
