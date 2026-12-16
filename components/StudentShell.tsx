'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { studentNav, studentBottom, isActive } from '@/lib/nav';

export default function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  return (
    <div className="s-shell">
      <aside className="s-side">
        <Link href="/study" className="brand">
          <span className="brand-mark">김</span>
          <span>
            <div className="brand-name">김진구 AI 강의</div>
            <div className="brand-sub">청소년상담사 3급 · 요점 정리</div>
          </span>
        </Link>
        {studentNav.map((g) => (
          <div key={g.group} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="nav-group">{g.group}</div>
            {g.items.map((it) => (
              <Link key={it.href} href={it.href} className={'nav-link' + (isActive(pathname, it.href) ? ' active' : '')}>
                <span className="nav-icon">{it.icon}</span>
                {it.label}
              </Link>
            ))}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <Link href="/admin" className="nav-link" style={{ border: '1px dashed var(--line)' }}>
          <span className="nav-icon">⇄</span>관리자 화면으로
        </Link>
      </aside>
      <div>
        <header className="s-topbar">
          <Link href="/study" className="row">
            <span className="brand-mark" style={{ width: 30, height: 30, fontSize: 14 }}>김</span>
            <span className="bold">김진구 AI 강의</span>
          </Link>
          <div className="row" style={{ gap: 6 }}>
            <Link href="/review" className="btn sm ghost">약점</Link>
            <Link href="/lectures/play" className="btn sm ghost">시범 강의</Link>
            <Link href="/admin" className="btn sm soft">관리자</Link>
          </div>
        </header>
        <main className="s-main fade-in" key={pathname}>{children}</main>
      </div>
      <nav className="s-bottom" aria-label="하단 메뉴">
        {studentBottom.map((it) => (
          <Link key={it.href} href={it.href} className={isActive(pathname, it.href) ? 'active' : ''}>
            <span className="nav-icon">{it.icon}</span>
            {it.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
