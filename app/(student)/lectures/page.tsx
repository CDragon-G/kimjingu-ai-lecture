'use client';
import Link from 'next/link';
import { StudyIcon } from '@/components/StudyArt';
import ui from '@/components/Practice.module.css';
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
  const courses = exams[exam];
  const playable = courses.flatMap(s=>s.units.flatMap(u=>u.lectures)).filter(l=>l.id).map(view);
  const pending = courses.flatMap(s=>s.units.flatMap(u=>u.lectures.filter(l=>!l.id).map(l=>({subject:s.subject,title:l.title}))));
  return (
    <div className={'stack-lg learn-flow '+ui.center}>
      <header className={ui.heading}>
        <StudyIcon name="video" size={50} />
        <div><h1 className="page-title">AI 강의</h1><p>{exam} · 발달심리</p></div>
      </header>
      <section className="stack">
        <div className={ui.unit}><h2 className="section-title">발달의 기초</h2><span className="small muted">AI 음성 · 시범 강의</span></div>
        {playable.map(l=>{
          const available = l.state==='play' || l.state==='done';
          const [short,sub] = l.title.split(': ');
          const approval = flags?.[l.id!]?.review==='approved' ? '검수 완료' : '검수 전 초안';
          const note = available ? [l.min+'분',l.free?'무료':'',approval,progress(l)].filter(Boolean).join(' · ') : '선생님 검수 중';
          const body=<>
            <StudyIcon name={available?'video':'book'} size={38}/>
            <span><b>{Number(l.no)}강 · {short}</b>{sub&&<small>{sub}</small>}<small>{note}</small></span>
            {available&&<span className={ui.right} aria-hidden="true">›</span>}
          </>;
          return available?<Link className={ui.lesson} key={l.id} href={'/lectures/play/?id='+l.id}>{body}</Link>:
            <div className={ui.lesson} key={l.id}>{body}</div>;
        })}
      </section>
      <Link className="btn soft" href="/study/confidence/"><StudyIcon name="quiz"/>4문제 풀고 약점 찾기</Link>
      {pending.length>0&&<details className={ui.fold}><summary>준비 중인 강의 {pending.length}편</summary>
        <div className={ui.upcoming}>{pending.map(l=><div key={l.subject+l.title}><b>{l.subject}</b><p>{l.title}</p></div>)}</div>
      </details>}
      <Link className="btn ghost" href="/cards/imyong/">임용 암기카드 보기</Link>
    </div>
  );
}
