'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const TOTAL = 360; // 6분

const slides = [
  {
    at: 0,
    title: '인간중심 상담: 오늘 배울 것',
    bullets: ['인간관: 누구에게나 있는 실현경향성', '어려움이 생기는 이유: 자기와 경험의 불일치', '상담자의 세 가지 태도', '상담 목표: 충분히 기능하는 사람'],
    script:
      '이번 강의는 Rogers의 인간중심 상담입니다. Rogers는 사람에게 스스로 성장하고 자신을 실현하려는 경향, 곧 실현경향성이 있다고 보았습니다. 그래서 상담자가 방향을 정해 주기보다, 내담자가 그 힘을 되찾도록 돕는 관계를 중요하게 여깁니다.',
  },
  {
    at: 70,
    title: '왜 어려움이 생길까',
    bullets: ['가치의 조건: "이래야 사랑받는다"는 조건을 받아들임', '자기개념과 실제 경험 사이에 불일치가 생김', '불일치를 느끼면 불안해지고, 경험을 왜곡하거나 부인함'],
    script:
      '어릴 때 "공부를 잘해야 사랑받는다" 같은 가치의 조건을 받아들이면, 자기개념이 실제 경험과 어긋나기 시작합니다. 이 불일치가 커지면 사람은 불안해지고, 맞지 않는 경험을 왜곡하거나 부인하며 자신을 지키려 합니다.',
  },
  {
    at: 140,
    title: '상담자의 세 가지 태도',
    bullets: ['일치성(진실성): 상담자의 겉과 속이 같음', '무조건적 긍정적 존중: 조건을 달지 않고 내담자를 존중', '공감적 이해: 내담자의 내적 참조틀에서 "마치 ~인 것처럼" 이해'],
    script:
      'Rogers는 치료적 변화를 위한 조건 가운데 상담자가 갖출 태도로 세 가지를 꼽았습니다. 일치성, 무조건적 긍정적 존중, 공감적 이해입니다. 시험에서는 이 셋을 다른 이론의 기법, 예를 들어 Ellis의 논박과 섞어 내는 경우가 많으니 구분해 두세요.',
  },
  {
    at: 210,
    title: '상담 목표: 충분히 기능하는 사람',
    bullets: ['경험에 대한 개방성', '실존적 삶: 순간순간을 충실히 사는 삶', '유기체에 대한 신뢰', '경험적 자유와 창조성'],
    script:
      '인간중심 상담이 바라는 모습은 충분히 기능하는 사람입니다. 경험에 열려 있고, 지금 이 순간을 충실히 살며, 자기 유기체의 판단을 신뢰하고, 선택의 자유를 느끼며 창조적으로 살아가는 사람입니다.',
  },
  {
    at: 280,
    title: '정리: 시험에서 갈리는 지점',
    bullets: ['기법보다 태도와 관계가 변화를 이끈다', '명칭 변화: 비지시적 → 내담자중심 → 인간중심', '헷갈림 주의: 논박은 Ellis, 자동적 사고는 Beck'],
    script:
      '정리하면 인간중심 상담은 기법보다 상담 관계와 상담자의 태도를 변화의 핵심으로 봅니다. 이론의 이름이 비지시적 상담에서 내담자중심, 인간중심으로 바뀌어 온 흐름도 함께 기억해 두세요.',
  },
];

const quizzes = [
  {
    at: 105,
    q: 'Rogers가 자기개념과 경험 사이에 불일치가 생기는 주된 원인으로 본 것은?',
    options: ['가치의 조건', '열등감', '비합리적 신념', '자동적 사고'],
    answer: 0,
    explain: '맞아요. 가치의 조건을 받아들이면서 자기개념과 실제 경험이 어긋나기 시작해요. 열등감은 Adler, 비합리적 신념은 Ellis, 자동적 사고는 Beck의 개념이에요.',
  },
  {
    at: 210,
    q: 'Rogers가 말한 상담자의 태도가 아닌 것은?',
    options: ['일치성(진실성)', '무조건적 긍정적 존중', '논박', '공감적 이해'],
    answer: 2,
    explain: '맞아요. 논박(Disputing)은 Ellis REBT의 기법이에요.',
  },
];

