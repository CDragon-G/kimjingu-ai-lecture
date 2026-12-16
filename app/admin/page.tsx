import Link from 'next/link';

const kpis = [
  { lab: '가입 수험생', num: '412', sub: '이번 주 +38' },
  { lab: '유료 이용권', num: '57', sub: '결제 전환 13.8%' },
  { lab: '이번 달 순매출', num: '412만 원', sub: '수수료 뺀 금액' },
  { lab: '7일 재방문', num: '46%', sub: '지난주 41%' },
];

const gates = [
  { lab: '무료 수강 100명', cur: 84, goal: 100, unit: '명' },
  { lab: '완강률 50%', cur: 43, goal: 50, unit: '%' },
  { lab: '사전 예약 30명', cur: 19, goal: 30, unit: '명' },
];

const months = [
  { m: '3월', v: 18 }, { m: '4월', v: 42 }, { m: '5월', v: 55 }, { m: '6월', v: 61 }, { m: '7월', v: 70 }, { m: '8월', v: 96 },
];

export default function AdminHome() {
  const max = Math.max(...months.map((x) => x.v));
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">운영자 화면</div>
          <h1 className="page-title">대시보드</h1>
        </div>
        <span className="chip amber">모든 숫자는 예시예요</span>
      </div>

      <div className="grid-4">
        {kpis.map((k) => (
          <div key={k.lab} className="card kpi stack" style={{ gap: 2 }}>
            <span className="lab">{k.lab}</span>
            <span className="num">{k.num}</span>
            <span className="xs muted">{k.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card stack">
          <div className="row-between wrap"><h2 className="section-title">4월 초 확장 판단 지표</h2><span className="chip gray">기획서 기준</span></div>
          {gates.map((g) => (
            <div key={g.lab} className="stack" style={{ gap: 6 }}>
              <div className="row-between small"><span>{g.lab}</span><span className="bold">{g.cur}{g.unit} / {g.goal}{g.unit}</span></div>
              <div className="bar"><span style={{ width: Math.min(100, (g.cur / g.goal) * 100) + '%' }} /></div>
            </div>
          ))}
          <span className="xs muted">세 기준을 넘으면 청소년상담사 3급 전 과목으로 키우고, 못 미치면 암기카드에 집중해요.</span>
        </div>
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">월별 순매출 (만 원)</h2><span className="ex">예시</span></div>
          <div className="bars">
            {months.map((x, i) => (
              <div key={x.m} className={'b' + (i === months.length - 1 ? '' : ' dim')}>
                <span style={{ height: (x.v / max) * 100 + '%' }} />
                {x.m}
              </div>
            ))}
          </div>
          <span className="xs muted">정산은 분기별, 선생님 화면에서도 같은 숫자를 읽기 전용으로 봐요.</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">강의 제작 현황</h2><Link href="/admin/pipeline" className="small bold" style={{ color: 'var(--brand)' }}>제작 흐름 보기 →</Link></div>
          <div className="grid-3" style={{ gap: 10 }}>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">공개</span><span style={{ fontSize: 22, fontWeight: 800 }}>3편</span></div>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">선생님 검수 대기</span><span style={{ fontSize: 22, fontWeight: 800, color: 'var(--amber)' }}>2편</span></div>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">대본 생성 전</span><span style={{ fontSize: 22, fontWeight: 800 }}>25편</span></div>
          </div>
          <span className="xs muted">시범 목표: 상담이론 30편</span>
        </div>
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">확인할 일</h2><Link href="/admin/reports" className="small bold" style={{ color: 'var(--brand)' }}>오류 신고 →</Link></div>
          <div className="row-between small"><span>새 오류 신고</span><span className="chip red">3건</span></div>
          <div className="row-between small"><span>AI 답변 &lsquo;싫어요&rsquo; 모음</span><span className="chip amber">5건</span></div>
          <div className="row-between small"><span>환불 요청</span><span className="chip gray">1건</span></div>
          <div className="row-between small"><span>AI 사용 비용 (이번 달)</span><span>4.2만 원 / 상한 10만 원</span></div>
        </div>
      </div>
    </div>
  );
}
