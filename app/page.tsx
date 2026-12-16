import Link from 'next/link';

const tour = [
  { href: '/study', who: '수험생', title: '오늘의 학습', desc: '이어 볼 강의, 오늘 복습할 카드, 시험까지 남은 날' },
  { href: '/lectures/play', who: '수험생', title: 'AI 복습 강의 재생', desc: '슬라이드와 음성, 중간 퀴즈, 끝나면 카드가 복습 목록에 추가' },
  { href: '/ask', who: '수험생', title: '교재 기반 AI 질문', desc: '답 밑에 교재 쪽수를 붙이고, 교재 밖 질문은 답하지 않음' },
  { href: '/essay', who: '수험생', title: '서술형 답안 첨삭', desc: '채점 기준표에 맞춰 빠진 개념을 짚어 줌' },
  { href: '/counsel', who: '수험생', title: '가상 내담자 상담 연습', desc: '임용 2차 대비, 응답마다 상담 기법 피드백' },
  { href: '/cards', who: '수험생', title: '암기카드 · 변별', desc: '간격 반복 카드와 Ellis vs Beck 비교' },
  { href: '/admin/pipeline', who: '관리자', title: '강의 자동 제작 7단계', desc: '교재 단원 → AI 대본 → 선생님 검수 → 음성 → 슬라이드 → 퀴즈·카드 → 게시' },
  { href: '/admin/reports', who: '관리자', title: '오류 신고 검수', desc: '수험생 신고를 보고 고친 뒤 신고자에게 알림' },
  { href: '/admin', who: '관리자', title: '대시보드', desc: '4월 판단 지표, 매출, 제작 현황' },
];

export default function Home() {
  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 20px 80px' }} className="stack-lg">
      <div className="stack" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 12 }}>
          <span className="brand-mark" style={{ width: 44, height: 44, fontSize: 19 }}>김</span>
          <div>
            <div className="eyebrow">김진구 전문상담 × AI 복습 강의</div>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>교재로 만드는 AI 복습 강의 사이트</h1>
          </div>
        </div>
        <p className="muted" style={{ maxWidth: 720 }}>
          실강을 대신하는 강의가 아니라, 선생님 교재를 바탕으로 만든 <b style={{ color: 'var(--ink)' }}>복습 강의</b>예요.
          선생님의 일은 촬영이 아니라 검수예요. 수험생 앱과 웹은 코드 하나로, 관리자 웹은 같은 서버를 써요.
        </p>
      </div>

      <div className="grid-2">
        <Link href="/study" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }}>
          <span className="xs" style={{ opacity: 0.8, fontWeight: 700 }}>수험생 앱 · 웹</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>수험생 화면 열기 →</span>
          <span className="small" style={{ opacity: 0.85 }}>강의, 암기카드, AI 질문, 답안 첨삭, 상담 연습, 이용권</span>
        </Link>
        <Link href="/admin" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#14302d', color: '#fff', borderColor: '#14302d' }}>
          <span className="xs" style={{ opacity: 0.8, fontWeight: 700 }}>관리자 웹 · 선생님 검수 · 운영</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>관리자 화면 열기 →</span>
          <span className="small" style={{ opacity: 0.85 }}>강의 자동 제작, 오류 신고 검수, 수강생·매출</span>
        </Link>
      </div>

      <div className="card stack">
        <div className="row-between wrap">
          <h2 className="section-title">미팅 시연 순서</h2>
          <span className="chip gray">약 10분</span>
        </div>
        <div className="stack" style={{ gap: 0 }}>
          {tour.map((t, i) => (
            <Link key={t.href} href={t.href} className="row" style={{ padding: '12px 4px', borderTop: i ? '1px solid var(--line-2)' : undefined, alignItems: 'flex-start' }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--brand-soft)', color: 'var(--brand)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>{i + 1}</span>
              <span style={{ flex: 1 }}>
                <span className="bold">{t.title}</span>
                <span className={'chip ' + (t.who === '관리자' ? 'blue' : '')} style={{ marginLeft: 8 }}>{t.who}</span>
                <div className="small muted">{t.desc}</div>
              </span>
              <span className="muted">→</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="notice gray small">
        이 화면은 미팅용 프로토타입이에요. 강의 대본과 답변은 형식을 보여 주는 예시이고, 실제 교재 문장을 옮긴 것이 아니에요.
        표시된 숫자는 모두 예시예요. 결제·로그인·AI 호출은 연결되어 있지 않아요.
      </div>
    </div>
  );
}