const speeds = [0.8, 1, 1.25, 1.5, 2];
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function Player() {
  const [t, setT] = useState(160);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [quizIdx, setQuizIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState<number | null>(null);
  const [doneQuiz, setDoneQuiz] = useState<number[]>([0]);
  const [ended, setEnded] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [report, setReport] = useState(false);
  const [reported, setReported] = useState(false);
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const next = Math.min(TOTAL, tRef.current + 4 * speed);
      const q = quizzes.findIndex((qz, i) => !doneQuiz.includes(i) && tRef.current < qz.at && next >= qz.at);
      if (q >= 0) {
        setT(quizzes[q].at);
        setPlaying(false);
        setQuizIdx(q);
        setAnswered(null);
        return;
      }
      if (next >= TOTAL) {
        setT(TOTAL);
        setPlaying(false);
        setEnded(true);
        return;
      }
      setT(next);
    }, 200);
    return () => clearInterval(id);
  }, [playing, speed, doneQuiz]);

  const slideIdx = slides.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
  const slide = slides[slideIdx];
  const quiz = quizIdx !== null ? quizzes[quizIdx] : null;

  const seek = (d: number) => setT((v) => Math.max(0, Math.min(TOTAL - 1, v + d)));
  const closeQuiz = () => {
    if (quizIdx !== null) setDoneQuiz((d) => [...d, quizIdx]);
    setQuizIdx(null);
    setPlaying(true);
  };

  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">청소년상담사 3급 · 상담이론 03강 · 6분</div>
          <h1 className="page-title" style={{ fontSize: 21 }}>인간중심 상담: 상담자의 세 가지 태도</h1>
        </div>
        <Link href="/lectures" className="btn sm ghost">← 강의 목록</Link>
      </div>

      <div className="player">
        <div className="slide">
          <span className="tag">AI 음성으로 만든 강의 · 저자 검수 완료</span>
          <h3>{slide.title}</h3>
          <ul>{slide.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
        <div style={{ padding: '8px 16px', background: 'rgba(0,0,0,0.5)', fontSize: 13.5, lineHeight: 1.5, minHeight: 44 }}>
          {playing ? '🔊 ' : ''}{slide.script.split('. ')[Math.min(Math.floor(((t - slide.at) / 70) * 3), 2)] || slide.script.split('. ')[0]}
        </div>
        <div className="player-controls">
          <button onClick={() => { if (ended) { setT(0); setEnded(false); setDoneQuiz([]); } setPlaying((p) => !p); }} aria-label={playing ? '일시정지' : '재생'} style={{ fontSize: 16, width: 34 }}>{playing ? '❚❚' : '▶'}</button>
          <button onClick={() => seek(-10)}>-10초</button>
          <button onClick={() => seek(10)}>+10초</button>
          <div className="ptrack">
            <span style={{ width: (t / TOTAL) * 100 + '%' }} />
            {quizzes.map((q) => <i key={q.at} style={{ left: (q.at / TOTAL) * 100 + '%' }} title="중간 퀴즈" />)}
          </div>
          <span style={{ fontSize: 12, minWidth: 74, textAlign: 'right' }}>{fmt(t)} / {fmt(TOTAL)}</span>
          <button onClick={() => setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])} style={{ minWidth: 44 }}>{speed}배</button>
        </div>

        {quiz && (
          <div className="quiz-overlay fade-in">
            <div className="quiz-box">
              <span className="chip amber" style={{ alignSelf: 'flex-start' }}>{fmt(quiz.at)} 중간 퀴즈</span>
              <span className="bold" style={{ fontSize: 15.5 }}>{quiz.q}</span>
              {quiz.options.map((o, i) => (
                <button
                  key={o}
                  className={'option ' + (answered === null ? '' : i === quiz.answer ? 'correct' : i === answered ? 'wrong' : '')}
                  onClick={() => answered === null && setAnswered(i)}
                >
                  {o}
                </button>
              ))}
              {answered !== null && (
                <div className={'notice ' + (answered === quiz.answer ? '' : 'amber')}>
                  {answered === quiz.answer ? quiz.explain : '다시 보세요. ' + quiz.explain.replace('맞아요. ', '')}
                </div>
              )}
              {answered !== null && <button className="btn primary" onClick={closeQuiz}>이어서 듣기</button>}
            </div>
          </div>
        )}

        {ended && (
          <div className="quiz-overlay fade-in">
            <div className="quiz-box" style={{ textAlign: 'center', alignItems: 'center' }}>
              <span style={{ fontSize: 34 }}>✓</span>
              <span className="bold" style={{ fontSize: 17 }}>03강을 다 들었어요</span>
              <span className="small muted">이 강의의 개념 카드 6장을 복습 목록에 넣었어요. 내일 처음 다시 보여 드려요.</span>
              <div className="row wrap" style={{ justifyContent: 'center' }}>
                <Link href="/cards" className="btn primary">카드 바로 복습</Link>
                <Link href="/lectures" className="btn">다음 강의(검수 중)</Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn sm" onClick={() => setShowScript((v) => !v)}>{showScript ? '대본 닫기' : '대본 보기'}</button>
        <Link href="/cards" className="btn sm">이 강의 카드 6장</Link>
        <Link href="/ask" className="btn sm">이 부분 AI에게 질문</Link>
        <button className="btn sm danger" onClick={() => setReport(true)}>{reported ? '신고 접수됨' : '이 부분 오류 신고'}</button>
      </div>

      {showScript && (
        <div className="card stack fade-in">
          <div className="row-between wrap"><span className="bold">대본</span><span className="chip amber">형식 예시 · 실제 교재 문장 아님</span></div>
          {slides.map((s, i) => (
            <button key={s.at} onClick={() => setT(s.at)} style={{ textAlign: 'left', border: 0, background: i === slideIdx ? 'var(--brand-soft)' : 'transparent', borderRadius: 10, padding: '8px 10px' }}>
              <span className="xs muted">{fmt(s.at)} · {s.title}</span>
              <div className="small">{s.script}</div>
            </button>
          ))}
        </div>
      )}

      <div className="notice gray small">
        데모에서는 6분 강의를 약 20초에 빨리 재생해요. 노란 표시가 중간 퀴즈 위치예요. 실제 서비스는 선생님 복제 음성과 자막, 이어 보기를 지원해요.
      </div>

      {report && (
        <div className="modal-back" onClick={() => setReport(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <span className="bold" style={{ fontSize: 17 }}>이 부분 오류 신고</span>
            <span className="small muted">{fmt(t)} · {slide.title}</span>
            <textarea className="textarea" style={{ minHeight: 90 }} defaultValue="교재 설명과 표현이 조금 다른 것 같아요." />
            <span className="xs muted">신고는 선생님 검수 목록으로 가고, 처리되면 알려 드려요.</span>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setReport(false)}>취소</button>
              <button className="btn primary" onClick={() => { setReported(true); setReport(false); }}>신고 보내기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
