import Link from 'next/link';
import ReviewToday from '@/components/ReviewToday';

const units = [
  { name: '심리측정 · 신뢰도와 타당도', rate: 48 },
  { name: '발달심리 · Erikson 심리사회적 발달', rate: 55 },
  { name: '상담이론 · 정신분석 방어기제', rate: 61 },
  { name: '학습이론 · 조작적 조건형성', rate: 74 },
  { name: '상담이론 · 인간중심', rate: 88 },
];

export default function Review() {
  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">AI 기능 4 · 간격 복습 · 섞어 복습</div>
        <h1 className="page-title">오늘 복습</h1>
      </div>
      <ReviewToday />
      <div className="stack app-hide" style={{ gap: 4 }}>
        <h2 className="section-title">정식 서비스에서 더해질 화면 <span className="ex">예시</span></h2>
        <span className="small muted">강의가 늘고 기출 문제가 들어오면 단원별 정답률로 약한 단원을 골라 강의와 카드를 묶어 추천해요. 아래 숫자는 예시예요.</span>
      </div>
      <div className="grid-2 app-hide">
        <div className="card stack">
          <div className="row-between"><span className="bold">단원별 정답률</span><span className="ex">예시</span></div>
          {units.map((u) => (
            <div key={u.name} className="stack" style={{ gap: 6 }}>
              <div className="row-between small"><span>{u.name}</span><span style={{ color: u.rate < 60 ? 'var(--red)' : 'var(--ink-3)', fontWeight: 600 }}>{u.rate}%</span></div>
              <div className="bar"><span style={{ width: u.rate + '%', background: u.rate < 60 ? '#d97757' : undefined }} /></div>
            </div>
          ))}
          <span className="xs muted">최근 2주 퀴즈와 카드 결과로 계산해요.</span>
        </div>
        <div className="card stack" style={{ borderColor: '#cfe4df' }}>
          <span className="chip" style={{ alignSelf: 'flex-start' }}>오늘 추천</span>
          <span style={{ fontSize: 20, fontWeight: 800 }}>강의 2편 + 카드 20장</span>
          <div className="stack" style={{ gap: 8 }}>
            <div className="row"><span className="chip gray">강의</span><span className="small">심리측정 04강 · 신뢰도의 종류 (6분)</span></div>
            <div className="row"><span className="chip gray">강의</span><span className="small">발달심리 04강 · Erikson 심리사회적 발달 (6분)</span></div>
            <div className="row"><span className="chip gray">카드</span><span className="small">신뢰도·타당도 12장, Erikson 8장</span></div>
          </div>
          <div className="notice small"><b>추천 이유</b> · 두 단원의 정답률이 60%보다 낮고, 지난주에 틀린 카드가 다시 틀렸어요.</div>
          <div className="row wrap">
            <Link href="/lectures" className="btn primary">강의부터 시작</Link>
            <Link href="/cards" className="btn">카드부터</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
