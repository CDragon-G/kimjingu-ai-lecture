'use client';
import { useState } from 'react';

type Opt = { text: string; good: boolean; skill: string; fb: string };
type Turn = { client: string; options: Opt[] };

const turns: Turn[] = [
  {
    client: '(한참 말이 없다가) …그냥 요즘 학교 오기 싫어요. 별일은 없어요.',
    options: [
      { text: '별일은 없는데도 학교 오는 게 꽤 버겁게 느껴지는구나.', good: true, skill: '감정 반영', fb: '내담자가 말한 내용과 그 밑의 감정을 함께 비춰 줬어요. "별일 없다"는 말도 존중했어요.' },
      { text: '왜? 누가 괴롭혀? 담임 선생님께는 말했어?', good: false, skill: '폐쇄형 질문 연속', fb: '질문을 한꺼번에 여러 개 던지면 내담자는 조사받는 느낌을 받기 쉬워요. 관계 초기에는 반영이나 개방형 질문 하나가 나아요.' },
      { text: '그래도 학교는 빠지면 안 돼. 조금만 힘내자.', good: false, skill: '섣부른 조언', fb: '내담자의 마음을 듣기 전에 해결책을 주면, 이해받지 못했다고 느끼고 말을 닫을 수 있어요.' },
    ],
  },
  {
    client: '…네. 점심시간이 제일 싫어요. 다들 무리 지어서 먹는데 저만 애매해요.',
    options: [
      { text: '점심시간 이야기를 조금 더 해 줄래? 그때 어떤 기분이 드는지 궁금해.', good: true, skill: '개방형 질문', fb: '내담자가 스스로 경험을 더 풀어 놓을 수 있게 열어 줬어요.' },
      { text: '선생님도 학교 다닐 때 그랬는데 금방 괜찮아지더라.', good: false, skill: '상담자 중심 자기개방', fb: '자기개방은 내담자에게 도움이 될 때만, 짧게 쓰는 게 좋아요. 지금은 초점이 상담자에게로 옮겨 갔어요.' },
      { text: '혼자 먹는 게 뭐 어때서? 신경 쓰지 마.', good: false, skill: '감정 축소', fb: '내담자에게 중요한 경험을 가볍게 만들면 공감이 끊겨요.' },
    ],
  },
  {
    client: '혼자 있는 게 보일까 봐 화장실에 가 있을 때도 있어요. 좀 창피해요.',
    options: [
      { text: '다른 친구들 눈에 혼자인 모습이 보일까 봐 많이 신경 쓰였구나. 그걸 나한테 말해 준 것도 쉽지 않았을 텐데.', good: true, skill: '공감 + 인정', fb: '창피함이라는 감정과 그것을 털어놓은 용기를 함께 알아줬어요. 관계가 깊어지는 응답이에요.' },
      { text: '화장실에서 밥을 먹는 거야? 그건 위생상 안 좋아.', good: false, skill: '초점 이탈', fb: '내담자의 감정보다 행동의 사실 확인으로 초점이 옮겨 갔어요.' },
      { text: '그럼 내가 반 친구들한테 같이 먹으라고 말해 줄게.', good: false, skill: '성급한 개입', fb: '내담자의 동의 없이 문제를 대신 해결하려 하면 자율성을 해칠 수 있어요.' },
    ],
  },
];

export default function Counsel() {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);

  const done = step >= turns.length;
  const goods = picks.filter((p, i) => turns[i].options[p].good).length;

  const pick = (i: number) => setCurrent(i);
  const next = () => {
    if (current === null) return;
    setPicks((p) => [...p, current]);
    setCurrent(null);
    setStep((s) => s + 1);
  };
  const reset = () => { setStep(0); setPicks([]); setCurrent(null); };

  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">AI 기능 3 · 청소년상담사 2차 면접 대비</div>
        <h1 className="page-title">가상 내담자 상담 연습</h1>
      </div>

      <div className="card stack" style={{ gap: 6 }}>
        <div className="row wrap"><span className="chip">가상 사례</span><span className="bold">중학교 2학년 &lsquo;하늘&rsquo;(가명) · 또래 관계 고민</span></div>
        <span className="small muted">담임 선생님 의뢰로 처음 상담실에 온 학생이에요. 연습용으로 만든 사례이고, 위기 상황은 다루지 않아요.</span>
      </div>

      <div className="card" style={{ background: 'var(--surface-2)' }}>
        <div className="chat">
          {turns.slice(0, Math.min(step + 1, turns.length)).map((t, i) => (
            <div key={i} className="stack" style={{ gap: 10 }}>
              <div className="bubble client"><span className="xs bold muted">하늘</span><div>{t.client}</div></div>
              {i < picks.length && (
                <>
                  <div className="bubble me">{t.options[picks[i]].text}</div>
                  <div className={'notice small ' + (t.options[picks[i]].good ? '' : 'amber')} style={{ alignSelf: 'stretch' }}>
                    <b>{t.options[picks[i]].skill}</b> · {t.options[picks[i]].fb}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {!done && (
        <div className="card stack">
          <span className="bold">상담자로서 어떻게 응답할까요?</span>
          {turns[step].options.map((o, i) => (
            <button key={i} className={'option ' + (current === null ? '' : o.good ? 'correct' : i === current ? 'wrong' : '')} onClick={() => current === null && pick(i)}>
              {o.text}
            </button>
          ))}
          {current !== null && (
            <div className="stack fade-in" style={{ gap: 8 }}>
              <div className={'notice small ' + (turns[step].options[current].good ? '' : 'amber')}>
                <b>{turns[step].options[current].skill}</b> · {turns[step].options[current].fb}
              </div>
              <button className="btn primary" onClick={next}>{step === turns.length - 1 ? '연습 마치고 피드백 보기' : '다음 대화로'}</button>
            </div>
          )}
          <span className="xs muted">실제 서비스에서는 직접 말하거나 입력하고, AI가 내담자 역할을 해요. 여기서는 흐름을 보여 주려고 보기를 골라요.</span>
        </div>
      )}

      {done && (
        <div className="card stack fade-in">
          <div className="row-between wrap"><h2 className="section-title">연습 피드백</h2><span className="chip">촉진적 응답 {goods} / {turns.length}</span></div>
          <div className="grid-3">
            <div className="card flat stack" style={{ gap: 4 }}><span className="xs muted">잘한 점</span><span className="small">{goods > 0 ? '내담자의 감정을 알아주는 반영과 공감 응답을 썼어요.' : '끝까지 대화를 이어 갔어요.'}</span></div>
            <div className="card flat stack" style={{ gap: 4 }}><span className="xs muted">다음에 해 볼 것</span><span className="small">관계 초기에는 조언보다 반영과 개방형 질문으로 내담자의 경험을 충분히 듣기.</span></div>
            <div className="card flat stack" style={{ gap: 4 }}><span className="xs muted">관련 이론</span><span className="small">Rogers의 공감적 이해, Egan의 주의 기울이기(SOLER)와 반영 기법. 관련 강의와 카드로 이어서 복습해요.</span></div>
          </div>
          <span className="xs muted">상담 연습 기록은 본인만 볼 수 있어요.</span>
          <button className="btn" onClick={reset}>처음부터 다시 연습</button>
        </div>
      )}
    </div>
  );
}
