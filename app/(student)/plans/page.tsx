'use client';
import { useState } from 'react';

const plans = [
  { name: '런칭 · 베타', price: '99,000원', desc: '6과목 AI 요점 강의, 퀴즈, 암기카드 · 1년 차 후기 작성 조건 할인', badge: '1년 차' },
  { name: '표준', price: '199,000원', desc: '6과목 강의·퀴즈·카드 + 요점 정리 교재 PDF + 교재 기반 AI 질문 · 필기 시험일까지', badge: '추천' },
  { name: '합격 보장형', price: '299,000원', desc: '표준 전부 + 2차 AI 면접 연습 · 필기 합격 시 일부 환급(조건은 협의)' },
];

const extra = { name: '전문상담교사 임용 암기카드', price: '가격 미정', desc: '선생님 기본서로 먼저 만드는 보조 상품 · 가격은 창용 선생님이 정해요' };

export default function Plans() {
  const [sel, setSel] = useState(1);
  const [modal, setModal] = useState(false);
  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">청소년상담사 3급 · 웹에서만 결제</div>
        <h1 className="page-title">이용권</h1>
      </div>
      <div className="notice small">
        가격은 청상 강의 사이트 비교(종합반 28만~48만 원)를 바탕으로 한 제안안이에요. 선생님과 확정하기 전 예시이고, 1년 차에는 무료 또는 할인으로 열고 블로그 후기를 모을 계획이에요.
      </div>
      <div className="grid-3">
        {plans.map((p, i) => (
          <button key={p.name} onClick={() => setSel(i)} className="card stack" style={{ textAlign: 'left', borderColor: sel === i ? 'var(--brand)' : undefined, boxShadow: sel === i ? '0 0 0 3px rgba(15,95,89,0.15)' : undefined }}>
            <div className="row-between"><span className="bold">{p.name}</span>{p.badge && <span className="chip">{p.badge}</span>}</div>
            <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--brand)' }}>{p.price}</span>
            <span className="small muted">{p.desc}</span>
          </button>
        ))}
      </div>
      <div className="card row-between wrap" style={{ background: 'var(--bg)' }}>
        <span className="stack" style={{ gap: 2 }}><span className="bold">{extra.name} <span className="chip gray">보조</span></span><span className="small muted">{extra.desc}</span></span>
        <span className="bold muted">{extra.price}</span>
      </div>
      <div className="card stack" style={{ maxWidth: 560 }}>
        <span className="bold">결제하기</span>
        <div className="row-between small"><span className="muted">선택한 이용권</span><span>{plans[sel].name} · {plans[sel].price}</span></div>
        <div className="row-between small"><span className="muted">할인</span><span className="chip green">블로그 후기 쿠폰 · 예시</span></div>
        <div className="divider" />
        <div className="row"><input className="input" placeholder="쿠폰 코드" /><button className="btn">적용</button></div>
        <button className="btn primary block" onClick={() => setModal(true)}>토스페이먼츠로 결제</button>
        <span className="xs muted">무료 체험: 발달심리 01강 · 환불 요청과 영수증은 내 이용권에서</span>
      </div>
      {modal && (
        <div className="modal-back" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <span className="bold" style={{ fontSize: 17 }}>프로토타입이라 결제가 동작하지 않아요</span>
            <span className="small muted">실제 서비스에서는 이 버튼이 결제 창을 열고, 결제가 끝나면 앱과 웹에서 바로 이용권이 열려요.</span>
            <button className="btn primary" onClick={() => setModal(false)}>확인</button>
          </div>
        </div>
      )}
    </div>
  );
}
