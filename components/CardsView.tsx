'use client';
import { useState } from 'react';
import ImyongCardsLink from '@/components/ImyongCardsLink';
import GuideVideo from '@/components/GuideVideo';

const cheongCards = [
  { tag: '발달심리 · 발달의 원리', q: '두미 방향이란?', a: '머리에서 발 쪽으로 발달이 진행됨. 예: 목 가누기 → 앉기 → 걷기' },
  { tag: '발달심리 · 발달의 원리', q: '근원 방향이란?', a: '몸 중심에서 말초(손끝·발끝)로 진행됨. 예: 팔 전체 → 손 → 손가락' },
  { tag: '발달심리 · 발달의 원리', q: '발달 속도는 일정한가?', a: '아니다. 연속적이지만 속도는 시기마다 다르다(영아기·사춘기 급성장)' },
  { tag: '발달심리 · 발달의 원리', q: '순서와 속도 중 보편적인 것은?', a: '순서는 보편적, 속도와 도달 수준은 개인차가 있다' },
  { tag: '발달심리 · 발달의 원리', q: '분화와 통합의 순서와 뜻', a: '분화(전체적 반응이 세분화) 다음 통합(세분화된 기능이 다시 협응)' },
  { tag: '발달심리 · 발달의 원리', q: '성숙과 학습의 차이', a: '성숙: 유전적 계획에 따른 변화 / 학습: 경험과 연습에 따른 변화' },
  { tag: '발달심리 · 발달의 원리', q: '결정적 시기란?', a: '특정 능력이 가장 잘 발달하는 시기. 놓치면 회복이 어렵다. 예: 로렌츠의 각인' },
  { tag: '발달심리 · 발달의 원리', q: '발달 영역 간 상호관련성', a: '신체·인지·정서·사회성 발달이 서로 영향을 주고받는다' },
  { tag: '발달심리 · 발달의 원리', q: '발달의 뜻', a: '수정부터 죽을 때까지의 체계적·연속적 변화. 상승적 변화와 하강적 변화(노년기)를 모두 포함' },
];

const imyongCards = [
  { tag: '상담이론 · 인간중심', q: 'Rogers가 말한 상담자의 세 가지 태도는?', a: '일치성(진실성), 무조건적 긍정적 존중, 공감적 이해' },
  { tag: '상담이론 · REBT', q: 'Ellis REBT의 ABCDE에서 D는?', a: '논박(Disputing): 비합리적 신념을 논리적·경험적·실용적으로 따져 묻는 과정' },
  { tag: '상담이론 · 인지치료', q: 'Beck 인지치료에서 자동적 사고란?', a: '특정 상황에서 저절로 떠오르는 평가적 생각. 핵심신념과 중간신념에서 비롯된다' },
  { tag: '상담이론 · 인간중심', q: '인간중심 상담에서 부적응이 생기는 원인은?', a: '가치의 조건을 받아들이면서 생긴 자기개념과 유기체적 경험의 불일치' },
  { tag: '상담이론 · 정신분석', q: '받아들이기 어려운 자신의 충동을 남의 것으로 돌리는 방어기제는?', a: '투사(projection)' },
];

const grades = [
  { label: '다시', when: '1분', bg: '#f6dcd6', fg: '#7a2617' },
  { label: '어려움', when: '1일', bg: '#f3e7cf', fg: '#6b4a0e' },
  { label: '알맞음', when: '3일', bg: '#ddebe7', fg: '#0f5f59' },
  { label: '쉬움', when: '7일', bg: '#dce5f2', fg: '#1f4a80' },
];

