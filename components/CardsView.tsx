'use client';
import Link from 'next/link';
import { useState } from 'react';
import GuideVideo from '@/components/GuideVideo';
import ImyongCardsLink from '@/components/ImyongCardsLink';

const cheongCards = [
  { tag: '발달심리 · 발달의 원리', q: '두미 방향이란?', a: '머리에서 발 쪽으로 발달이 진행됨. 예를 들면 목 가누기 → 앉기 → 걷기' },
  { tag: '발달심리 · 발달의 원리', q: '근원 방향이란?', a: '몸 중심에서 말초(손끝·발끝)로 진행됨. 예를 들면 팔 전체 → 손 → 손가락' },
  { tag: '발달심리 · 발달의 원리', q: '발달 속도는 일정한가?', a: '아니다. 연속적이지만 속도는 시기마다 다르다(영아기·사춘기 급성장)' },
  { tag: '발달심리 · 발달의 원리', q: '순서와 속도 중 보편적인 것은?', a: '순서는 보편적, 속도와 도달 수준은 개인차가 있다' },
  { tag: '발달심리 · 발달의 원리', q: '분화와 통합의 순서와 뜻', a: '분화(전체적 반응이 세분화) 다음 통합(세분화된 기능이 다시 협응)' },
  { tag: '발달심리 · 발달의 원리', q: '성숙과 학습의 차이', a: '성숙은 유전적 계획에 따른 변화 / 학습은 경험과 연습에 따른 변화' },
  { tag: '발달심리 · 발달의 원리', q: '결정적 시기란?', a: '특정 능력이 가장 잘 발달하는 시기. 놓치면 회복이 어렵다. 대표적인 예는 로렌츠의 각인' },
  { tag: '발달심리 · 발달의 원리', q: '발달 영역 간 상호관련성', a: '신체·인지·정서·사회성 발달이 서로 영향을 주고받는다' },
  { tag: '발달심리 · 발달의 원리', q: '발달의 뜻', a: '수정부터 죽을 때까지의 체계적·연속적 변화. 상승적 변화와 하강적 변화(노년기)를 모두 포함' },
];

const imyongCards = [
  { tag: '상담이론 · 인간중심', q: '로저스가 말한 상담자의 세 가지 태도는?', a: '일치성(진실성), 무조건적 긍정적 존중, 공감적 이해' },
  { tag: '상담이론 · 합리정서행동치료', q: '엘리스의 합리정서행동치료(REBT)에서 ABCDE 모형의 D는?', a: '논박(Disputing) · 비합리적 신념을 논리적·경험적·실용적으로 따져 묻는 과정' },
  { tag: '상담이론 · 인지치료', q: '벡 인지치료에서 자동적 사고란?', a: '특정 상황에서 저절로 떠오르는 평가적 생각. 핵심신념과 중간신념에서 비롯된다' },
  { tag: '상담이론 · 인간중심', q: '인간중심 상담에서 부적응이 생기는 원인은?', a: '가치의 조건을 받아들이면서 생긴 자기개념과 유기체적 경험의 불일치' },
  { tag: '상담이론 · 정신분석', q: '받아들이기 어려운 자신의 충동을 남의 것으로 돌리는 방어기제는?', a: '투사(projection)' },
];

