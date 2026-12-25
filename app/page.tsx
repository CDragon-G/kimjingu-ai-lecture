import Link from 'next/link';
import NativeHubRedirect from '@/components/NativeHubRedirect';

const tour = [
  { href: '/lectures/play', who: '수험생', title: '시범 강의: 발달의 원리', desc: '칠판 판서 AI 강의. 장면별 확인 문제, 틀린 개념만 다시 보는 복습, 뒤집는 카드, 진도·노트 저장' },
  { href: '/lectures', who: '수험생', title: 'AI 강의 목록', desc: '청소년상담사 3급 6과목(필수 5 + 선택 1), 과목마다 기출 5년 치 요점 정리' },
  { href: '/study', who: '수험생', title: '오늘의 학습', desc: '이어 들을 강의, 오늘 복습할 카드, 2~3개월 완주 계획' },
  { href: '/study/confidence/', who: '수험생', title: '확신도 점검', desc: '확신한 오답부터 강의 장면으로 돌아가 다시 풀기' },
  { href: '/cards/imyong/', who: '수험생', title: '임용 암기카드', desc: '놓친 표현을 모아 첫 묶음 무료 복습 · 신규 구독 준비 중' },
  { href: '/cards', who: '수험생', title: '암기카드', desc: '강의를 다 들으면 그 강의 카드가 복습 목록에 들어감' },
  { href: '/ask', who: '수험생', title: '교재 기반 AI 질문', desc: '답 밑에 교재 쪽수를 붙이고, 교재 밖 질문은 답하지 않음' },
  { href: '/plans', who: '수험생', title: '이용권', desc: '9.9만 · 19.9만 · 29.9만 원 세 가지 안 (가격 조사 반영)' },
  { href: '/admin/pipeline', who: '관리자', title: '강의 자동 제작', desc: '요점 정리 교재 → AI 대본 → 선생님 검수 → 음성 → 화면 → 퀴즈·카드 → 게시' },
  { href: '/admin', who: '관리자', title: '대시보드', desc: '출시까지 일정, 1년 차 무료·할인 수강생과 후기, 매출' },
];

const plan = [
  { when: '지금', what: '임용 암기카드 12장과 개인별 집중 복습 운영' },
  { when: '2027년', what: '청소년상담사 3급 요점 정리 교재: 기본서 + 기출 5년 치' },
  { when: '교재 1과목 완성 뒤', what: '그 과목으로 시범 강의를 만들어 둘이서 먼저 확인' },
  { when: '2027년 말', what: '출시. 1년 차는 무료나 할인으로 열고 블로그 후기를 받음' },
  { when: '그다음', what: '교육행정직 교육학, 병원용 심리검사·행동활성화 앱' },
];

export default function Home() {
  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 20px 80px' }} className="stack-lg hub-page">
      <NativeHubRedirect />
      <div className="stack" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 12 }}>
          <span className="brand-mark" style={{ width: 44, height: 44, fontSize: 15 }}>우연</span>
          <div>
            <div className="eyebrow">김진구 × AI 강의 · 1차 회의(12/16) 반영</div>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>청소년상담사 3급, AI가 강의하는 요점 정리 과정</h1>
          </div>
        </div>
        <p className="muted" style={{ maxWidth: 740 }}>
          기존 강의 사이트와 같은 구조인데 <b style={{ color: 'var(--ink)' }}>강사가 AI</b>예요. 두꺼운 기본서 대신 기본서와 기출 5년 치로 만든
          얇은 요점 정리로, <b style={{ color: 'var(--ink)' }}>80점 이상 · 2~3개월 완주</b>를 목표로 해요. 모든 강의는 김진구 선생님이 검수한 뒤에만 열려요.
        </p>
      </div>

      <Link href="/lectures/play" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, background: '#101816', color: '#fff', borderColor: '#101816' }}>
        <span className="xs" style={{ opacity: 0.8, fontWeight: 700, color: 'var(--brand-2)' }}>새로 만든 시범 강의 · 발달심리 01강</span>
        <span style={{ fontSize: 24, fontWeight: 800 }}>발달의 원리: 시험에 나오는 7가지 ▶</span>
        <span className="small" style={{ opacity: 0.85 }}>목소리만 나오는 버전이에요. 재생을 누르면 브라우저 음성이 읽고, 핵심어에 밑줄이 그어져요. 선생님 기본서가 오기 전에 일반 발달심리 지식으로 만든 초안이에요.</span>
      </Link>

      <div className="grid-2">
        <Link href="/study" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }}>
          <span className="xs" style={{ opacity: 0.8, fontWeight: 700 }}>수험생 앱 · 웹</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>수험생 화면 열기 →</span>
          <span className="small" style={{ opacity: 0.85 }}>AI 강의, 암기카드, AI 질문, 2차 면접 연습, 이용권 · 임용 암기카드는 보조 메뉴</span>
        </Link>
        <Link href="/admin" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#14302d', color: '#fff', borderColor: '#14302d' }}>
          <span className="xs" style={{ opacity: 0.8, fontWeight: 700 }}>관리자 웹 · 선생님 검수 · 운영</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>관리자 화면 열기 →</span>
          <span className="small" style={{ opacity: 0.85 }}>강의 자동 제작, 오류 신고 검수, 수강생·매출</span>
        </Link>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <div className="row-between wrap">
            <h2 className="section-title">시연 순서</h2>
            <span className="chip gray">약 10분</span>
          </div>
          <div className="stack" style={{ gap: 0 }}>
            {tour.map((t, i) => (
              <Link key={t.href} href={t.href} className="row" style={{ padding: '11px 4px', borderTop: i ? '1px solid var(--line-2)' : undefined, alignItems: 'flex-start' }}>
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
        <div className="card stack">
          <h2 className="section-title">회의에서 정한 순서</h2>
          {plan.map((p, i) => (
            <div key={p.when} className="row" style={{ alignItems: 'flex-start', padding: '8px 0', borderTop: i ? '1px solid var(--line-2)' : undefined }}>
              <span className="chip" style={{ minWidth: 104, justifyContent: 'center' }}>{p.when}</span>
              <span className="small" style={{ flex: 1 }}>{p.what}</span>
            </div>
          ))}
          <span className="xs muted">운영은 선생님 사업자로 하고, 잘되면 안정될 때까지 창용 선생님이 운영을 맡아요. 수익 배분은 아직 확인이 필요해요.</span>
        </div>
      </div>

      <div className="notice gray small">
        이 화면은 미팅용 프로토타입이에요. 시범 강의 내용은 기본서 반영 전 초안이고, 다른 강의 제목과 숫자는 모두 예시예요.
        결제·로그인·AI 호출은 연결되어 있지 않아요.
      </div>
    </div>
  );
}
