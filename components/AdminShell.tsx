'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { adminNav, isActive } from '@/lib/nav';
import { useAccount } from '@/components/AccountProvider';
import { roleLabel } from '@/lib/admin';

// 관리자 웹 틀. 저장소가 연결되면 관리자·검수자로 로그인해야 들어올 수 있어요.
// 연결 전(지금)에는 예시 숫자로 화면만 보여 줘요.
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const { on, ready, session, profile, reloadProfile, logout } = useAccount();
  const role = profile?.role || 'student';
  const staff = on && !!profile && (role === 'admin' || role === 'reviewer');
  const isAdmin = !on || role === 'admin';
  const groups = adminNav.map((g) => ({ ...g, items: g.items.filter((it) => isAdmin || !it.adminOnly) }));
  const items = groups.flatMap((g) => g.items);

  let gate: React.ReactNode = null;
  if (on) {
    if (!ready) gate = <div className="card muted small">계정을 확인하고 있어요…</div>;
    else if (!session)
      gate = (
        <div className="card stack" style={{ maxWidth: 460 }}>
          <h1 className="section-title">관리자 로그인이 필요해요</h1>
          <span className="small muted">관리자나 검수자로 지정된 이메일로 로그인해 주세요.</span>
          <Link className="btn primary" href={'/login/?next=' + encodeURIComponent(pathname)}>이메일로 로그인</Link>
        </div>
      );
    else if (!profile)
      gate = (
        <div className="card stack" style={{ maxWidth: 460 }}>
          <span className="small muted">권한을 확인하고 있어요. 오래 걸리면 다시 확인해 주세요.</span>
          <button className="btn" onClick={reloadProfile}>다시 확인</button>
        </div>
      );
    else if (!staff)
      gate = (
        <div className="card stack" style={{ maxWidth: 460 }}>
          <h1 className="section-title">관리자 권한이 없는 계정이에요</h1>
          <span className="small muted">{session.user.email} 계정은 수강생이에요. 관리자가 역할을 바꿔 주면 들어올 수 있어요.</span>
          <div className="row wrap">
            <Link className="btn" href="/study">수험생 화면으로</Link>
            <button className="btn ghost" onClick={() => logout()}>다른 계정으로 로그인</button>
          </div>
        </div>
      );
    else if (pathname.startsWith('/admin/members') && !isAdmin)
      gate = <div className="card small muted">수강생·이용권 관리는 관리자만 볼 수 있어요.</div>;
  }

  const who = !on ? (
    <>로그인 전 · <span className="ex">예시 화면</span></>
  ) : staff ? (
    <>{session?.user.email} ({roleLabel[role]})</>
  ) : (
    <>로그인 필요</>
  );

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
        {groups.map((g) => (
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
        <div className="xs" style={{ color: '#86a39e', padding: '0 12px 10px', wordBreak: 'break-all' }}>{who}</div>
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
        <main className="a-main fade-in" key={pathname}>
          {!on && (
            <div className="notice amber small" style={{ marginBottom: 16 }}>
              계정 저장소를 연결하기 전이라 회원·신고·매출 숫자는 예시예요. 연결되면 관리자 로그인 뒤 실제 데이터가 보여요. 강의 목록은 지금도 실제 파일 기준이에요.
            </div>
          )}
          {gate || children}
        </main>
      </div>
    </div>
  );
}
