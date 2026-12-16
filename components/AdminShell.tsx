'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { adminNav, isActive } from '@/lib/nav';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const items = adminNav.flatMap((g) => g.items);
  return (
    <div className="a-shell">
      <aside className="a-side">
        <Link href="/admin" className="brand">
          <span className="brand-mark" style={{ background: '#7fd1c5', color: '#14302d' }}>관</span>
          <span>
            <div className="brand-name" style={{ color: '#fff' }}>관리자 웹</div>
            <div className="brand-sub">선생님 검수 · 창용 운영</div>
          </span>
        </Link>
        {adminNav.map((g) => (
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
        <div className="xs" style={{ color: '#86a39e', padding: '0 12px 10px' }}>로그인: 김진구 (검수자) <span className="ex">예시</span></div>
        <Link href="/study" className="nav-link" style={{ border: '1px dashed rgba(255,255,255,0.2)' }}>
          <span className="nav-icon">⇄</span>수험생 화면으로
        </Link>
      </aside>
      <div>
        <nav className="a-topbar">
          {items.map((it) => (
            <Link key={it.href} href={it.href} className={isActive(pathname, it.href) ? 'active' : ''}>{it.label}</Link>
          ))}
          <Link href="/study">수험생 화면</Link>
        </nav>
        <main className="a-main fade-in" key={pathname}>{children}</main>
      </div>
    </div>
  );
}
