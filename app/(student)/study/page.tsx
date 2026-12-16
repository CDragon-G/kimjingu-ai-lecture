import Link from 'next/link';

const subjects = [
  { name: '상담이론', pct: 62 },
  { name: '발달심리', pct: 41 },
  { name: '심리측정 및 평가', pct: 28 },
  { name: '집단상담의 기초', pct: 15 },
  { name: '학습이론', pct: 9 },
];

export default function StudyHome() {
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">청소년상담사 3급 · 2027년 필기 준비</div>
          <h1 className="page-title">오늘의 학습</h1>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <span className="chip amber">필기까지 D-284 <span className="ex" style={{ marginLeft: 2 }}>예시</span></span>
          <span className="chip">수강생 인증 완료</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card stack" style={{ background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }}>
          <span className="small" style={{ opacity: 0.85 }}>이어 보기 · 상담이론 03강</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>인간중심 상담: 상담자의 세 가지 태도</span>
          <div className="bar" style={{ background: 'rgba(255,255,255,0.25)' }}><span style={{ width: '45%', background: '#7fd1c5' }} /></div>
          <span className="small" style={{ opacity: 0.85 }}>6분 중 2분 40초까지 들었어요</span>
          <Link href="/lectures/play" className="btn" style={{ background: '#fff', color: 'var(--brand)', borderColor: '#fff' }}>이어서 듣기</Link>
        </div>
        <div className="card stack">
          <span className="small muted">오늘 복습할 카드</span>
          <span style={{ fontSize: 34, fontWeight: 800 }}>42장 <span className="ex">예시</span></span>
          <span className="small muted">간격 반복으로 오늘 잊기 쉬운 카드만 골랐어요. 어제 틀린 카드 7장이 포함돼요.</span>
          <Link href="/cards" className="btn primary">카드 복습 시작</Link>
        </div>
      </div>

      <div className="card stack" style={{ borderColor: '#cfe4df', background: '#f4faf8' }}>
        <div className="row-between wrap">
          <div className="row"><span className="chip">AI 추천</span><span className="bold">약점 맞춤 묶음</span></div>
          <Link href="/review" className="small bold" style={{ color: 'var(--brand)' }}>왜 이걸 추천했나요? →</Link>
        </div>
        <p className="small">최근 퀴즈에서 <b>심리측정 및 평가 · 신뢰도와 타당도</b> 정답률이 낮았어요. 오늘은 <b>강의 2편 + 카드 20장</b>을 추천해요.</p>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <h2 className="section-title">과목별 진도</h2>
          {subjects.map((s) => (
            <div key={s.name} className="stack" style={{ gap: 6 }}>
              <div className="row-between small"><span>{s.name}</span><span className="muted">{s.pct}% <span className="ex">예시</span></span></div>
              <div className="bar"><span style={{ width: s.pct + '%' }} /></div>
            </div>
          ))}
        </div>
        <div className="stack">
          <div className="card stack">
            <h2 className="section-title">AI 도우미</h2>
            <Link href="/ask" className="row-between" style={{ padding: '6px 0' }}><span><b>교재 기반 AI 질문</b><div className="xs muted">답에 교재 쪽수를 붙여 드려요</div></span><span className="muted">→</span></Link>
            <div className="divider" />
            <Link href="/essay" className="row-between" style={{ padding: '6px 0' }}><span><b>서술형 답안 첨삭</b><div className="xs muted">채점 기준표로 빠진 개념 확인</div></span><span className="muted">→</span></Link>
            <div className="divider" />
            <Link href="/counsel" className="row-between" style={{ padding: '6px 0' }}><span><b>가상 내담자 상담 연습</b><div className="xs muted">임용 2차 대비 · 연습용 가상 사례</div></span><span className="muted">→</span></Link>
          </div>
          <div className="card stack" style={{ gap: 6 }}>
            <span className="bold">공지</span>
            <span className="small muted">상담이론 04강(합리정서행동치료)이 선생님 검수를 거쳐 곧 열려요.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