export default function CardsView({ initialSet = 'cheong' }: { initialSet?: 'cheong' | 'imyong' }) {
  const [set, setSet] = useState<'cheong' | 'imyong'>(initialSet);
  const [tab, setTab] = useState<'cards' | 'pairs'>('cards');
  const cards = set === 'cheong' ? cheongCards : imyongCards;
  const [i, setI] = useState(0);
  const [back, setBack] = useState(false);
  const [done, setDone] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const c = cards[i % cards.length];

  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">{set === 'cheong' ? '청소년상담사 3급 · 강의와 연결된 카드' : '전문상담교사 임용 · 보조 메뉴'}</div>
          <h1 className="page-title">{set === 'cheong' ? '암기카드' : '임용 암기카드'}</h1>
        </div>
        <div className="row wrap app-hide" style={{ gap: 6 }}>
          <button className={'btn sm ' + (set === 'cheong' ? 'primary' : '')} onClick={() => { setSet('cheong'); setTab('cards'); setI(0); setBack(false); }}>청상 3급</button>
          <button className={'btn sm ' + (set === 'imyong' && tab === 'cards' ? 'primary' : '')} onClick={() => { setSet('imyong'); setTab('cards'); setI(0); setBack(false); }}>임용 카드</button>
          <button className={'btn sm ' + (set === 'imyong' && tab === 'pairs' ? 'primary' : '')} onClick={() => { setSet('imyong'); setTab('pairs'); }}>임용 변별 묶음</button>
        </div>
      </div>
      {set === 'imyong' && tab === 'cards' && <><ImyongCardsLink /><GuideVideo topic="imyong" /></>}
      {set === 'cheong' ? (
        <div className="notice small app-hide">시범 강의 &lsquo;발달의 원리&rsquo;를 다 들으면 이 카드 9장이 복습 목록에 들어가요. 기본서가 오면 문장을 교재에 맞춰 바꿔요.</div>
      ) : (
        <div className="notice small">{tab === 'cards' ? '아래는 가볍게 넘겨 보는 예시예요. 반복해서 놓친 표현은 위의 집중 복습에서 답을 쓰면 집계돼요.' : '비슷한 개념의 차이를 비교해 보세요.'}</div>
      )}

      {tab === 'cards' && (
        <div className="stack" style={{ maxWidth: 640 }}>
          <div className="row-between small"><span className="muted">{c.tag}</span><span className="muted">오늘 {done} / 42장 <span className="ex app-hide">예시</span></span></div>
          <div className="bar"><span style={{ width: (done / 42) * 100 + '%' }} /></div>
          <button className={'flash' + (back ? ' back' : '')} onClick={() => setBack((b) => !b)} aria-label="카드 뒤집기">
            <span className="eyebrow">{back ? '답' : '질문'}</span>
            <span style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.5 }}>{back ? c.a : c.q}</span>
            <span className="xs muted">눌러서 {back ? '질문 보기' : '답 확인'}</span>
          </button>
          {back ? (
            <div className="grid-4">
              {grades.map((g) => (
                <button key={g.label} onClick={() => { setI(i + 1); setBack(false); setDone((d) => Math.min(42, d + 1)); }} style={{ minHeight: 54, border: 0, borderRadius: 12, background: g.bg, color: g.fg, fontWeight: 600, fontSize: 14 }}>
                  {g.label}<div className="xs" style={{ fontWeight: 400 }}>{g.when} 뒤</div>
                </button>
              ))}
            </div>
          ) : (
            <span className="xs muted">답을 확인한 뒤 기억난 정도를 고르면 다음에 볼 날짜가 정해져요.</span>
          )}
          <span className="xs muted">출처: {set === 'cheong' ? '시범 강의 초안 (기본서 반영 전)' : '저자 교재 상담이론 단원'} · <a href="#" onClick={(e) => e.preventDefault()} style={{ textDecoration: 'underline' }}>이 카드 오류 신고</a></span>
        </div>
      )}

      {tab === 'pairs' && (
        <div className="stack" style={{ maxWidth: 760 }}>
          <div className="card stack">
            <h2 className="section-title">Ellis REBT vs Beck 인지치료</h2>
            <table className="tbl">
              <thead><tr><th style={{ width: 110 }}>구분</th><th>Ellis REBT</th><th>Beck 인지치료</th></tr></thead>
              <tbody>
                <tr><td className="muted">핵심 개념</td><td>비합리적 신념(당위적 사고)</td><td>자동적 사고, 인지적 오류, 스키마</td></tr>
                <tr><td className="muted">바꾸는 방법</td><td>논박(Disputing)</td><td>소크라테스식 질문, 행동 실험</td></tr>
                <tr><td className="muted">상담자 역할</td><td>적극적·지시적 교사</td><td>협력적 경험주의</td></tr>
                <tr><td className="muted">생각을 보는 방식</td><td>신념이 합리적인지 따짐</td><td>생각을 검증할 가설로 봄</td></tr>
              </tbody>
            </table>
          </div>
          <div className="card stack">
            <span className="bold">변별 확인</span>
            <span>&lsquo;내담자와 함께 생각을 가설로 세우고 증거를 모아 검증한다&rsquo;는 설명에 맞는 것은?</span>
            <div className="grid-2">
              {['Ellis', 'Beck'].map((o) => (
                <button key={o} className={'option ' + (pick ? (o === 'Beck' ? 'correct' : o === pick ? 'wrong' : '') : '')} onClick={() => setPick(o)}>{o}</button>
              ))}
            </div>
            {pick && (
              <div className={'notice small ' + (pick === 'Beck' ? '' : 'amber')}>
                {pick === 'Beck' ? '맞아요. Beck의 협력적 경험주의예요.' : '다시 보세요. 함께 가설을 검증하는 협력적 경험주의는 Beck의 특징이에요.'}
              </div>
            )}
          </div>
          <div className="notice gray small">해마다 1차 시험 직후, 교재 밖에서 나온 개념을 비교한 변별 묶음을 추가해요.</div>
        </div>
      )}
    </div>
  );
}
