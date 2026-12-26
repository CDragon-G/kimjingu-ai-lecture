'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type Lecture, type Store, dueItems, lectureStats, loadCatalog, loadStore, nextDue, streak, whenText } from '@/lib/srs';

type Today = { catalog: Lecture[]; store: Store };

export default function StudyToday() {
  const [today, setToday] = useState<Today | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      active = false;
      setFailed(true);
    }, 12000);
    loadCatalog().then((catalog) => {
      if (!active) return;
      if (!Array.isArray(catalog)) throw new Error('Invalid catalog');
      setToday({ catalog, store: loadStore() });
    }).catch(() => {
      if (active) setFailed(true);
    }).finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [attempt]);

  if (failed || today?.catalog.length === 0) {
    return (
      <div className="card stack">
        <strong role="status">{failed ? '강의 목록을 불러오지 못했어요.' : '지금은 들을 수 있는 강의가 없어요.'}</strong>
        <div className="row wrap">
          <button type="button" className="btn primary" onClick={() => {
            setToday(null);
            setFailed(false);
            setAttempt((n) => n + 1);
          }}>다시 불러오기</button>
          <Link className="btn" href="/cards/imyong/">임용 암기카드 보기</Link>
        </div>
      </div>
    );
  }
  if (!today) return <p className="card" role="status">오늘 들을 강의와 복습할 문제를 확인하고 있어요.</p>;

  const { catalog, store } = today;
  const unfinished = catalog.filter((lecture) => {
    const stats = lectureStats(store, lecture);
    return stats.started && stats.seen < stats.total;
  });
  unfinished.sort((a, b) => (store.lectures[b.id]?.at || 0) - (store.lectures[a.id]?.at || 0));
  const next = unfinished[0] || catalog.find((l) => !lectureStats(store, l).started);
  const lec = next || catalog[0];
  const label = unfinished.length ? '이어서 듣기' : next ? '강의 시작하기' : '다시 듣기';
  const stats = lectureStats(store, lec);
  const due = dueItems(store, catalog);
  const later = due.length ? null : nextDue(store, catalog);
  const days = streak(store);
  const pct = Math.min(100, Math.round(100 * stats.seen / Math.max(1, stats.total)));

  return (
    <div className="grid-2">
      <div className="card stack" style={{ background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }}>
        <span className="small">{lec.subject} {lec.num}강 · 약 {lec.minutes}분</span>
        <h3 style={{ fontSize: 22, fontWeight: 800 }}>{lec.title}</h3>
        <div className="bar" role="progressbar" aria-label="강의 진도" aria-valuenow={pct} style={{ background: 'rgba(255,255,255,0.25)' }}>
          <span style={{ width: pct + '%', background: '#7fd1c5' }} />
        </div>
        <span className="small">
          {stats.started ? '전체 ' + stats.total + '장면 중 ' + stats.seen + '장면 들었어요.' : '전체 ' + lec.scenes.length + '장면'}
          {lec.review === 'approved' ? '' : ' · 시범 강의'}
        </span>
        <Link href={'/lectures/play/?id=' + lec.id} className="btn" style={{ background: '#fff', color: 'var(--brand)', borderColor: '#fff' }}>{label}</Link>
      </div>
      <div className="card stack">
        <h3 className="section-title">오늘의 강의 복습</h3>
        <span style={{ fontSize: 30, fontWeight: 800 }}>{due.length}개</span>
        <p className="small" style={{ color: 'var(--ink-2)' }}>
          {due.length ? '들은 강의의 확인 문제와 암기카드 중 오늘 다시 볼 항목이에요.' :
            later ? whenText(later.when) + '에 다시 볼 항목이 ' + later.count + '개 있어요.' :
            '강의에서 확인 문제를 풀면 다음 날부터 여기에 복습할 문제가 모여요.'}
        </p>
        {days > 1 && <span className="small">{days}일째 이어서 공부 중</span>}
        <Link href="/review" className={'btn ' + (due.length ? 'primary' : '')}>{due.length ? '강의 복습 시작' : '강의 복습 일정 보기'}</Link>
      </div>
    </div>
  );
}
