'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const steps = ['교재 단원', 'AI 대본', '선생님 검수', '음성 생성', '슬라이드·아바타', '퀴즈·카드', '게시'];

const units = [
  { id: '04', title: '합리정서행동치료(REBT): ABCDE 모형', pages: '교재 4장 · 약 9쪽', ready: true },
  { id: '05', title: 'Beck 인지치료: 자동적 사고와 인지적 오류', pages: '교재 5장 · 약 11쪽', ready: true },
  { id: '06', title: '게슈탈트 상담: 지금-여기와 접촉', pages: '교재 6장 · 약 8쪽', ready: false },
];

const quizItems = [
  { kind: '중간 퀴즈', text: 'REBT에서 정서적 결과(C)를 직접 만드는 것으로 보는 것은? → 신념(B)' },
  { kind: '중간 퀴즈', text: 'ABCDE에서 비합리적 신념을 따져 묻는 단계는? → D(논박)' },
  { kind: '카드', text: 'Ellis가 본 비합리적 신념의 핵심 형태 → 당위적 사고("반드시 ~해야 한다")' },
  { kind: '카드', text: 'ABCDE의 E → 논박을 거쳐 얻는 효과적인 새 신념(Effect)' },
  { kind: '카드', text: '파국화 → 일어난 일을 최악의 재앙처럼 여기는 사고' },
  { kind: '카드', text: 'REBT 상담자의 역할 → 적극적·지시적으로 가르치고 논박함' },
  { kind: '카드', text: '논박의 세 방향 → 논리적, 경험적(현실적), 실용적(기능적)' },
  { kind: '카드', text: '좌절 인내력 부족 → "이건 도저히 못 참겠다"는 신념' },
];

const board: Record<string, string[]> = {
  '교재 정리': ['발달 02 연구 방법', '발달 03 Piaget', '발달 04 Erikson'],
  '대본': ['상담 04 REBT', '상담 05 Beck'],
  '선생님 검수': ['발달 01 발달의 원리'],
  '음성·영상': [],
  '퀴즈·카드': [],
  '공개': ['발달 01 (시범 초안)'],
};

function useWorking(ms: number, deps: unknown[]) {
  const [busy, setBusy] = useState(false);
  const run = (after?: () => void) => {
    setBusy(true);
    setTimeout(() => { setBusy(false); after?.(); }, ms);
  };
  useEffect(() => () => setBusy(false), deps); // eslint-disable-line react-hooks/exhaustive-deps
  return { busy, run };
}

