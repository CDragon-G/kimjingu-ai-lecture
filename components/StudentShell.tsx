'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { studentNav, studentBottom, currentStudentHref, type NavItem } from '@/lib/nav';
import { useAccount } from '@/components/AccountProvider';
import AccountChip from '@/components/AccountChip';
import { isNativeApp } from '@/lib/backend';
import styles from './StudentShell.module.css';

// 재생·답안 입력은 자체 저장 흐름이 있어 강의 동기화 때 컴포넌트를 다시 만들지 않아요.
const uninterrupted = new Set(['/lectures/play', '/study/confidence', '/cards/imyong/focus', '/review']);

export default function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = (usePathname() || '/').replace(/\/$/, '') || '/';
  const { on, profile } = useAccount();
  const showAdmin = !on || profile?.role === 'admin' || profile?.role === 'reviewer';
  const [ver, setVer] = useState(0);
  const [inApp, setInApp] = useState(false);
  useEffect(() => { setInApp(isNativeApp()); }, []);
  useEffect(() => {
    if (uninterrupted.has(pathname)) return;
    const onSynced = () => setVer((v) => v + 1);
    window.addEventListener('kjg-synced', onSynced);
    return () => window.removeEventListener('kjg-synced', onSynced);
  }, [pathname]);

  const shown = (item: NavItem) => inApp ? !item.webOnly : !item.appOnly;
  const sections = studentNav.map(({ group, items }) => ({ group, items: items.filter(shown) }));
  const bottom = studentBottom.filter(shown);
  const sideHref = currentStudentHref(pathname, sections.flatMap((s) => s.items));
  const bottomHref = currentStudentHref(pathname, bottom);
  const menuLink = (item: NavItem, activeHref: string, baseClass: string) => {
    const active = item.href === activeHref;
    return (
      <Link key={item.href} href={item.href}
        aria-current={active ? (pathname === item.href ? 'page' : 'location') : undefined}
        className={[baseClass, active && 'active', item.webOnly && 'web-only'].filter(Boolean).join(' ')}>
        <span className="nav-icon" aria-hidden="true">{item.icon}</span>
        {item.label}
      </Link>
    );
  };

  return (
    <div className={'s-shell ' + styles.shell}>
      <a className={styles.skip} href="#student-content">학습 내용으로 건너뛰기</a>
      <aside className={'s-side ' + styles.sidebar}>
        <Link href="/study" className="brand">
          <span className="brand-mark" aria-hidden="true">우연</span>
          <span>
            <span className="brand-name">계획된 우연 AI 강의</span>
            <span className="brand-sub" style={{ display: 'block' }}>청소년상담사 3급 · 전문상담교사 임용</span>
          </span>
        </Link>
        <nav aria-label="학습 메뉴">
          {sections.map(({ group, items }) => items.length > 0 && (
            <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div className="nav-group">{group}</div>
              {items.map((it) => menuLink(it, sideHref, 'nav-link'))}
            </div>
          ))}
        </nav>
        <div style={{ flex: 1 }} />
        <AccountChip />
        {showAdmin && (
          <Link href="/admin" className="nav-link" style={{ border: '1px dashed var(--line)' }}>
            <span className="nav-icon" aria-hidden="true">⇄</span>관리자 화면으로
          </Link>
        )}
      </aside>
      <div>
        <header className="s-topbar">
          <Link href="/study" className="row topbar-brand">
            <span className="brand-mark" aria-hidden="true" style={{ width: 30, height: 30, fontSize: 11 }}>우연</span>
            <span className="bold topbar-name">계획된 우연 AI 강의</span>
          </Link>
          <div className="row topbar-actions" style={{ gap: 6 }}>
            <Link href="/review" aria-current={pathname==='/review'?'page':undefined} className="btn sm ghost">강의 복습</Link>
            <AccountChip compact />
            {showAdmin && <Link href="/admin" className="btn sm soft">관리자</Link>}
          </div>
        </header>
        <main className="s-main fade-in" id="student-content" tabIndex={-1} key={pathname + ':' + ver}>{children}</main>
      </div>
      <nav className={'s-bottom ' + styles.bottom} aria-label="하단 메뉴">
        {bottom.map((it) => menuLink(it, bottomHref, ''))}
      </nav>
    </div>
  );
}
