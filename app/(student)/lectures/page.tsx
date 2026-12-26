'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type Store, loadStore } from '@/lib/srs';
import { useAccount } from '@/components/AccountProvider';
import { type LectureFlag, lectureFlags, lectureOpen } from '@/lib/lectureFlags';

type Lec = { id?: string; no: string; title: string; min: number; state: 'done' | 'play' | 'open' | 'review' | 'soon'; free?: boolean };

const soon = (no: string, title: string): Lec => ({ no, title, min: 6, state: 'soon' });

const exams: Record<string, { subject: string; units: { name: string; lectures: Lec[] }[] }[]> = {
  '청소년상담사 3급': [
    {
      subject: '발달심리 (필수)',
      units: [
        {
          name: '1단원 · 발달의 기초',
          lectures: [
            { id: 'dev01', no: '01', title: '발달의 원리: 시험에 나오는 7가지', min: 6, state: 'play', free: true },
            { id: 'dev02', no: '02', title: '발달 연구 방법: 횡단·종단·계열 설계', min: 4, state: 'play', free: true },
            { id: 'dev03', no: '03', title: '발달의 주요 쟁점: 유전과 환경, 연속과 불연속', min: 5, state: 'play', free: true },
            { id: 'dev04', no: '04', title: '피아제의 인지발달 이론: 도식에서 형식적 조작기까지', min: 6, state: 'play', free: true },
            soon('05', 'Erikson 심리사회적 발달'),
          ],
        },
      ],
    },
    { subject: '집단상담의 기초 (필수)', units: [{ name: '1단원 · 집단의 이해', lectures: [soon('01', '집단상담의 정의와 치료적 요인')] }] },
    { subject: '심리측정 및 평가 (필수)', units: [{ name: '1단원 · 측정의 기초', lectures: [soon('01', '신뢰도와 타당도')] }] },
    { subject: '상담이론 (필수)', units: [{ name: '1단원 · 주요 이론', lectures: [soon('01', '정신분석 상담: 의식 수준과 방어기제'), soon('02', '인간중심 상담: 상담자의 세 가지 태도')] }] },
    { subject: '학습이론 (필수)', units: [{ name: '1단원 · 행동주의', lectures: [soon('01', '고전적 조건형성과 조작적 조건형성')] }] },
    { subject: '청소년이해론 또는 청소년수련활동론 (선택 1)', units: [{ name: '1단원', lectures: [soon('01', '선택 과목 첫 강의')] }] },
  ],
};

const stateChip: Record<Lec['state'], { label: string; cls: string }> = {
  done: { label: '완강', cls: 'green' },
  play: { label: '시범 강의', cls: '' },
  open: { label: '볼 수 있음', cls: 'gray' },
  review: { label: '선생님 검수 중', cls: 'amber' },
  soon: { label: '준비 중', cls: 'gray' },
};

export default function Lectures() {
  const exam = '청소년상담사 3급';
  const [store, setStore] = useState<Store | null>(null);
  useEffect(() => setStore(loadStore()), []);
  const { profile } = useAccount();
  const staff = profile?.role === 'admin' || profile?.role === 'reviewer';
  const [flags, setFlags] = useState<Record<string, LectureFlag> | null>(null);
  useEffect(() => {
    lectureFlags().then(setFlags);
  }, []);
  // 관리자 웹에서 공개하지 않은 강의는 '선생님 검수 중'으로 보여 줘요
  const view = (l: Lec): Lec => (l.id && !lectureOpen(flags, l.id, staff) ? { ...l, state: 'review' } : l);
  const progress = (l: Lec) => {
    const id = l.id;
    const st = store;
    if (!st || !id) return '';
    const p = st.lectures[id];
    const qs = Object.keys(st.items).filter((k) => k.startsWith(id + ':') && !/:k\d+$/.test(k));
    const m = qs.filter((k) => st.items[k].box >= 2).length;
    if (!p && !qs.length) return '';
    const parts: string[] = [];
    if (p) parts.push(p.seen >= p.total ? '다 들음' : '장면 ' + p.seen + '/' + p.total + ' 들음');
    if (qs.length) parts.push('익힌 문제 ' + m + '/' + qs.length + '개');
    return parts.join(' · ');
  };
  return (
    <div className="stack-lg learn-flow">
      <div>
        <div className="eyebrow">청소년상담사 3급 · 과목별 요점 정리</div>
        <h1 className="page-title">AI 강의</h1>
      </div>
      <div className="notice stack">
        <p>발달심리 1~4강은 AI 음성으로 듣는 시범 강의예요. 검수 전인 내용은 강의별로 표시해요.</p>
        <div className="row wrap">
          <Link className="btn soft" href="/study/confidence/">확신도 점검 · 4문제</Link>
          <Link className="btn" href="/cards/imyong/">임용 암기카드 찾기</Link>
        </div>
      </div>
      {exams[exam].map((s) => (
        <div key={s.subject} className="card stack">
          <div className="row-between wrap">
            <h2 className="section-title">{s.subject}</h2>
            <span className="xs muted">{s.units.reduce((a, u) => a + u.lectures.length, 0)}편</span>
          </div>
          {s.units.map((u) => (
            <div key={u.name} className="stack" style={{ gap: 0 }}>
              <div className="small bold muted" style={{ paddingBottom: 6 }}>{u.name}</div>
              {u.lectures.map(view).map((l) => {
                const playable = l.state === 'play' || l.state === 'done';
                const inner = (
                  <div className="row" style={{ padding: '12px 2px', borderTop: '1px solid var(--line-2)', flexWrap:'wrap' }}>
                    <span style={{ width: 36, height: 36, borderRadius: 10, background: playable ? 'var(--brand)' : 'var(--line-2)', color: playable ? '#fff' : 'var(--ink-3)', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{playable ? '▶' : l.no}</span>
                    <span style={{ flex: "1 1 160px", minWidth: 0 }}>
                      <span className="bold" style={{ fontSize: 14.5 }}>{l.no}강 · {l.title}</span>
                      <div className="xs muted">{l.min}분 · AI 음성 · {l.state === 'play' ? (flags?.[l.id || ''] ? (flags[l.id || ''].review === 'approved' ? '선생님 검수 완료' : '검수 전 초안') : '시범 초안 · 검수 전') : l.state === 'soon' ? '준비 중' : l.state === 'review' ? '선생님 검수가 끝나면 열려요' : '저자 검수 완료'}{progress(l) && <b style={{ color: 'var(--brand)' }}> · {progress(l)}</b>}</div>
                    </span>
                    {l.free && playable && <span className="chip blue">무료</span>}
                    {(!playable || !l.free) && <span className={'chip ' + stateChip[l.state].cls}>{stateChip[l.state].label}</span>}
                  </div>
                );
                return playable ? <Link key={l.no} href={'/lectures/play?id=' + (l.id || 'dev01')}>{inner}</Link> : <div key={l.no}>{inner}</div>;
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
