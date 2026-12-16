'use client';
import { useState } from 'react';

const plans = [
  { name: '청소년상담사 3급 전 과목', price: '99,000원', desc: '7과목 AI 복습 강의, 퀴즈, 카드 · 필기 시험일까지', badge: '추천' },
  { name: '청소년상담사 단과', price: '29,000원', desc: '원하는 과목 하나 · 필기 시험일까지' },
  { name: '임용 복습 · 암기카드 연 이용권', price: '39,000원', desc: '전공 카드와 변별 묶음, AI 질문하기 · 1년' },
];

export default function Plans() {
  const [sel, setSel] = useState(0);
  const [modal, setModal] = useState(false);
  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">수험생 웹에서만 결제</div>
        <h1 className="page-title">이용권</h1>
      </div>
      <div className="notice small">
        이용권은 웹에서 결제해요. 앱에서는 가격표나 결제 버튼 없이, 로그인하면 산 이용권이 그대로 열려요. 가격은 기획서의 원안 예시예요.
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
      <div className="card stack" style={{ maxWidth: 560 }}>
        <span className="bold">결제하기</span>
        <div className="row-between small"><span className="muted">선택한 이용권</span><span>{plans[sel].name}</span></div>
        <div className="row-between small"><span className="muted">수강생 인증 코드</span><span className="chip green">인증됨 · 20% 할인 <span className="ex">예시</span></span></div>
        <div className="divider" />
        <div className="row"><input className="input" placeholder="쿠폰 코드" /><button className="btn">적용</button></div>
        <button className="btn primary block" onClick={() => setModal(true)}>토스페이먼츠로 결제</button>
        <span className="xs muted">무료: 상담이론 1과목 · 환불 요청과 영수증은 내 이용권에서</span>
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
