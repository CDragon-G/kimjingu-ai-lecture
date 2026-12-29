'use client';
import Link from 'next/link';
import { Mascot } from '@/components/StudyArt';
import { useEffect, useState } from 'react';
import {
  type DueItem, type Lecture, type Result, type Store,
  dueItems, lectureStats, loadCatalog, loadStore, nextDue, saveStore, sched, whenText,
} from '@/lib/srs';

type Phase = 'pick' | 'conf' | 'fb' | 'front' | 'back';

export default function ReviewToday() {
  const [cat, setCat] = useState<Lecture[] | null>(null);
  const [err, setErr] = useState('');
  const [store, setStore] = useState<Store | null>(null);
  const [queue, setQueue] = useState<DueItem[]>([]);
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState<Phase>('pick');
  const [choice, setChoice] = useState(-1);
  const [sure, setSure] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState({ ok: 0, n: 0 });

  useEffect(() => {
    loadCatalog().then(setCat).catch((e: Error) => setErr(e.message));
    const refresh = () => setStore(loadStore());
    refresh();
    window.addEventListener('kjg-synced', refresh);
    return () => window.removeEventListener('kjg-synced', refresh);
  }, []);

  if (err) return <div className="card small">{err}</div>;
  if (!cat || !store) return <div className="card small muted">복습 기록을 불러오는 중이에요…</div>;

  const due = dueItems(store, cat);
  const later = nextDue(store, cat);

  const start = () => {
    const q = dueItems(loadStore(), cat);
    setQueue(q);
    setPos(0);
    setScore({ ok: 0, n: 0 });
    setRunning(true);
    reset(q[0]);
  };
  const reset = (d?: DueItem) => {
    setChoice(-1);
    setSure(false);
    setShowWhy(false);
    setPhase(d && d.kind === 'card' ? 'front' : 'pick');
  };
  const record = (key: string, res: Result, ok: boolean) => {
    const s = loadStore();
    sched(s, key, res);
    saveStore(s);
    setStore(s);
    setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), n: x.n + 1 }));
  };
  const next = () => {
    const p = pos + 1;
    setPos(p);
    reset(queue[p]);
  };

  /* 진행 중인 복습 */
  if (running) {
    const d = queue[pos];
    if (!d) {
      const left = dueItems(store, cat).length;
      return (
        <div className="card stack">
          <Mascot className="ph-fox-summary" mood={score.n && score.ok === score.n ? 'complete' : 'encourage'} />
          <span style={{ fontSize: 20, fontWeight: 800 }}>오늘 복습을 마쳤어요 · {score.n}개 중 {score.ok}개 맞힘</span>
          <span className="small muted">
            틀렸거나 확신이 없던 것은 내일 다시 나와요. 확신하고 맞힌 것은 간격을 넓혀 사흘 뒤, 일주일 뒤에 다시 물어봐요.
            {left > 0 ? ' 아직 ' + left + '개가 남았어요.' : ''}
          </span>
          <div className="row wrap">
            {left > 0 && <button className="btn primary" onClick={start}>남은 것 이어서</button>}
            <button className="btn" onClick={() => setRunning(false)}>복습 현황 보기</button>
            <Link href="/lectures" className="btn">강의 목록</Link>
          </div>
        </div>
      );
    }
    const head = (
      <div className="row-between wrap">
        <span className="xs muted">{d.lec.subject} {d.lec.num}강 · {d.kind === 'q' ? d.lec.scenes[d.q.si] + ' 장면' : '암기카드'}</span>
        <span className="xs muted">{pos + 1} / {queue.length}</span>
      </div>
    );
    const bar = <div className="bar"><span style={{ width: (pos / queue.length) * 100 + '%' }} /></div>;

    if (d.kind === 'card') {
      const [front, back] = d.lec.cards[d.i];
      return (
        <div className="card stack">
          {head}{bar}
          <span className="chip gray" style={{ alignSelf: 'flex-start' }}>카드 · 먼저 떠올려 보고 뒤집으세요</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>{front}</span>
          {phase === 'front' ? (
            <button className="btn primary" onClick={() => setPhase('back')}>뒷면 보기</button>
          ) : (
            <>
              <div className="notice">{back}</div>
              <div className="row wrap">
                <button className="btn primary" onClick={() => { record(d.key, 'sure', true); next(); }}>떠올렸어요</button>
                <button className="btn" onClick={() => { record(d.key, 'wrong', false); next(); }}>헷갈려요</button>
              </div>
            </>
          )}
        </div>
      );
    }

    const q = d.q;
    const ok = choice === q.a;
    return (
      <div className="card stack">
        {head}{bar}
        <span className="chip gray" style={{ alignSelf: 'flex-start' }}>{q.tag || '확인 문제'}</span>
        <span className="bold" style={{ fontSize: 17 }}>{q.q}</span>
        <div className="stack" style={{ gap: 8 }}>
          {q.o.map((o, i) => {
            const show = phase === 'fb';
            const bg = show && i === q.a ? 'var(--green-soft)' : show && i === choice ? 'var(--red-soft)' : i === choice ? 'var(--brand-soft)' : undefined;
            return (
              <button
                key={i}
                className="btn"
                disabled={phase !== 'pick'}
                onClick={() => { setChoice(i); setPhase('conf'); }}
                style={{ justifyContent: 'flex-start', textAlign: 'left', height: 'auto', padding: '10px 14px', background: bg, opacity: 1 }}
              >
                {i + 1}. {o}
              </button>
            );
          })}
        </div>
        {phase === 'conf' && (
          <div className="stack" style={{ gap: 8 }}>
            <span className="small bold">얼마나 확신하나요? 누르면 답이 저장돼요.</span>
            <div className="row wrap">
              {[['unsure', '헷갈려요 · 제출'], ['sure', '확신해요 · 제출']].map(([k, label]) => (
                <button
                  key={k}
                  className={'btn ' + (k === 'sure' ? 'primary' : '')}
                  onClick={() => {
                    const s = k === 'sure';
                    setSure(s);
                    setPhase('fb');
                    record(d.key, choice !== q.a ? 'wrong' : s ? 'sure' : 'unsure', choice === q.a);
                  }}
                >{label}</button>
              ))}
              <button className="btn ghost" onClick={() => { setChoice(-1); setPhase('pick'); }}>다시 고르기</button>
            </div>
          </div>
        )}
        {phase === 'fb' && (
          <div className="stack" style={{ gap: 10 }}>
            <div className="notice small" style={ok ? undefined : { background: 'var(--red-soft)', color: 'var(--red)' }}>
              <Mascot className="ph-fox-inline" mood={ok ? 'correct' : 'encourage'} reactionKey={pos} />
              <b>{ok ? (sure ? '맞았어요.' : '맞았어요. 확신이 없었으니 내일 한 번 더 물어볼게요.') : sure ? '확신했지만 틀렸어요. 아래 해설에서 고른 답과 정답의 차이를 확인하세요.' : '틀렸어요. 내일 다시 나와요.'}</b>
              <div style={{ marginTop: 4 }}>{q.e}</div>
            </div>
            {q.wq && (
              <div className="stack" style={{ gap: 6 }}>
                <span className="small"><b>한 번 더 생각해 보기</b> · {q.wq}</span>
                {showWhy ? <span className="small muted">예시 답: {q.wa}</span> : <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowWhy(true)}>내 말로 떠올린 뒤 예시 답 보기</button>}
              </div>
            )}
            <div className="row wrap">
              <button className="btn primary" onClick={next}>{pos + 1 < queue.length ? '다음' : '결과 보기'}</button>
              <Link href={'/lectures/play?id=' + d.lec.id} className="btn">이 강의 다시 듣기</Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* 복습 현황 */
  const started = cat.filter((l) => lectureStats(store, l).started || lectureStats(store, l).answered > 0);
  const nq = due.filter((d) => d.kind === 'q').length, nc = due.length - nq;
  return (
    <div className="stack">
      <div className="card stack" style={{ borderColor: '#cfe4df' }}>
        <span className="chip" style={{ alignSelf: 'flex-start' }}>오늘 복습</span>
        {due.length > 0 ? (
          <>
            <span style={{ fontSize: 22, fontWeight: 800 }}>{due.length}개 · 문제 {nq}개, 카드 {nc}장</span>
            <span className="small muted">들은 강의들에서 기한이 된 것만 섞어서 내요. 여러 강의와 장면을 섞어 풀면 비슷한 개념을 구분하는 힘이 길러져요.</span>
            <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={start}>복습 시작</button>
          </>
        ) : started.length ? (
          <>
            <span style={{ fontSize: 20, fontWeight: 800 }}>오늘 할 복습은 다 했어요</span>
            <span className="small muted">{later ? '다음 복습은 ' + whenText(later.when) + ', ' + later.count + '개예요.' : '새 강의를 들으면 확인 문제가 여기 쌓여요.'}</span>
          </>
        ) : (
          <>
            <span style={{ fontSize: 20, fontWeight: 800 }}>아직 복습할 것이 없어요</span>
            <span className="small muted">강의에서 문제를 풀면 내일부터 복습할 수 있어요.</span>
            <Link href="/lectures" className="btn primary" style={{ alignSelf: 'flex-start' }}>강의 들으러 가기</Link>
          </>
        )}
      </div>
      {started.length > 0 && (
        <div className="card stack">
          <span className="bold">강의별로 익힌 문제</span>
          {started.map((l) => {
            const st = lectureStats(store, l);
            return (
              <div key={l.id} className="stack" style={{ gap: 6 }}>
                <div className="row-between small">
                  <Link href={'/lectures/play?id=' + l.id}>{l.subject} {l.num}강 · {l.title}</Link>
                  <span className="muted">익힌 문제 {st.mastered}/{st.qTotal}</span>
                </div>
                <div className="bar"><span style={{ width: (st.mastered / Math.max(1, st.qTotal)) * 100 + '%' }} /></div>
              </div>
            );
          })}
          <span className="xs muted">다른 날 다시 풀 때도 확신하고 맞히면 익힌 문제로 표시해요. 이 기기에 저장된 기록으로 계산하고, 로그인하면 계정과 맞춰요.</span>
        </div>
      )}
    </div>
  );
}
