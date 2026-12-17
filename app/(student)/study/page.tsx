import Link from 'next/link';

// 청소년상담사 3급 필기: 필수 5과목 + 선택 1과목, 과목별 25문항
const subjects = [
  { name: '발달심리', pct: 12, note: '시범 강의 1편' },
  { name: '집단상담의 기초', pct: 0, note: '제작 예정' },
  { name: '심리측정 및 평가', pct: 0, note: '제작 예정' },
  { name: '상담이론', pct: 0, note: '제작 예정' },
  { name: '학습이론', pct: 0, note: '제작 예정' },
  { name: '선택: 청소년이해론 또는 청소년수련활동론', pct: 0, note: '제작 예정' },
];

export default function StudyHome() {
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">청소년상담사 3급 · 요점 정리 과정 · 목표 80점</div>
          <h1 className="page-title">오늘의 학습</h1>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <span className="chip amber">필기까지 D-284 <span className="ex" style={{ marginLeft: 2 }}>예시</span></span>
          <span className="chip">수강생 인증 완료</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card stack" style={{ background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }}>
          <span className="small" style={{ opacity: 0.85 }}>시범 강의 · 발달심리 01강</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>발달의 원리: 시험에 나오는 7가지</span>
          <div className="bar" style={{ background: 'rgba(255,255,255,0.25)' }}><span style={{ width: '0%', background: '#7fd1c5' }} /></div>
          <span className="small" style={{ opacity: 0.85 }}>약 5~6분 · 칠판 판서 강의 · 장면별 확인 문제 6개</span>
          <Link href="/lectures/play" className="btn" style={{ background: '#fff', color: 'var(--brand)', borderColor: '#fff' }}>지금 들어 보기</Link>
        </div>
        <div className="card stack">
          <span className="small muted">오늘 복습할 카드</span>
          <span style={{ fontSize: 34, fontWeight: 800 }}>9장 <span className="ex">예시</span></span>
          <span className="small muted">발달의 원리 카드예요. 간격 반복으로 잊기 쉬운 카드부터 다시 보여 줘요.</span>
          <Link href="/cards" className="btn primary">카드 복습 시작</Link>
        </div>
      </div>

      <div className="card stack" style={{ borderColor: '#cfe4df', background: '#f4faf8' }}>
        <div className="row-between wrap">
          <div className="row"><span className="chip">AI 추천</span><span className="bold">약점 맞춤 묶음</span></div>
          <Link href="/review" className="small bold" style={{ color: 'var(--brand)' }}>왜 이걸 추천했나요? →</Link>
        </div>
        <p className="small">강의 속 퀴즈에서 <b>두미 방향과 근원 방향</b>을 헷갈렸다면, 그 부분 1분 요약과 카드 4장을 다시 보여 줘요.</p>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <h2 className="section-title">과목별 진도</h2>
          <span className="xs muted">필기는 6과목(필수 5 + 선택 1), 과목마다 25문항이에요. 과목당 40점 이상, 평균 60점 이상이면 합격이에요.</span>
          {subjects.map((s) => (
            <div key={s.name} className="stack" style={{ gap: 6 }}>
              <div className="row-between small"><span>{s.name}</span><span className="muted">{s.note} · {s.pct}%</span></div>
              <div className="bar"><span style={{ width: s.pct + '%' }} /></div>
            </div>
          ))}
        </div>
        <div className="stack">
          <div className="card stack">
            <h2 className="section-title">AI 도우미</h2>
            <Link href="/ask" className="row-between" style={{ padding: '6px 0' }}><span><b>교재 기반 AI 질문</b><div className="xs muted">답에 교재 쪽수를 붙여 드려요</div></span><span className="muted">→</span></Link>
            <div className="divider" />
            <Link href="/counsel" className="row-between" style={{ padding: '6px 0' }}><span><b>2차 면접 연습</b><div className="xs muted">필기 합격 뒤 · 가상 내담자 사례</div></span><span className="muted">→</span></Link>
            <div className="divider" />
            <Link href="/cards/imyong" className="row-between" style={{ padding: '6px 0' }}><span><b>임용 암기카드</b><div className="xs muted">보조 메뉴 · 선생님 기본서로 먼저 출시</div></span><span className="muted">→</span></Link>
          </div>
          <div className="card stack" style={{ gap: 6 }}>
            <span className="bold">공지</span>
            <span className="small muted">지금 강의 내용은 틀을 보여 주는 초안이에요. 선생님 기본서와 기출 5년 치를 받으면 요점 정리 교재부터 만들고, 강의를 그 교재에 맞춰 다시 만들어요.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
