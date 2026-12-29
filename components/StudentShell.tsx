'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { studentNav, studentBottom, currentStudentHref, type NavItem } from '@/lib/nav';
import { useAccount } from '@/components/AccountProvider';
import { StudyIcon, type StudySymbol } from '@/components/StudyArt';
import AccountChip from '@/components/AccountChip';
import { ExamContext, FirstExam, usePreference } from './ExamChoice';
import { isNativeApp } from '@/lib/backend';
import styles from './StudentShell.module.css';

// 재생·답안 입력은 자체 저장 흐름이 있어 강의 동기화 때 컴포넌트를 다시 만들지 않아요.
const menuArt: Record<string, StudySymbol> = {
  '/study':'home', '/lectures':'video', '/cards':'cards', '/review':'review', '/account':'user',
  '/cards/imyong':'cards', '/cards/imyong/focus':'quiz', '/ask':'chat', '/plans':'star',
  '/essay':'book', '/counsel':'chat',
};
const uninterrupted = new Set(['/lectures/play', '/study/confidence', '/cards/imyong/focus', '/review']);

export default function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = (usePathname() || '/').replace(/\/$/, '') || '/';
  const practice = pathname==='/study/confidence' || pathname==='/cards/imyong/focus';
  const preference=usePreference();
  const picking=pathname==='/study'&&!preference.goal;
  const examCards=preference.goal==='imyong'||(!preference.goal&&pathname.startsWith('/cards/imyong'));
  const justPicked=useRef(false);
  useEffect(() => {
    if ((pathname === '/study' || practice) && window.matchMedia('(max-width: 860px)').matches) {
      window.scrollTo({top:0,behavior:'instant'});
    }
    if(justPicked.current && !picking){
      justPicked.current=false;
      document.getElementById('student-content')?.focus({preventScroll:true});
    }
  }, [pathname, practice, picking]);
  const { on, profile, ready, session, syncing, sync } = useAccount();
  const syncMessage = !on || !ready || !session ? '' : syncing ? '강의 기록을 계정과 맞추고 있어요.' :
    sync?.ok === true ? '강의 기록을 계정에 저장했어요.' :
    sync?.ok === false ? '강의 기록을 저장하지 못했어요. 내 계정에서 다시 시도해 주세요.' : '';
  const bottomRef = useRef<HTMLElement>(null);
  const showAdmin = !on || profile?.role === 'admin' || profile?.role === 'reviewer';
  const [ver, setVer] = useState(0);
  const [inApp, setInApp] = useState(false);
  useEffect(() => { setInApp(isNativeApp()); }, []);
  // 글자 확대나 화면 회전으로 하단 메뉴가 높아져도 마지막 버튼을 가리지 않아요.
  useEffect(() => {
    const bar = bottomRef.current;
    if (!bar || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      bar.parentElement?.style.setProperty('--student-bottom-height', bar.offsetHeight + 'px');
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, [picking]);
  useEffect(() => {
    if (uninterrupted.has(pathname)) return;
    const onSynced = () => setVer((v) => v + 1);
    window.addEventListener('kjg-synced', onSynced);
    return () => window.removeEventListener('kjg-synced', onSynced);
  }, [pathname]);

  if(picking){
    if(!preference.ready)return <main className={styles.wait} aria-label="학습 준비 중" aria-busy="true"/>;
    return <FirstExam onPick={goal=>{justPicked.current=true;preference.choose(goal)}}/>;
  }

  const shown = (item: NavItem) => inApp ? !item.webOnly : !item.appOnly;
  const [lecture,imyong,account]=studentNav;
  const course=examCards ? {...imyong,items:[lecture.items[0],...imyong.items]} : lecture;
  const sections=[course,account].map(({group,items})=>({group,items:items.filter(shown)}));
  const bottom:NavItem[]=examCards ? [
    {href:'/study',label:'홈',icon:'⌂'},
    {href:'/cards/imyong',label:'예시 카드',icon:'❐'},
    {href:'/cards/imyong/focus',label:'카드 쓰기',icon:'◎'},
    {href:'/account',label:'내 계정',icon:'◍'},
  ] : studentBottom.filter(shown);
  const sideHref = currentStudentHref(pathname, sections.flatMap((s) => s.items));
  const bottomHref = currentStudentHref(pathname, bottom);
  const menuLink = (item: NavItem, activeHref: string, baseClass: string) => {
    const active = item.href === activeHref;
    const href=item.href;
    return (
      <Link key={item.href} href={href}
        aria-current={active ? (pathname === href ? 'page' : 'location') : undefined}
        className={[baseClass, active && 'active', item.webOnly && 'web-only'].filter(Boolean).join(' ')}>
        <StudyIcon name={menuArt[item.href] || 'book'} size={baseClass ? 29 : 34} />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <ExamContext.Provider value={preference}>
    <div className={'s-shell ' + styles.shell}>
      <a className={styles.skip} href="#student-content">학습 내용으로 건너뛰기</a>
      <span className={styles.live} role="status" aria-live="polite" aria-atomic="true">{syncMessage}</span>
      <aside className={'s-side ' + styles.sidebar}>
        <Link href="/study" className="brand">
          <StudyIcon name="star" size={38} />
          <span className={styles.logo}>계획된 우연</span>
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
        <header className={"s-topbar "+styles.top+(practice?" "+styles.hidePracticeHeader:"")}>
          <Link href="/study" className="row topbar-brand">
            <StudyIcon name="star" size={34} />
            <span className={styles.logo}>계획된 우연</span>
          </Link>
          <div className={"row topbar-actions "+styles.actions} style={{ gap: 6 }}>
            {!examCards && <Link href="/review" aria-current={pathname==='/review'?'page':undefined} className="btn sm ghost">강의 복습</Link>}
            {!session&&<Link href="/account" className="btn sm ghost web-only">내 계정</Link>}
            <AccountChip compact />
            {showAdmin && <Link href="/admin" className="btn sm soft">관리자</Link>}
          </div>
        </header>
        <main className={"s-main fade-in "+styles.main} id="student-content" tabIndex={-1} key={pathname + ':' + ver}>{children}</main>
      </div>
      <nav style={{gridTemplateColumns:'repeat('+bottom.length+',minmax(0,1fr))'}} ref={bottomRef} className={'s-bottom ' + styles.bottom} aria-label="하단 메뉴">
        {bottom.map((it) => menuLink(it, bottomHref, ''))}
      </nav>
    </div>
    </ExamContext.Provider>
  );
}
