'use client';
import { useState } from 'react';

type Status = '새 신고' | '수정 중' | '처리 완료' | '반려';
type Report = { id: number; where: string; kind: string; reporter: string; when: string; body: string; current: string; suggestion: string; status: Status };

const initial: Report[] = [
  {
    id: 1, where: '암기카드 · 정신분석 #0231', kind: '카드 내용', reporter: '수험생 k***', when: '오늘 08:12',
    body: '전치 카드의 답이 투사 설명이랑 같은 것 같아요.',
    current: '전치: 받아들이기 어려운 자신의 충동을 다른 사람의 것으로 돌리는 것',
    suggestion: '전치(치환): 감정을 원래 대상이 아닌 덜 위협적인 대상에게 옮겨 표현하는 것',
    status: '새 신고',
  },
  {
    id: 2, where: 'AI 강의 · 상담이론 02강 3:40', kind: '자막 오타', reporter: '수험생 m***', when: '어제 22:47',
    body: '자막에 "초자야"라고 나와요.',
    current: '초자야는 도덕적 기준을 담당합니다.',
    suggestion: '초자아는 도덕적 기준을 담당합니다.',
    status: '새 신고',
  },
  {
    id: 3, where: 'AI 질문하기 답변', kind: '답변 표현', reporter: '수험생 j***', when: '어제 19:05',
    body: '공감 설명에서 "마치 ~처럼"이 빠져서 동일시처럼 읽혀요.',
    current: '공감적 이해는 내담자의 감정을 상담자가 그대로 느끼는 것이다.',
    suggestion: '공감적 이해는 내담자의 내적 참조틀에서 그의 경험을 "마치 ~인 것처럼" 느끼되, 그 성질을 잃지 않는 것이다.',
    status: '새 신고',
  },
  {
    id: 4, where: '퀴즈 · 발달심리 01강', kind: '정답 오류', reporter: '수험생 s***', when: '12월 12일',
    body: '형식적 조작기 시작 나이가 교재와 달라요.', current: '-', suggestion: '-', status: '처리 완료',
  },
];

const statusCls: Record<Status, string> = { '새 신고': 'red', '수정 중': 'amber', '처리 완료': 'green', '반려': 'gray' };

export default function ReportsDemo() {
  const [list, setList] = useState(initial);
  const [sel, setSel] = useState(1);
  const r = list.find((x) => x.id === sel)!;
  const set = (status: Status) => setList((l) => l.map((x) => (x.id === sel ? { ...x, status } : x)));

  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">선생님 검수 화면</div>
          <h1 className="page-title">오류 신고 검수</h1>
        </div>
        <span className="chip red">새 신고 {list.filter((x) => x.status === '새 신고').length}건</span>
      </div>
      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.1fr)' }}>
        <div className="card stack" style={{ gap: 0, padding: 8 }}>
          {list.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} style={{ textAlign: 'left', border: 0, borderRadius: 12, padding: '12px 12px', background: sel === x.id ? 'var(--brand-soft)' : 'transparent' }}>
              <div className="row-between"><span className="bold small">{x.where}</span><span className={'chip ' + statusCls[x.status]}>{x.status}</span></div>
              <div className="xs muted">{x.kind} · {x.reporter} · {x.when}</div>
              <div className="small" style={{ marginTop: 4 }}>{x.body}</div>
            </button>
          ))}
        </div>
        <div className="card stack fade-in" key={r.id}>
          <div className="row-between wrap"><span className="section-title">{r.where}</span><span className={'chip ' + statusCls[r.status]}>{r.status}</span></div>
          <div className="notice gray small">신고 내용 · {r.body}</div>
          {r.current !== '-' && (
            <>
              <span className="xs muted bold">지금 내용</span>
              <div className="small"><span className={r.status === '처리 완료' ? 'diff-del' : ''}>{r.current}</span></div>
              <span className="xs muted bold">AI가 교재와 대조해 제안한 수정</span>
              <div className="small"><span className="diff-add">{r.suggestion}</span></div>
            </>
          )}
          <div className="row wrap">
            <button className="btn primary" disabled={r.status === '처리 완료'} onClick={() => set('처리 완료')}>제안대로 고치기</button>
            <button className="btn" disabled={r.status === '처리 완료'} onClick={() => set('수정 중')}>직접 고치기</button>
            <button className="btn danger" disabled={r.status === '처리 완료'} onClick={() => set('반려')}>문제없음(반려)</button>
          </div>
          {r.status === '처리 완료' && <div className="notice small fade-in">고친 내용이 바로 반영되고, 신고한 수험생에게 &lsquo;반영됐어요&rsquo; 알림이 가요.</div>}
          {r.status === '반려' && <div className="notice gray small fade-in">신고한 수험생에게 이유와 함께 알림이 가요.</div>}
          <span className="xs muted">수험생 아이디는 가려서 보여 줘요. 신고와 처리 기록은 모두 남아요.</span>
        </div>
      </div>
    </div>
  );
}
