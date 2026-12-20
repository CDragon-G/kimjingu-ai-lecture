'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { studentNav, studentBottom, isActive } from '@/lib/nav';
import { useAccount } from '@/components/AccountProvider';
import AccountChip from '@/components/AccountChip';
import { isNativeApp } from '@/lib/backend';

export default function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const { on, profile } = useAccount();
  const showAdmin = !on || profile?.role === 'admin' || profile?.role === 'reviewer';
  // 다른 기기에서 한 학습을 받아오면 화면을 새로 그려요. 강의를 듣는 중(재생 화면)에는 건드리지 않아요.
  const [ver, setVer] = useState(0);
  // 앱 안인지(안드로이드·iOS). 처음 그릴 때는 웹으로 보고, 켜진 뒤에 바꿔요.
  const [inApp, setInApp] = useState(false);
  useEffect(() => { setInApp(isNativeApp()); }, []);
  const shown = (it: { webOnly?: boolean; appOnly?: boolean }) => (inApp ? !it.webOnly : !it.appOnly);
  useEffect(() => {
    const onSynced = () => {
      if (!/\/lectures\/play/.test(window.location.pathname)) setVer((v) => v + 1);
    };
    window.addEventListener('kjg-synced', onSynced);
    return () => window.removeEventListener('kjg-synced', onSynced);
  }, []);
  return (
    <div className="s-shell">
      <aside className="s-side">
        <Link href="/study" className="brand">
          <span className="brand-mark">우연</span>
          <span>
            <div className="brand-name">계획된 우연 AI 강의</div>
            <div className="brand-sub">청소년상담사 3급 · 요점 정리</div>
          </span>
        </Link>
        {studentNav.filter((g) => g.items.some(shown)).map((g) => (
          <div key={g.group} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="nav-group">{g.group}</div>
            {g.items.filter(shown).map((it) => (
              <Link key={it.href} href={it.href} className={'nav-link' + (isActive(pathname, it.href) ? ' active' : '')}>
                <span className="nav-icon">{it.icon}</span>
                {it.label}
              </Link>
            ))}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <AccountChip />
        {showAdmin && (
          <Link href="/admin" className="nav-link" style={{ border: '1px dashed var(--line)' }}>
            <span className="nav-icon">⇄</span>관리자 화면으로
          </Link>
        )}
      </aside>
      <div>
        <header className="s-topbar">
          <Link href="/study" className="row topbar-brand">
            <span className="brand-mark" style={{ width: 30, height: 30, fontSize: 11 }}>우연</span>
            <span className="bold topbar-name">계획된 우연 AI 강의</span>
          </Link>
          <div className="row topbar-actions" style={{ gap: 6 }}>
            <Link href="/review" className="btn sm ghost">복습</Link>
            <AccountChip compact />
            {showAdmin && <Link href="/admin" className="btn sm soft">관리자</Link>}
          </div>
        </header>
        <main className="s-main fade-in" key={pathname + ':' + ver}>{children}</main>
      </div>
      <nav className="s-bottom" aria-label="하단 메뉴">
        {studentBottom.filter(shown).map((it) => (
          <Link key={it.href} href={it.href} className={isActive(pathname, it.href) ? 'active' : ''}>
            <span className="nav-icon">{it.icon}</span>
            {it.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
