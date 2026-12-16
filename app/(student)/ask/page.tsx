'use client';
import { useEffect, useRef, useState } from 'react';

type Msg = { role: 'me' | 'ai'; text: string; sources?: string[]; outOfScope?: boolean; thinking?: boolean };

const kb: { keys: string[]; answer: string; sources: string[] }[] = [
  {
    keys: ['두미', '근원', '중심말초', '발달의 원리', '발달 원리', '발달의 방향'],
    answer:
      '두미 방향과 근원 방향은 발달의 "방향"을 말하는 원리예요.\n\n• 두미 방향: 머리에서 발 쪽으로 진행돼요. 예: 목 가누기 → 앉기 → 걷기.\n• 근원 방향(중심-말초): 몸 중심에서 손끝·발끝으로 진행돼요. 예: 팔 전체 움직임 → 손 → 손가락.\n\n시험에서는 두 예시를 서로 바꿔 놓은 선지가 자주 나와요. "위에서 아래"는 두미, "안에서 밖"은 근원으로 기억해 두세요.',
    sources: ['시범 강의 발달심리 01강 발달의 원리 (초안, 기본서 반영 전)', '암기카드 발달의 원리 #1~2'],
  },
  {
    keys: ['결정적 시기', '각인', '로렌츠', '민감기'],
    answer:
      '결정적 시기는 어떤 능력이 가장 잘 발달하는 특정 시기예요. 이 시기를 놓치면 나중에 회복하기 어렵다고 봐요.\n\n대표 예는 로렌츠의 새끼 오리 각인이에요. 사람의 발달에서는 결정적 시기보다 조금 넓은 뜻의 "민감기"라는 말도 써요.',
    sources: ['시범 강의 발달심리 01강 발달의 원리 (초안, 기본서 반영 전)'],
  },
  {
    keys: ['일치성', '공감', '존중', 'rogers', '로저스', '인간중심'],
    answer:
      '일치성은 상담자 자신의 상태에 관한 태도이고, 공감적 이해는 내담자의 세계를 이해하는 태도예요.\n\n• 일치성(진실성): 상담자가 느끼는 것과 표현하는 것이 같아, 꾸미지 않고 진솔하게 관계를 맺어요.\n• 공감적 이해: 내담자의 내적 참조틀에서 그의 경험을 "마치 내 것인 것처럼" 느끼되, "마치 ~처럼"이라는 성질을 잃지 않아요.\n\n시험에서는 둘을 바꿔 설명한 선지가 자주 나와요. 일치성은 "상담자 자신", 공감은 "내담자의 관점"으로 기억해 두세요.',
    sources: ['『상담이론』 3장 인간중심 상담 · p.112~114', 'AI 복습 강의 상담이론 03강 2:20~3:30'],
  },
  {
    keys: ['rebt', 'abcde', '엘리스', 'ellis', '논박', '합리정서'],
    answer:
      'ABCDE 모형에서 D와 E는 다음과 같아요.\n\n• D(Disputing, 논박): 비합리적 신념이 논리적으로 맞는지, 현실의 근거가 있는지, 나에게 도움이 되는지 따져 묻는 과정이에요.\n• E(Effect, 효과): 논박을 거쳐 얻는 효과적이고 합리적인 새 신념이에요.\n\n A는 선행사건, B는 신념, C는 정서적·행동적 결과예요. C를 만드는 것이 A가 아니라 B라는 점이 핵심이에요.',
    sources: ['『상담이론』 4장 합리정서행동치료 · p.138~141', '암기카드 상담이론 #0412'],
  },
  {
    keys: ['자동적', 'beck', '벡', '인지적 오류', '인지치료', '스키마'],
    answer:
      '자동적 사고는 어떤 상황에서 의도하지 않아도 저절로 떠오르는 평가적 생각이에요. 깊은 곳의 핵심신념과 중간신념에서 비롯된다고 봐요.\n\n대표적인 인지적 오류로는 이분법적 사고, 과잉일반화, 정신적 여과(선택적 추상화), 임의적 추론, 개인화가 있어요.',
    sources: ['『상담이론』 5장 인지치료 · p.156~160'],
  },
  {
    keys: ['방어기제', '투사', '전치', '정신분석', '프로이트', 'freud'],
    answer:
      '투사와 전치는 자주 헷갈리는 짝이에요.\n\n• 투사: 받아들이기 어려운 자신의 충동이나 감정을 다른 사람의 것으로 돌려요. 예: 내가 상대를 싫어하면서 "저 사람이 나를 싫어해"라고 느끼기.\n• 전치(치환): 감정을 원래 대상이 아닌, 덜 위협적인 대상에게 옮겨 표현해요. 예: 선생님께 혼나고 동생에게 화풀이하기.',
    sources: ['『상담이론』 2장 정신분석 상담 · p.74~76'],
  },
];

