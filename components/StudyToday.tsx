'use client';

import Link from 'next/link';
import { useEffect, useState, type ComponentProps } from 'react';
import { useAccount } from '@/components/AccountProvider';
import { useLectureIdentityBoundary, type CardStatus } from '@/components/ImyongCardsLink';
import { Mascot, StudyIcon } from '@/components/StudyArt';
import { isNativeApp, loadSession, rpc } from '@/lib/backend';
import { lectureFlags, lectureOpen } from '@/lib/lectureFlags';
import { type Lecture, type Store, dueItems, lectureStats, loadCatalog, loadStore, nextDue, streak, whenText } from '@/lib/srs';
import styles from './StudyToday.module.css';

import type { Goal } from './ExamChoice';
type Today = { catalog: Lecture[]; store: Store };
type Step = { caption: string; title: string; note?: string; action: string; href: string; progress?: number; mood?: ComponentProps<typeof Mascot>['mood'] };
type Shortcut = { icon: ComponentProps<typeof StudyIcon>['name']; href: string; label: string; hint?: string };
const quizPath = '/study/confidence/';
const cardsPath = '/cards/imyong/focus/';

function Hero({ step, retry }: { step?: Step; retry?: () => void }) {
  return (
    <section className={styles.hero} aria-label="지금 할 일" aria-busy={!step}>
      <div className={styles.scene}>
        <div className={styles.copy} aria-live="polite">
          {step ? <>
            <p className={styles.caption}>{step.caption}</p>
            <h2>{step.title}</h2>
            {step.progress !== undefined && <div className={styles.progress} role="progressbar"
              aria-label="강의 진도" aria-valuenow={step.progress}>
              <span style={{ width: step.progress + '%' }} />
            </div>}
            {step.note && <p className={styles.note}>{step.note}</p>}
          </> : <p role="status">학습 기록을 확인하고 있어요.</p>}
        </div>
        <div className={styles.art} aria-hidden="true">
          <Mascot className={styles.fox} mood={step?.mood ?? 'idle'} reactionKey={step?.href} />
        </div>
      </div>
      {!step ? <div className={styles.placeholder} aria-hidden="true" /> : retry ?
        <button type="button" className={styles.action} onClick={retry}>{step.action}</button> :
        <Link className={styles.action} href={step.href}>
          {step.action}<span aria-hidden="true">→</span>
        </Link>}
    </section>
  );
}

function Shortcuts({ items }: { items: Shortcut[] }) {
  return (
    <nav className={styles.links} aria-label="다른 학습 활동">
      {items.map(({ icon, href, label, hint }) => (
        <Link key={href} href={href}>
          <span className={styles.tile} aria-hidden="true"><StudyIcon name={icon} size={44} /></span>
          <span><strong>{label}</strong>{hint && <small>{hint}</small>}</span>
          <span className={styles.arrow} aria-hidden="true">›</span>
        </Link>
      ))}
    </nav>
  );
}

