'use client';
import { useEffect, useState } from 'react';
import ImyongCardsLink from '@/components/ImyongCardsLink';
import { isNativeApp } from '@/lib/backend';
import { useAccount } from '@/components/AccountProvider';

// 1년 차(2026-12-19 창용 님 결정): 결제 없이 열고, 이용권은 관리자 화면에서 드려요.
// 나중에 결제를 붙일 때도 웹에서만 받아요. 앱 안에는 가격·결제 안내를 두지 않아요(앱 스토어 규칙).
const plans = [
  { name: '런칭 · 베타', price: '99,000원', desc: '6과목 AI 요점 강의, 퀴즈, 암기카드 · 1년 차 후기 작성 조건 할인', badge: '1년 차' },
  { name: '표준', price: '199,000원', desc: '6과목 강의·퀴즈·카드 + 요점 정리 교재 PDF + 교재 기반 AI 질문 · 필기 시험일까지', badge: '추천' },
  { name: '합격 보장형', price: '299,000원', desc: '표준 전부 + 2차 AI 면접 연습 · 필기 합격 시 일부 환급(조건은 협의)' },
];
const PLAN_NAME: Record<string, string> = { free: '무료 체험', beta: '런칭 · 베타', standard: '표준', premium: '합격 보장형', 'imyong-cards': '임용 암기카드' };

function MyPlan() {
  const { on, session, profile } = useAccount();
  const until = profile?.plan_until ? new Date(profile.plan_until).toLocaleDateString('ko-KR') : null;
  return (
    <div className="card stack" style={{ maxWidth: 560 }}>
      <span className="bold">내 이용권</span>
      {!on || !session ? (
        <span className="small muted">로그인하면 내 이용권을 볼 수 있어요.</span>
      ) : (
        <span className="small">
          {profile ? PLAN_NAME[profile.plan] || profile.plan : '불러오는 중…'}
          {until ? ' · ' + until + '까지' : ''}
        </span>
      )}
    </div>
  );
}

export default function Plans() {
  const [inApp, setInApp] = useState(false);
  useEffect(() => { setInApp(isNativeApp()); }, []);

  if (inApp) {
    return (
      <div className="stack-lg">
        <div>
          <div className="eyebrow">내 계정</div>
          <h1 className="page-title">이용권</h1>
        </div>
        <MyPlan />
        <ImyongCardsLink />
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">청소년상담사 3급</div>
        <h1 className="page-title">이용권</h1>
      </div>
      <div className="notice">
        <span className="bold">1년 차는 결제 없이 열어요.</span> 로그인하면 강의를 들을 수 있고, 이용권은 운영자가 계정에 넣어 드려요.
        아래 가격은 정식 판매 때 쓸 예정 가격이에요.
      </div>
      <MyPlan />
      <div className="grid-3">
        {plans.map((p) => (
          <div key={p.name} className="card stack">
            <div className="row-between"><span className="bold">{p.name}</span>{p.badge && <span className="chip">{p.badge}</span>}</div>
            <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--muted)' }}>{p.price}</span>
            <span className="xs muted">예정 가격</span>
            <span className="small muted">{p.desc}</span>
          </div>
        ))}
      </div>
      <ImyongCardsLink />
    </div>
  );
}
