'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import DashboardDemo from '@/components/admin/DashboardDemo';
import { adminStats, errText, lectureIndex, type Stats } from '@/lib/admin';

export default function AdminHome() {
  const { on } = useAccount();
  return on ? <DashboardLive /> : <DashboardDemo />;
}

function DashboardLive() {
  const { profile } = useAccount();
  const [st, setSt] = useState<Stats | null>(null);
  const [files, setFiles] = useState(0);
  const [err, setErr] = useState('');
  useEffect(() => {
    adminStats().then(setSt).catch((e) => setErr(errText(e)));
    lectureIndex().then((l) => setFiles(l.length));
  }, []);
  const L = st?.lectures || {};
  const kpis = st
    ? [
        { lab: '가입 수강생', num: st.members + '명', sub: '최근 7일 신규 ' + st.new7 + '명' },
        { lab: '이용권 사용 중', num: st.paid + '명', sub: '무료 제외, 기간 안' },
        { lab: '최근 7일 학습', num: st.active7 + '명', sub: '진도·복습 기록 기준' },
        { lab: '처리할 오류 신고', num: st.reports_open + '건', sub: '새 신고와 고치는 중' },
      ]
    : [];
  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">운영자 화면</div>
        <h1 className="page-title">대시보드</h1>
      </div>
      {err && <div className="notice red small">{err}</div>}
      {!st && !err && <div className="card small muted">숫자를 불러오고 있어요…</div>}
      {st && (
        <div className="grid-4">
          {kpis.map((k) => (
            <div key={k.lab} className="card kpi stack" style={{ gap: 2 }}>
              <span className="lab">{k.lab}</span>
              <span className="num">{k.num}</span>
              <span className="xs muted">{k.sub}</span>
            </div>
          ))}
        </div>
      )}
      <div className="grid-2">
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">강의 검수 · 공개</h2><Link href="/admin/lectures" className="small bold" style={{ color: 'var(--brand)' }}>강의 관리 →</Link></div>
          <div className="grid-3" style={{ gap: 10 }}>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">강의 파일</span><span style={{ fontSize: 22, fontWeight: 800 }}>{files}편</span></div>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">검수 완료</span><span style={{ fontSize: 22, fontWeight: 800 }}>{L.approved || 0}편</span></div>
            <div className="card flat stack" style={{ gap: 0, padding: 14 }}><span className="xs muted">수강생에게 공개</span><span style={{ fontSize: 22, fontWeight: 800, color: 'var(--brand)' }}>{L.published || 0}편</span></div>
          </div>
          <span className="xs muted">강의를 한 편이라도 등록하면, 수강생에게는 &lsquo;공개&rsquo;로 표시한 강의만 열려요. 등록 전에는 지금처럼 모든 시범 강의가 보여요.</span>
        </div>
        <div className="card stack">
          <div className="row-between"><h2 className="section-title">바로 가기</h2></div>
          <Link href="/admin/reports" className="row-between small"><span>오류 신고 처리</span><span className={'chip ' + ((st?.reports_open || 0) > 0 ? 'red' : 'gray')}>{st?.reports_open ?? '-'}건</span></Link>
          {profile?.role === 'admin' && <Link href="/admin/members" className="row-between small"><span>수강생 · 이용권</span><span className="chip gray">{st ? st.members + st.staff : '-'}명</span></Link>}
          <div className="row-between small"><span>매출 · 정산</span><span className="chip gray">결제 연결 뒤</span></div>
          <span className="xs muted">매출 숫자는 결제를 붙인 뒤에 이 화면에 나와요. 지금은 이용권을 관리자가 직접 지급해요.</span>
        </div>
      </div>
    </div>
  );
}
