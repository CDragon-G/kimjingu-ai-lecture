'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type DueItem, type Lecture, type Store, dueItems, lectureStats, loadCatalog, loadStore, nextDue, streak, whenText } from '@/lib/srs';

// 오늘의 학습 첫 줄: 이어서 들을 강의와 오늘 복습할 개수(이 브라우저 기록으로 계산)
export default function StudyToday() {
  const [cat, setCat] = useState<Lecture[] | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  useEffect(() => {
    loadCatalog().then(setCat).catch(() => setCat([]));
    setStore(loadStore());
  }, []);

  const ready = !!(cat && store);
  let lec: Lecture | undefined;
  let label = '시범 강의';
  let st: ReturnType<typeof lectureStats> | null = null;
  let due: DueItem[] = [];
  let later: ReturnType<typeof nextDue> = null;
  let days = 0;
  if (cat && store) {
    const unfinished = cat.filter((l) => { const s = lectureStats(store, l); return s.started && s.seen < s.total; });
    unfinished.sort((a, b) => (store.lectures[b.id]?.at || 0) - (store.lectures[a.id]?.at || 0));
    lec = unfinished[0];
    if (lec) label = '이어서 듣기';
    else {
      lec = cat.find((l) => !lectureStats(store, l).started);
      label = lec ? '다음 강의' : '다시 듣기';
      if (!lec) lec = cat[0];
    }
    if (lec) st = lectureStats(store, lec);
    due = dueItems(store, cat);
    later = nextDue(store, cat);
    days = streak(store);
  }

  return (
    <div className="grid-2">
      <div className="card stack" style={{ background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }}>
        <span className="small" style={{ opacity: 0.85 }}>{label}{lec ? ' · ' + lec.subject + ' ' + lec.num + '강' : ''}</span>
        <span style={{ fontSize: 22, fontWeight: 800 }}>{lec ? lec.title : '강의를 불러오는 중이에요'}</span>
        <div className="bar" style={{ background: 'rgba(255,255,255,0.25)' }}>
          <span style={{ width: (st ? (st.seen / Math.max(1, st.total)) * 100 : 0) + '%', background: '#7fd1c5' }} />
        </div>
        <span className="small" style={{ opacity: 0.85 }}>
          {lec ? '약 ' + lec.minutes + '분 · 칠판 판서 강의 · ' + (st && st.started ? '장면 ' + st.seen + '/' + st.total + ' 들음' : '장면 ' + lec.scenes.length + '개') + ' · ' + lec.reviewLabel : ' '}
        </span>
        {lec && <Link href={'/lectures/play?id=' + lec.id} className="btn" style={{ background: '#fff', color: 'var(--brand)', borderColor: '#fff' }}>{label === '이어서 듣기' ? '이어서 듣기' : '지금 들어 보기'}</Link>}
      </div>
      <div className="card stack">
        <span className="small muted">오늘 복습{days > 1 ? ' · ' + days + '일째 이어서 공부 중' : ''}</span>
        <span style={{ fontSize: 34, fontWeight: 800 }}>{ready ? due.length + '개' : '…'}</span>
        <span className="small muted">
          {!ready ? ' ' : due.length ? '들은 강의의 확인 문제와 카드 중 오늘 다시 볼 때가 된 것이에요. 여러 강의를 섞어서 물어봐요.' : later ? '오늘 할 복습은 없어요. 다음 복습은 ' + whenText(later.when) + ', ' + later.count + '개예요.' : '강의를 들으며 확인 문제를 풀면, 하루 뒤부터 여기에 복습할 것이 생겨요.'}
        </span>
        <Link href="/review" className={'btn ' + (due.length ? 'primary' : '')}>{due.length ? '복습 시작' : '복습 현황 보기'}</Link>
      </div>
    </div>
  );
}