const suggestions = ['두미 방향과 근원 방향은 어떻게 달라요?', '결정적 시기의 예는 뭐예요?', '일치성과 공감적 이해의 차이는?', '올해 청소년상담사 3급 합격률은 얼마예요?'];

function answerFor(q: string): Msg {
  const lower = q.toLowerCase();
  const hit = kb.find((k) => k.keys.some((key) => lower.includes(key)));
  if (hit) return { role: 'ai', text: hit.answer, sources: hit.sources };
  return {
    role: 'ai',
    outOfScope: true,
    text: '이 질문은 교재에 없는 내용이라 답하지 않을게요. 교재 밖 내용을 지어내면 시험 공부에 오히려 방해가 될 수 있어서예요.\n\n합격률이나 시험 일정처럼 해마다 바뀌는 정보는 큐넷 공고에서 확인해 주세요. 교재 개념에 관한 질문이라면 다른 표현으로 다시 물어봐 주세요.',
  };
}

export default function Ask() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'ai', text: '선생님 교재 안에서만 찾아 답해 드려요. 답 밑에 교재 쪽수를 붙이고, 교재에 없는 내용은 답하지 않아요.' },
  ]);
  const [input, setInput] = useState('');
  const [votes, setVotes] = useState<Record<number, 'up' | 'down'>>({});
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs]);

  const send = (q: string) => {
    if (!q.trim()) return;
    setInput('');
    setMsgs((m) => [...m, { role: 'me', text: q }, { role: 'ai', text: '교재에서 찾는 중…', thinking: true }]);
    setTimeout(() => {
      setMsgs((m) => [...m.slice(0, -1), answerFor(q)]);
    }, 900);
  };

  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">AI 기능 1 · 교재 기반</div>
        <h1 className="page-title">AI 질문하기</h1>
      </div>
      <div className="notice small">
        예시 답변이에요. 쪽수와 내용은 형식을 보여 주려고 만든 예시이고, 실제 교재 문장이 아니에요.
      </div>

      <div className="card" style={{ background: 'var(--surface-2)' }}>
        <div className="chat">
          {msgs.map((m, i) => (
            <div key={i} className={'bubble ' + m.role + (m.thinking ? ' pulse' : '')} style={m.outOfScope ? { borderColor: 'var(--amber-line)', background: 'var(--amber-soft)' } : undefined}>
              {m.outOfScope && <div className="chip amber" style={{ marginBottom: 8 }}>교재에 없는 내용</div>}
              <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
              {m.sources && (
                <div className="src">
                  <span className="bold" style={{ color: 'var(--ink-2)' }}>출처 <span className="ex">예시 쪽수</span></span>
                  {m.sources.map((s) => <span key={s}>📖 {s}</span>)}
                  <div className="row" style={{ gap: 6, marginTop: 4 }}>
                    <span className="xs">교재 기반 AI 답변 · 오류 신고 가능</span>
                    <div style={{ flex: 1 }} />
                    <button className="btn sm ghost" style={{ minHeight: 28, color: votes[i] === 'up' ? 'var(--brand)' : undefined }} onClick={() => setVotes((v) => ({ ...v, [i]: 'up' }))}>👍</button>
                    <button className="btn sm ghost" style={{ minHeight: 28, color: votes[i] === 'down' ? 'var(--red)' : undefined }} onClick={() => setVotes((v) => ({ ...v, [i]: 'down' }))}>👎</button>
                  </div>
                  {votes[i] === 'down' && <span className="xs" style={{ color: 'var(--red)' }}>이 답은 선생님 점검 목록으로 보냈어요.</span>}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>

      <div className="row wrap" style={{ gap: 8 }}>
        {suggestions.map((s) => (
          <button key={s} className="btn sm" onClick={() => send(s)}>{s}</button>
        ))}
      </div>

      <form className="row" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input className="input" placeholder="교재 개념을 물어보세요 (예: 공감적 이해란?)" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn primary" type="submit">보내기</button>
      </form>
    </div>
  );
}
