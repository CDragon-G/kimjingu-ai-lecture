'use client';
import { useState } from 'react';

const sample =
  'Beck은 사람이 어떤 상황에서 자동적으로 떠오르는 생각 때문에 우울해진다고 보았다. 이를 자동적 사고라고 한다. 인지적 오류로는 흑백논리가 있는데, 시험을 한 번 망치면 나는 완전히 실패한 사람이라고 생각하는 것이다. 또 다른 오류로는 모든 일을 자기 탓으로 돌리는 것이 있다.';

const rubric = [
  { item: '자동적 사고의 정의', want: '상황에서 저절로 떠오르는 평가적 생각', status: 'ok', note: '정의가 들어가 있어요. "평가적"이라는 표현을 넣으면 더 정확해져요.' },
  { item: '자동적 사고의 근원', want: '핵심신념(스키마)·중간신념에서 비롯됨', status: 'miss', note: '빠졌어요. 서술형에서는 자동적 사고가 핵심신념에서 나온다는 연결이 자주 채점 요소가 돼요.' },
  { item: '인지적 오류 ① 명칭과 예', want: '이분법적 사고 + 알맞은 예', status: 'ok', note: '예시가 정확해요. 공식 용어 "이분법적 사고"를 함께 쓰면 좋아요.' },
  { item: '인지적 오류 ② 명칭과 예', want: '개인화 등 명칭 + 알맞은 예', status: 'part', note: '설명은 개인화에 맞지만 명칭이 빠졌어요. 기입형·서술형 모두 용어를 정확히 써야 해요.' },
];

const icon = { ok: '✓', part: '△', miss: '✕' } as const;
const cls = { ok: 'green', part: 'amber', miss: 'red' } as const;

export default function Essay() {
  const [text, setText] = useState(sample);
  const [state, setState] = useState<'edit' | 'loading' | 'done'>('edit');

  const submit = () => {
    setState('loading');
    setTimeout(() => setState('done'), 1300);
  };

  return (
    <div className="stack-lg">
      <div>
        <div className="eyebrow">AI 기능 2 · 서술형·기입형</div>
        <h1 className="page-title">답안 첨삭</h1>
      </div>

      <div className="card stack">
        <div className="row-between wrap"><span className="chip">상담이론 · 서술형 연습</span><span className="xs muted">연습 문제 예시</span></div>
        <p className="bold" style={{ fontSize: 16 }}>Beck 인지치료에서 말하는 &lsquo;자동적 사고&rsquo;의 개념을 쓰고, 인지적 오류 두 가지를 명칭과 예를 들어 설명하시오.</p>
        <textarea className="textarea" value={text} onChange={(e) => { setText(e.target.value); setState('edit'); }} />
        <div className="row-between wrap">
          <span className="xs muted">{text.length}자 · 점수 예측은 하지 않고, 기준표 항목별로 짚어 드려요</span>
          <button className="btn primary" onClick={submit} disabled={state === 'loading'}>
            {state === 'loading' ? <><span className="spin" /> 기준표와 비교하는 중</> : '첨삭 받기'}
          </button>
        </div>
      </div>

      {state === 'done' && (
        <div className="stack fade-in">
          <div className="card stack">
            <div className="row-between wrap">
              <h2 className="section-title">채점 기준표 비교</h2>
              <span className="chip">4개 항목 중 2개 충족 · 1개 부분 · 1개 빠짐</span>
            </div>
            <table className="tbl">
              <thead><tr><th style={{ width: 44 }}></th><th>기준 항목</th><th>첨삭</th></tr></thead>
              <tbody>
                {rubric.map((r) => (
                  <tr key={r.item}>
                    <td><span className={'chip ' + cls[r.status as keyof typeof cls]}>{icon[r.status as keyof typeof icon]}</span></td>
                    <td><b>{r.item}</b><div className="xs muted">{r.want}</div></td>
                    <td className="small">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card stack">
            <span className="bold">이렇게 고쳐 보세요</span>
            <p className="small" style={{ lineHeight: 1.8 }}>
              자동적 사고는 특정 상황에서 의도하지 않아도 저절로 떠오르는 평가적 생각으로, <span className="diff-add">개인의 핵심신념(스키마)과 중간신념에서 비롯된다.</span> 인지적 오류에는 <span className="diff-add">이분법적 사고</span>가 있는데, 시험을 한 번 망치면 &lsquo;나는 완전히 실패한 사람&rsquo;이라고 생각하는 것이다. 또 <span className="diff-add">개인화</span>는 자신과 관계없는 일까지 자기 탓으로 돌리는 오류다.
            </p>
            <span className="xs muted">채점 기준표는 선생님이 검수한 것만 써요. 이 화면의 기준표와 첨삭은 형식 예시예요.</span>
          </div>
        </div>
      )}
    </div>
  );
}