export default function Pipeline() {
  const [step, setStep] = useState(0);
  const [unit, setUnit] = useState('04');
  const [scriptMade, setScriptMade] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [approved, setApproved] = useState(false);
  const [voice, setVoice] = useState<'clone' | 'tts'>('clone');
  const [voiceDone, setVoiceDone] = useState(false);
  const [format, setFormat] = useState<'slide' | 'avatar'>('slide');
  const [checked, setChecked] = useState<boolean[]>(quizItems.map(() => false));
  const [quizMade, setQuizMade] = useState(false);
  const [published, setPublished] = useState(false);
  const [rejected, setRejected] = useState(false);
  const work = useWorking(1400, [step]);

  const u = units.find((x) => x.id === unit)!;
  const canNext = [true, scriptMade, approved, voiceDone, true, quizMade && checked.every(Boolean), published][step];
  const go = (n: number) => setStep(Math.max(0, Math.min(steps.length - 1, n)));
  const reset = () => {
    setStep(0); setScriptMade(false); setFixed(false); setApproved(false); setVoiceDone(false);
    setChecked(quizItems.map(() => false)); setQuizMade(false); setPublished(false); setRejected(false);
  };

  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">관리자 웹 · 강의 자동 제작</div>
          <h1 className="page-title">교재 단원에서 6분 강의까지</h1>
        </div>
        <button className="btn sm ghost" onClick={reset}>처음부터 다시</button>
      </div>

      <div className="card stack">
        <div className="stepper">
          {steps.map((s, i) => (
            <button key={s} onClick={() => i <= step && go(i)} className={'step' + (i < step ? ' done' : i === step ? ' now' : '')} style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0, cursor: i <= step ? 'pointer' : 'default' }}>
              <span className="dot" />
              <span>{i + 1}. {s}</span>
            </button>
          ))}
        </div>
        <div className="row-between wrap small">
          <span className="muted">상담이론 {u.id}강 · {u.title}</span>
          <span className="muted">선생님이 할 일은 3단계 검수와 6단계 확인뿐이에요</span>
        </div>
      </div>

      {/* 1. 교재 단원 */}
      {step === 0 && (
        <div className="card stack fade-in">
          <h2 className="section-title">1. 강의로 만들 교재 단원 고르기</h2>
          <span className="small muted">교재는 선생님 서면 동의 뒤 단원별 텍스트로 정리해 둬요. 여기서는 정리된 단원만 고를 수 있어요.</span>
          {units.map((x) => (
            <button key={x.id} disabled={!x.ready} onClick={() => setUnit(x.id)} className="option" style={{ borderColor: unit === x.id ? 'var(--brand)' : undefined, background: unit === x.id ? 'var(--brand-soft)' : undefined, opacity: x.ready ? 1 : 0.55 }}>
              <div className="row-between wrap"><span className="bold">{x.id}강 · {x.title}</span><span className={'chip ' + (x.ready ? 'green' : 'gray')}>{x.ready ? '텍스트 정리됨' : '정리 중'}</span></div>
              <span className="xs muted">{x.pages}</span>
            </button>
          ))}
        </div>
      )}

      {/* 2. AI 대본 */}
      {step === 1 && (
        <div className="card stack fade-in">
          <h2 className="section-title">2. AI가 6분 분량 대본 쓰기</h2>
          {!scriptMade && !work.busy && (
            <>
              <span className="small muted">고른 단원의 교재 텍스트만 넣어서 대본을 써요. 교재 밖 내용은 넣지 않도록 지시해요.</span>
              <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => work.run(() => setScriptMade(true))}>대본 생성</button>
            </>
          )}
          {work.busy && <div className="row small muted"><span className="spin" /> 교재 4장을 읽고 대본을 쓰는 중…</div>}
          {scriptMade && (
            <div className="stack fade-in">
              <div className="row wrap"><span className="chip">초안 완성</span><span className="xs muted">약 2,300자 · 예상 6분 · 슬라이드 5장</span><span className="chip amber">형식 예시</span></div>
              <div className="card flat stack" style={{ background: 'var(--surface-2)', fontSize: 14.5, lineHeight: 1.8 }}>
                <p>합리정서행동치료(REBT)는 Ellis가 만든 이론입니다. 사람을 괴롭히는 것은 사건 자체가 아니라, 그 사건을 바라보는 신념이라고 봅니다.</p>
                <p>ABCDE 모형에서 A는 선행사건, B는 신념, C는 정서적·행동적 결과입니다. C를 만드는 것은 A가 아니라 B입니다.</p>
                <p>D는 비합리적 신념을 따져 묻는 논박이고, E는 <span className="ai-flag">논박 뒤에 느끼는 새로운 감정(Emotion)</span>입니다.</p>
                <p>비합리적 신념의 핵심은 &lsquo;반드시 ~해야 한다&rsquo;는 당위적 사고이며, 파국화나 좌절 인내력 부족으로 이어지기 쉽습니다.</p>
              </div>
              <div className="notice amber small">AI 확인 요청 1건 · 노란 표시 부분이 교재 표현과 달라 보여요. 다음 단계에서 선생님이 확인해요.</div>
            </div>
          )}
        </div>
      )}

      {/* 3. 선생님 검수 */}
      {step === 2 && (
        <div className="stack fade-in">
          <div className="grid-2">
            <div className="card stack">
              <div className="row-between"><span className="bold">교재 원문 (해당 쪽)</span><span className="chip gray">예시 요약</span></div>
              <div className="small" style={{ lineHeight: 1.8, color: 'var(--ink-2)' }}>
                교재 4장 ABCDE 부분의 요지: D는 논박(Disputing), <b>E는 논박의 효과(Effect)로 얻는 효과적인 새 신념</b>. 새 신념에서 비롯되는 감정은 F(새로운 감정)로 따로 다루기도 함.
                <div className="xs muted" style={{ marginTop: 8 }}>실제 서비스에서는 교재 해당 쪽 원문이 그대로 떠요. 여기서는 교재 문장을 옮기지 않고 요지만 예시로 적었어요.</div>
              </div>
            </div>
            <div className="card stack">
              <div className="row-between"><span className="bold">AI 대본 (고칠 수 있음)</span>{approved ? <span className="chip green">승인됨</span> : rejected ? <span className="chip red">반려됨</span> : <span className="chip amber">검수 대기</span>}</div>
              <div className="small" style={{ lineHeight: 1.8 }}>
                D는 비합리적 신념을 따져 묻는 논박이고, E는{' '}
                {fixed ? (
                  <><span className="diff-del">논박 뒤에 느끼는 새로운 감정(Emotion)</span> <span className="diff-add">논박을 거쳐 얻는 효과적인 새 신념(Effect)</span></>
                ) : (
                  <span className="ai-flag">논박 뒤에 느끼는 새로운 감정(Emotion)</span>
                )}
                입니다.
              </div>
              {!fixed && !approved && (
                <button className="btn soft sm" style={{ alignSelf: 'flex-start' }} onClick={() => setFixed(true)}>노란 부분 고치기</button>
              )}
              {fixed && (
                <div className="notice small">고친 기록: 김진구 · E를 &lsquo;효과(Effect), 효과적인 새 신념&rsquo;으로 수정 · 방금</div>
              )}
              <div className="row wrap">
                <button className="btn primary" disabled={!fixed || approved} onClick={() => { setApproved(true); setRejected(false); }}>승인</button>
                <button className="btn danger" disabled={approved} onClick={() => setRejected(true)}>반려하고 다시 쓰기</button>
              </div>
              {rejected && !approved && <span className="xs" style={{ color: 'var(--red)' }}>반려하면 의견을 붙여 AI가 대본을 다시 써요. 데모에서는 고친 뒤 승인으로 진행해 주세요.</span>}
              {!fixed && <span className="xs muted">확인 요청이 남아 있으면 승인할 수 없어요.</span>}
            </div>
          </div>
          <div className="notice gray small">승인 전에는 음성을 만들지 않아요. 고친 내용은 모두 기록으로 남아 나중에 누가 무엇을 바꿨는지 볼 수 있어요.</div>
        </div>
      )}

      {/* 4. 음성 */}
      {step === 3 && (
        <div className="card stack fade-in">
          <h2 className="section-title">4. 승인된 대본을 음성으로 읽기</h2>
          <div className="grid-2">
            {[
              { k: 'clone' as const, t: '선생님 복제 음성', d: 'ElevenLabs 전문 음성 복제 · 녹음 30분 이상 · 본인 확인 절차', chip: '추천' },
              { k: 'tts' as const, t: '한국어 기본 성우 음성', d: '타입캐스트 · 비교 후보', chip: '비교' },
            ].map((v) => (
              <button key={v.k} className="option" onClick={() => { setVoice(v.k); setVoiceDone(false); }} style={{ borderColor: voice === v.k ? 'var(--brand)' : undefined, background: voice === v.k ? 'var(--brand-soft)' : undefined }}>
                <div className="row-between"><span className="bold">{v.t}</span><span className="chip">{v.chip}</span></div>
                <span className="xs muted">{v.d}</span>
              </button>
            ))}
          </div>
          {voice === 'clone' && <div className="notice small">목소리 복제 동의서 확인됨 <span className="ex">예시</span> · 사용 범위: 이 강의 상품 · 계약 종료 시 음성 모델 삭제</div>}
          {!voiceDone && !work.busy && <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => work.run(() => setVoiceDone(true))}>음성 만들기</button>}
          {work.busy && <div className="stack" style={{ gap: 6 }}><div className="row small muted"><span className="spin" /> 2,300자를 읽는 중…</div><div className="bar"><span className="pulse" style={{ width: '70%' }} /></div></div>}
          {voiceDone && (
            <div className="row wrap fade-in">
              <span className="chip green">음성 완성 · 6분 04초</span>
              <span className="xs muted">미리 듣기는 실제 서비스에서 재생돼요</span>
            </div>
          )}
        </div>
      )}

      {/* 5. 슬라이드/아바타 */}
      {step === 4 && (
        <div className="card stack fade-in">
          <h2 className="section-title">5. 영상 형식 고르기</h2>
          <div className="grid-2">
            <button className="option" onClick={() => setFormat('slide')} style={{ borderColor: format === 'slide' ? 'var(--brand)' : undefined, background: format === 'slide' ? 'var(--brand-soft)' : undefined }}>
              <div className="row-between"><span className="bold">슬라이드 + 음성</span><span className="chip">1차 추천</span></div>
              <span className="xs muted">대본에서 슬라이드 5장을 자동으로 만들어요. 비용이 가장 낮아요.</span>
            </button>
            <button className="option" onClick={() => setFormat('avatar')} style={{ borderColor: format === 'avatar' ? 'var(--brand)' : undefined, background: format === 'avatar' ? 'var(--brand-soft)' : undefined }}>
              <div className="row-between"><span className="bold">AI 아바타 강사</span><span className="chip gray">선택</span></div>
              <span className="xs muted">HeyGen · 대표 강의 몇 편만. 얼굴 사용 동의 필요.</span>
            </button>
          </div>
          <div className="grid-4" style={{ gap: 10 }}>
            {['REBT 오늘 배울 것', 'ABC: 사건보다 신념', 'D 논박 · E 효과', '비합리적 신념', '정리'].slice(0, 4).map((t, i) => (
              <div key={t} style={{ aspectRatio: '16 / 9', borderRadius: 10, background: format === 'avatar' ? 'linear-gradient(135deg,#2a3f5c,#101816)' : 'radial-gradient(120% 100% at 0% 0%, #1d4a45 0%, #101816 60%)', color: '#fff', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ opacity: 0.6 }}>{i + 1}</span>
                <span className="bold">{t}</span>
                {format === 'avatar' && <span style={{ alignSelf: 'flex-end', width: 22, height: 22, borderRadius: '50%', background: '#cfd8e3' }} />}
              </div>
            ))}
          </div>
          <span className="xs muted">화면 하단에 &lsquo;AI 음성으로 만든 강의&rsquo; 표시와 회원 아이디 워터마크가 자동으로 들어가요.</span>
        </div>
      )}

      {/* 6. 퀴즈·카드 */}
      {step === 5 && (
        <div className="card stack fade-in">
          <h2 className="section-title">6. 중간 퀴즈와 암기카드 만들기</h2>
          {!quizMade && !work.busy && <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => work.run(() => setQuizMade(true))}>대본에서 퀴즈·카드 만들기</button>}
          {work.busy && <div className="row small muted"><span className="spin" /> 승인된 대본에서 문항을 뽑는 중…</div>}
          {quizMade && (
            <div className="stack fade-in" style={{ gap: 8 }}>
              <div className="row-between wrap"><span className="small muted">중간 퀴즈 2개 · 카드 6장 · 선생님 확인 후 공개</span><button className="btn sm soft" onClick={() => setChecked(quizItems.map(() => true))}>모두 승인</button></div>
              {quizItems.map((q, i) => (
                <label key={i} className="row" style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12, background: checked[i] ? 'var(--brand-soft)' : 'var(--surface)', cursor: 'pointer', alignItems: 'flex-start' }}>
                  <input type="checkbox" checked={checked[i]} onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))} style={{ marginTop: 4 }} />
                  <span className={'chip ' + (q.kind === '카드' ? 'gray' : 'amber')}>{q.kind}</span>
                  <span className="small" style={{ flex: 1 }}>{q.text}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. 게시 */}
      {step === 6 && (
        <div className="card stack fade-in">
          <h2 className="section-title">7. 수험생에게 공개</h2>
          <table className="tbl">
            <tbody>
              <tr><td className="muted" style={{ width: 130 }}>강의</td><td>상담이론 {u.id}강 · {u.title}</td></tr>
              <tr><td className="muted">대본</td><td>선생님 승인 · 고친 곳 1곳</td></tr>
              <tr><td className="muted">음성·영상</td><td>{voice === 'clone' ? '선생님 복제 음성' : '기본 성우 음성'} · {format === 'slide' ? '슬라이드 5장' : 'AI 아바타'}</td></tr>
              <tr><td className="muted">퀴즈·카드</td><td>중간 퀴즈 2개, 카드 6장</td></tr>
              <tr><td className="muted">공개 범위</td><td><select className="input" style={{ maxWidth: 260, padding: '8px 10px' }} defaultValue="paid"><option value="free">무료 공개</option><option value="paid">3급 전 과목·단과 이용권</option></select></td></tr>
            </tbody>
          </table>
          {!published ? (
            <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => work.run(() => setPublished(true))} disabled={work.busy}>
              {work.busy ? <><span className="spin" /> 게시하는 중</> : '게시하기'}
            </button>
          ) : (
            <div className="stack fade-in">
              <div className="notice">게시했어요. 수험생 강의 목록에 바로 나타나고, 오류 신고가 오면 2~3단계로 돌아가 고칠 수 있어요.</div>
              <div className="row wrap">
                <Link href="/lectures" className="btn primary">수험생 화면에서 보기</Link>
                <button className="btn" onClick={reset}>다른 단원 만들기</button>
              </div>
            </div>
          )}
        </div>
      )}

      {step < 6 && (
        <div className="row-between">
          <button className="btn" onClick={() => go(step - 1)} disabled={step === 0}>이전 단계</button>
          <button className="btn primary" onClick={() => go(step + 1)} disabled={!canNext || work.busy}>다음 단계 →</button>
        </div>
      )}

      <div className="card stack">
        <div className="row-between wrap"><h2 className="section-title">전체 제작 보드</h2><span className="xs muted">청상 3급 6과목 중 일부 · 예시</span></div>
        <div className="kanban">
          {Object.entries(board).map(([col, items]) => (
            <div key={col} className="kcol">
              <div className="row-between xs bold"><span>{col}</span><span className="muted">{items.length}</span></div>
              {items.map((it) => <div key={it} className={'kitem'} style={it.startsWith('04') ? { borderColor: 'var(--amber-line)', background: 'var(--amber-soft)' } : undefined}>{it}</div>)}
              {items.length === 0 && <span className="xs muted">비어 있음</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