function LectureToday() {
  const { profile } = useAccount();
  const staff = profile?.role === 'admin' || profile?.role === 'reviewer';
  const [today, setToday] = useState<Today | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      active = false;
      setFailed(true);
    }, 12000);
    Promise.all([loadCatalog(), lectureFlags()]).then(([all, flags]) => {
      if (!active) return;
      if (!Array.isArray(all)) throw new Error('Invalid catalog');
      const catalog = all.filter((lec) => lectureOpen(flags, lec.id, staff));
      setToday({ catalog, store: loadStore() });
    }).catch(() => {
      if (active) setFailed(true);
    }).finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [attempt, staff]);

  if (failed || today?.catalog.length === 0) {
    return <Hero step={{ caption: '강의 목록', title: failed ? '목록을 불러오지 못했어요.' : '공개된 강의가 없어요.', action: '다시 불러오기', href: '/lectures/' }}
      retry={() => { setToday(null); setFailed(false); setAttempt((n) => n + 1); }} />;
  }
  if (!today) return <Hero />;

  const { catalog, store } = today;
  const inProgress = catalog.some((lecture) => store.lectures[lecture.id]?.seen > 0);
  const unfinished = catalog.filter((lecture) => {
    const stats = lectureStats(store, lecture);
    return stats.started && !(stats.total > 0 && stats.seen >= stats.total);
  });
  unfinished.sort((a, b) => (store.lectures[b.id]?.at || 0) - (store.lectures[a.id]?.at || 0));
  const next = unfinished[0] || catalog.find((l) => !lectureStats(store, l).started);
  const lec = next || catalog[0];
  const stats = lectureStats(store, lec);
  const due = dueItems(store, catalog).length;
  const later = due ? null : nextDue(store, catalog);
  const days = streak(store);
  const pct = Math.min(100, Math.round(100 * stats.seen / Math.max(1, stats.total)));
  const play = '/lectures/play/?id=' + encodeURIComponent(lec.id);
  const number = lec.num.replace(/^0+/, '') + '강';
  const reviewLabel = due ? '오늘 복습 ' + due + '개' : '강의 복습';
  const reviewHint = later ? whenText(later.when) + '에 ' + later.count + '개' : due ? '문제와 카드' : '복습 일정 보기';

  // 듣다 멈춘 강의 → 복습할 항목 → 다음 강의 → 전체 점검 순서로 하나만 권합니다.
  const step: Step = unfinished.length || (!due && next) ? {
    caption: lec.subject + ' ' + number + (lec.review === 'approved' ? '' : ' · 시범'),
    title: lec.title.split(':')[0],
    note: stats.started ? '전체 ' + stats.total + '장면 중 ' + stats.seen + '장면 완료' : '약 ' + lec.minutes + '분 · ' + lec.scenes.length + '장면',
    action: stats.started ? number + ' 이어서 듣기' : number + ' 시작하기',
    href: play,
    progress: stats.started ? pct : undefined,
    mood: inProgress ? 'progress' : 'idle',
  } : due ? {
    caption: '오늘의 강의 복습',
    title: '다시 볼 항목 ' + due + '개',
    note: '들은 강의의 문제와 카드예요.',
    action: '복습 시작하기',
    href: '/review/',
    mood: 'progress',
  } : {
    caption: '강의 학습 완료',
    title: '확신도 점검',
    note: '발달심리 4문제로 약점을 찾아요.',
    action: '4문제 풀기',
    href: quizPath,
    mood: 'complete',
  };

  const items: Shortcut[] = [];
  if (step.href !== quizPath) items.push({ icon: 'quiz', href: quizPath, label: '4문제로 약점 찾기' });
  if (step.href !== '/review/' && (due || later || !isNativeApp())) {
    items.push({ icon: 'review', href: '/review/', label: reviewLabel, hint: reviewHint });
  }
  if (step.href !== play && items.length < 2) items.push({
    icon: 'play', href: play, label: next ? '다음 강의' : '다시 듣기', hint: number + ' · ' + lec.title.split(':')[0],
  });

  return <>
    <Hero step={step} />
    <Shortcuts items={items} />
    {(!isNativeApp() || days > 1) && <div className={styles.catalog}>
      {!isNativeApp()&&<Link href="/lectures/"><StudyIcon name="video" size={36} />전체 강의 보기<span aria-hidden="true">›</span></Link>}
      {days > 1 && <span>연속 {days}일 학습</span>}
    </div>}
  </>;
}

function ExamToday() {
  const { on, session } = useAccount();
  const id = session?.user.id;
  const [record, setRecord] = useState<{ id: string; status: CardStatus } | null>(null);
  useEffect(() => {
    if (!on || !id) return;
    let live = true;
    const update = () => {
      if (document.hidden) return;
      rpc<CardStatus>('imyong_membership', { p_member: id }).then((status) => {
        if (live && status && loadSession()?.user.id === id) setRecord({ id, status });
      }).catch(() => { if (live) setRecord(null); });
    };
    update();
    document.addEventListener('visibilitychange', update);
    return () => { live = false; document.removeEventListener('visibilitychange', update); };
  }, [id, on]);
  const status = record?.id === id ? record?.status : null;
  const continuing = status?.trial === 'started';
  const step: Step = {
    caption: '상담이론 · 12장',
    title: continuing ? '집중 복습 중' : '임용 암기카드',
    note: continuing ? '첫 묶음을 마저 풀어요.' : status?.paid ? '자주 틀린 용어를 복습해요.' : '한 장씩 답 쓰기는 계속 무료예요.',
    action: continuing ? '이어서 복습하기' : status?.paid ? '집중 복습 열기' : '카드 연습 열기',
    href: cardsPath,
    mood: continuing ? 'progress' : 'idle',
  };
  return <>
    <Hero step={step} />
    <Shortcuts items={[{ icon: 'cards', href: '/cards/imyong/', label: '예시 카드 보기', hint: '뒤집어 답을 확인해요.' }]} />
  </>;
}

export default function StudyToday({ goal }: { goal: Goal }) {
  useLectureIdentityBoundary();
  return goal === 'imyong' ? <ExamToday /> : <LectureToday />;
}
