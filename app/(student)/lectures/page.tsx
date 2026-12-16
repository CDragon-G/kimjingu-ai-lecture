'use client';
import Link from 'next/link';
import { useState } from 'react';

type Lec = { no: string; title: string; min: number; state: 'done' | 'play' | 'open' | 'review' | 'soon'; free?: boolean };

const exams: Record<string, { subject: string; units: { name: string; lectures: Lec[] }[] }[]> = {
  '청소년상담사 3급': [
    {
      subject: '상담이론',
      units: [
        {
          name: '1단원 · 상담의 기초와 주요 이론',
          lectures: [
            { no: '01', title: '상담이론 개관: 이론을 비교하는 기준', min: 6, state: 'done', free: true },
            { no: '02', title: '정신분석 상담: 의식 수준과 방어기제', min: 6, state: 'done', free: true },
            { no: '03', title: '인간중심 상담: 상담자의 세 가지 태도', min: 6, state: 'play', free: true },
            { no: '04', title: '합리정서행동치료(REBT): ABCDE 모형', min: 6, state: 'review' },
            { no: '05', title: 'Beck 인지치료: 자동적 사고와 인지적 오류', min: 6, state: 'soon' },
            { no: '06', title: '게슈탈트 상담: 지금-여기와 접촉', min: 6, state: 'soon' },
          ],
        },
      ],
    },
    { subject: '발달심리', units: [{ name: '1단원 · 발달의 기초', lectures: [{ no: '01', title: 'Piaget 인지발달 단계', min: 6, state: 'open' }, { no: '02', title: 'Erikson 심리사회적 발달', min: 6, state: 'open' }] }] },
  ],
  '청소년상담사 2급': [
    { subject: '청소년 상담의 이론과 실제', units: [{ name: '1단원 · 이론 심화', lectures: [{ no: '01', title: '이론별 상담 목표와 기법 비교', min: 6, state: 'soon' }] }] },
  ],
  '전문상담교사 임용': [
    { subject: '상담이론 복습', units: [{ name: '기출 변별', lectures: [{ no: '01', title: 'Ellis vs Beck: 서술형에서 갈리는 지점', min: 6, state: 'open' }, { no: '02', title: 'Rogers 조건과 공감 수준 비교', min: 6, state: 'soon' }] }] },
  ],
};

const stateChip: Record<Lec['state'], { label: string; cls: string }> = {
  done: { label: '완강', cls: 'green' },
  play: { label: '이어 보기', cls: '' },
  open: { label: '볼 수 있음', cls: 'gray' },
  review: { label: '선생님 검수 중', cls: 'amber' },
  soon: { label: '제작 예정', cls: 'gray' },
};

export default function Lectures() {
  const names = Object.keys(exams);
  const [exam, setExam] = useState(names[0]);
  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">시험 → 과목 → 단원 → 6분 강의</div>
        <h1 className="page-title">AI 복습 강의</h1>
      </div>
      <div className="row wrap" style={{ gap: 8 }}>
        {names.map((n) => (
          <button key={n} className={'btn sm ' + (n === exam ? 'primary' : '')} onClick={() => setExam(n)}>{n}</button>
        ))}
      </div>
      <div className="notice small">모든 강의는 선생님 교재를 바탕으로 AI 음성으로 만들고, 선생님이 검수한 뒤에만 열려요.</div>
      {exams[exam].map((s) => (
        <div key={s.subject} className="card stack">
          <div className="row-between wrap">
            <h2 className="section-title">{s.subject}</h2>
            <span className="xs muted">{s.units.reduce((a, u) => a + u.lectures.length, 0)}편</span>
          </div>
          {s.units.map((u) => (
            <div key={u.name} className="stack" style={{ gap: 0 }}>
              <div className="small bold muted" style={{ paddingBottom: 6 }}>{u.name}</div>
              {u.lectures.map((l) => {
                const playable = l.state === 'play' || l.state === 'done';
                const inner = (
                  <div className="row" style={{ padding: '12px 2px', borderTop: '1px solid var(--line-2)', opacity: l.state === 'soon' ? 0.6 : 1 }}>
                    <span style={{ width: 36, height: 36, borderRadius: 10, background: playable ? 'var(--brand)' : 'var(--line-2)', color: playable ? '#fff' : 'var(--ink-3)', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{playable ? '▶' : l.no}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span className="bold" style={{ fontSize: 14.5 }}>{l.no}강 · {l.title}</span>
                      <div className="xs muted">{l.min}분 · AI 음성 · 저자 검수 {l.state === 'review' || l.state === 'soon' ? '전' : '완료'}</div>
                    </span>
                    {l.free && <span className="chip blue">무료</span>}
                    <span className={'chip ' + stateChip[l.state].cls}>{stateChip[l.state].label}</span>
                  </div>
                );
                return playable ? <Link key={l.no} href="/lectures/play">{inner}</Link> : <div key={l.no}>{inner}</div>;
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
