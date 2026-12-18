const members = [
  { id: 'k***23', plan: '표준 19.9만', since: '3월 4일', prog: 72, last: '오늘', code: true },
  { id: 'm***ok', plan: '임용 암기카드', since: '3월 9일', prog: 41, last: '어제', code: true },
  { id: 'j***98', plan: '무료(발달심리 01강)', since: '3월 15일', prog: 88, last: '오늘', code: false },
  { id: 's***na', plan: '런칭 9.9만', since: '3월 20일', prog: 23, last: '5일 전', code: false },
  { id: 'h***01', plan: '합격 보장형 29.9만', since: '3월 22일', prog: 56, last: '2일 전', code: true },
];

const sales = [
  { name: '청상 3급 런칭 · 9.9만', count: 42, amount: '416만 원' },
  { name: '청상 3급 표준 · 19.9만', count: 18, amount: '358만 원' },
  { name: '청상 3급 합격 보장형 · 29.9만', count: 5, amount: '150만 원' },
  { name: '임용 암기카드 (가격 미정)', count: 0, amount: '-' },
];

export default function MembersDemo() {
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">운영자 화면</div>
          <h1 className="page-title">수강생 · 매출</h1>
        </div>
        <span className="chip amber">회원과 금액은 모두 예시예요</span>
      </div>
      <div className="grid-3">
        <div className="card kpi stack" style={{ gap: 2 }}><span className="lab">이번 분기 순매출</span><span className="num">400만 원</span><span className="xs muted">결제 수수료 뺀 금액</span></div>
        <div className="card kpi stack" style={{ gap: 2 }}><span className="lab">수강생 인증 코드 사용</span><span className="num">63%</span><span className="xs muted">유료 결제자 중</span></div>
        <div className="card kpi stack" style={{ gap: 2 }}><span className="lab">평균 완강률</span><span className="num">43%</span><span className="xs muted">시작한 강의 기준</span></div>
      </div>
      <div className="card stack">
        <h2 className="section-title">이용권별 판매</h2>
        <table className="tbl">
          <thead><tr><th>이용권</th><th>판매</th><th>순매출</th></tr></thead>
          <tbody>{sales.map((s) => <tr key={s.name}><td>{s.name}</td><td>{s.count}건</td><td className="bold">{s.amount}</td></tr>)}</tbody>
        </table>
        <span className="xs muted">정산: 순매출에서 먼저 회수할 비용을 뺀 뒤 계약에서 정한 비율로 나눠요. 선생님 화면에서도 같은 표를 읽기 전용으로 봐요.</span>
      </div>
      <div className="card stack">
        <div className="row-between wrap"><h2 className="section-title">수강생</h2><input className="input" placeholder="아이디 검색" style={{ maxWidth: 220, padding: '8px 12px' }} /></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl" style={{ minWidth: 560 }}>
            <thead><tr><th>회원</th><th>이용권</th><th>가입</th><th>진도</th><th>최근 접속</th><th>인증 코드</th></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="bold">{m.id}</td><td>{m.plan}</td><td className="muted">{m.since}</td>
                  <td style={{ minWidth: 110 }}><div className="bar"><span style={{ width: m.prog + '%' }} /></div><span className="xs muted">{m.prog}%</span></td>
                  <td className="muted">{m.last}</td>
                  <td>{m.code ? <span className="chip green">사용</span> : <span className="chip gray">없음</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <span className="xs muted">이용권 지급·연장, 쿠폰 발급, 환불 처리는 회원을 누르면 열리는 화면에서 해요(이 프로토타입에는 없어요).</span>
      </div>
    </div>
  );
}