export default function CardsView({ initialSet = 'cheong' }: { initialSet?: 'cheong' | 'imyong' }) {
  const [compare, setCompare] = useState(false);
  const [idx, select] = useState(0);
  const [back, flip] = useState(false);
  const [pick, setPick] = useState('');
  const exam = initialSet === 'imyong';
  const cards = exam ? imyongCards : cheongCards;
  const c = cards[idx];
  const turn = (n:number) => { select(n); flip(false); };
  const pairs = [
    ['어떤 생각을 살펴볼까요?', '반드시 그래야 한다는 비합리적 신념', '상황이 닥치면 저절로 떠오르는 자동적 사고'],
    ['어떻게 바꿀까요?', '논박을 통해 신념이 논리적인지, 근거가 있는지 따져요.', '질문과 행동 실험으로 생각이 사실과 맞는지 함께 확인해요.'],
    ['상담자는 어떤 역할을 할까요?', '적극적으로 가르치고 연습을 안내해요.', '내담자와 가설을 세우고 확인해요. 이를 협력적 경험주의라고 해요.'],
  ];
  return <div className="stack-lg learn-flow">
    <header className="stack">
      <h1 className="page-title">{exam?'임용 암기카드':'암기카드'}</h1>
      <nav className="learn-tabs" aria-label="공부할 시험">
        <Link href="/cards/" aria-current={!exam?'page':undefined} className={'btn '+(!exam?'primary':'')}>청소년상담사 3급</Link>
        <Link href="/cards/imyong/" aria-current={exam?'page':undefined} className={'btn '+(exam?'primary':'')}>전문상담교사 임용</Link>
      </nav>
    </header>
    {exam&&<>
      <ImyongCardsLink />
      <GuideVideo topic="imyong"/>
      <div className="learn-tabs" role="group" aria-label="카드 연습 방식">
        <button className={'btn '+(!compare?'soft':'')} aria-pressed={!compare} onClick={()=>setCompare(false)}>카드 미리보기</button>
        <button className={'btn '+(compare?'soft':'')} aria-pressed={compare} onClick={()=>setCompare(true)}>헷갈리는 개념 비교</button>
      </div>
    </>}
    {!compare?<section className="stack" style={{maxWidth:720}}>
      <h2 className="section-title">{exam?'예시 카드':'발달의 원리 · 카드 미리보기'}</h2>
      <p className="learn-note">{exam?'뒤집어 보는 예시 카드는 기록에 남지 않아요. 놓친 용어를 모으려면 위에서 ‘한 장씩 답 입력하기’를 시작하세요.':'뒤집어 보며 뜻을 익히세요. 여기서는 기록이 남지 않아요. 강의를 듣고 푼 문제와 카드는 강의 복습에서 확인하세요.'}</p>
      <div className="row-between wrap" aria-live="polite"><b className="small">{c.tag}</b><span className="small">{idx+1} / {cards.length}장</span></div>
      <div className="bar" aria-hidden="true"><span style={{width:((idx+1)/cards.length)*100+'%'}}/></div>
      <button className={'flash'+(back?' back':'')} aria-pressed={back} onClick={()=>flip(!back)}>
        <span className="eyebrow">{back?'답':'질문'}</span>
        <span style={{fontSize:19,fontWeight:650,lineHeight:1.55}} aria-live="polite">{back?c.a:c.q}</span>
        <span className="learn-text-link bold">{back?'질문 다시 보기':'뒤집어서 답 보기'}</span>
      </button>
      <div className="grid-2" style={{gridTemplateColumns:'1fr 1fr'}}>
        <button className="btn" disabled={idx===0} onClick={()=>turn(idx-1)}>← 이전 카드</button>
        <button className="btn primary" onClick={()=>turn((idx+1)%cards.length)}>{idx===cards.length-1?'처음부터 보기':'다음 카드 →'}</button>
      </div>
      <Link className="btn soft" href={exam?'/cards/imyong/focus/':'/review/'}>{exam?'한 장씩 쓰고 놓친 용어 확인하기':'강의 복습 보기'}</Link>
    </section>:<section className="card stack">
      <h2 className="section-title">엘리스와 벡은 무엇이 다를까요?</h2>
      <p className="learn-note">엘리스의 합리정서행동치료(REBT)와 벡의 인지치료를 비교해 보세요.</p>
      {pairs.map(([label,ellis,beck])=><div key={label}>
        <h3 className="small">{label}</h3>
        <dl className="learn-pair" style={{margin:'8px 0 4px'}}>
          <div><dt>엘리스</dt><dd>{ellis}</dd></div>
          <div><dt>벡</dt><dd>{beck}</dd></div>
        </dl>
      </div>)}
      <h3 className="section-title">한 문제로 확인하기</h3>
      <p>내담자와 함께 생각을 가설로 세우고 증거를 모아 검증하는 쪽은 누구인가요?</p>
      <div className="learn-tabs">{['엘리스','벡'].map(x=><button key={x} className={'btn '+(pick===x?'soft':'')} onClick={()=>setPick(x)} aria-pressed={pick===x}>{x}</button>)}</div>
      <p aria-live="polite">{pick&&(pick==='벡'?'맞아요. 벡의 협력적 경험주의예요.':'다시 골라 보세요. 엘리스는 신념을 직접 논박하는 방법을 강조했어요.')}</p>
    </section>}
  </div>;
}
