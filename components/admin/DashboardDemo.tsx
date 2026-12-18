import Link from 'next/link';

const kpis = [
  { lab: '청상 3급 수강생', num: '214', sub: '1년 차 무료·할인 포함' },
  { lab: '블로그 후기', num: '31편', sub: '후기 쿠폰 사용 26건' },
  { lab: '강의 완강률', num: '58%', sub: '6분 강의 기준' },
  { lab: '모의 퀴즈 평균', num: '71점', sub: '목표 80점' },
];

const gates = [
  { lab: '1년 차 수강생 300명', cur: 214, goal: 300, unit: '명' },
  { lab: '블로그 후기 50편', cur: 31, goal: 50, unit: '편' },
  { lab: '모의 퀴즈 평균 80점', cur: 71, goal: 80, unit: '점' },
];

const months = [
  { m: '1월', v: 12 }, { m: '2월', v: 30 }, { m: '3월', v: 41 }, { m: '4월', v: 58 }, { m: '5월', v: 47 }, { m: '6월', v: 26 },
];

export default function DashboardDemo() {
  const max = Math.max(...months.map((x) => x.v));
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">운영자 화면</div>
          <h1 className="page-title">대시보드</h1>
        </div>
        <span className="chip amber">모든 숫자는 출시 1년 차를 가정한 예시예요</span>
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
          <div className="row-between wrap"><h2 className="section-title">1년 차 목표</h2><span className="chip gray">1차 회의 기준</span></div>
          {gates.map((g) => (
            <div key={g.lab} className="stack" style={{ gap: 6 }}>
              <div className="row-between small"><span>{g.lab}</span><span className="bold">{g.cur}{g.unit} / {g.goal}{g.unit}</span></div>
              <div className="bar"><span style={{ width: Math.min(100, (g.cur / g.goal) * 100) + '%' }} /></div>
            </div>
          ))}
          <span className="xs muted">1년 차는 무료·할인으로 열고 후기를 모아요. 기준을 넘으면 정가로 바꾸고 교육행정직 교육학으로 넓혀요.</span>
        </div>
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">월별 신규 수강생 (명)</h2><span className="ex">예시</span></div>
          <div className="bars">
            {months.map((x, i) => (
              <div key={x.m} className={'b' + (i === months.length - 1 ? '' : ' dim')}>
                <span style={{ height: (x.v / max) * 100 + '%' }} />
                {x.m}
              </div>
            ))}
          </div>
          <span className="xs muted">선생님 사업자로 운영하고, 선생님 화면에서도 같은 숫자를 읽기 전용으로 봐요. 수익 배분 비율은 확인이 필요해요.</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">강의 제작 현황</h2><Link href="/admin/pipeline" className="small bold" style={{ color: 'var(--brand)' }}>제작 흐름 보기 →</Link></div>
          <div className="grid-3" style={{ gap: 10 }}>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">시범 공개</span><span style={{ fontSize: 22, fontWeight: 800 }}>1편</span></div>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">선생님 검수 대기</span><span style={{ fontSize: 22, fontWeight: 800, color: 'var(--amber)' }}>1편</span></div>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">교재 완성 대기</span><span style={{ fontSize: 22, fontWeight: 800 }}>6과목</span></div>
          </div>
          <span className="xs muted">순서: 기본서 + 기출 5년 → 요점 정리 교재 → 과목별 6분 강의. 첫 과목은 발달심리.</span>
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
