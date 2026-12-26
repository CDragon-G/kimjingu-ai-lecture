'use client';
import {useState} from 'react';
import {StudentActivity,useProgress,useStepFocus} from '@/components/StudentActivity';
import ConfirmErase from '@/components/ConfirmErase';
import {bank} from '@/lib/confidenceQuestions';

type RecordData={revision:number;answers:[number,boolean][];retries:number[]};
const labels=['틀렸는데 확신함','틀렸고 헷갈림','맞았지만 헷갈림','맞았고 확신함'];
const actions=['먼저 복습','해설 확인','한 번 더',''];
const explanations=[
  [['횡단 설계','한 시점에 여러 연령 집단을 비교하는 방법이에요.'],['코호트','비슷한 시기에 태어나 비슷한 사회적 환경을 겪은 사람들이에요. 같은 해에 태어난 집단이 한 예예요.']],
  [['두미 방향','머리에서 발 쪽으로 발달해요. 목을 가누고 나중에 걷는 것이 예입니다.'],['근원 방향','몸의 중심에서 손끝과 발끝으로 발달해요. 팔 전체를 쓰다가 나중에 손가락을 정교하게 써요.']],
  [['연속적 변화','기억하는 단어 수가 늘어나는 것처럼 조금씩 양이 달라져요.'],['불연속적 변화','새로운 방식으로 추론하는 것처럼 사고방식 자체가 달라져요.']],
  [['도식','세상을 이해하는 데 쓰는 생각의 틀이에요.'],['동화','새 경험을 기존 생각의 틀에 맞춰요. 고양이를 처음 보고 강아지라고 부르는 경우예요.'],['조절','경험에 맞춰 생각의 틀을 바꿔요. 고양이와 강아지를 다른 동물로 구분하기 시작하는 경우예요.']],
];

export default function Confidence(){
  return <StudentActivity title="확신도 점검" path="/study/confidence/">{id=><Quiz key={id} member={id}/>}</StudentActivity>;
}

function Quiz({member}:{member:string}){
  const {data,status,busy,send}=useProgress<RecordData>('confidence_check',member);
  const [choice,pick]=useState(-1);
  const [active,open]=useState<number|null>(()=>{
    const v=new URLSearchParams(location.search).get('review');
    return v&&/^[0-3]$/.test(v)?Number(v):null;
  });
  const [retrying,retry]=useState(false);
  const step=useStepFocus([data?.revision,active,retrying].join('/'));
  if(!data)return status;
  const {answers,retries}=data;
  const count=answers.length;
  const rank=(i:number)=>answers[i][0]===bank[i].a?(answers[i][1]?3:2):(answers[i][1]?0:1);
  const done=count===bank.length;
  const outcome=(i:number)=>{
    const n=rank(i);
    const action=retries[i]===bank[i].a?'다시 풀어 맞음':retries[i]>=0?'다시 풀어 틀림':actions[n];
    return <span><span aria-hidden="true">{n<2?'✕':'✓'} </span>{labels[n]}{action&&' · '+action}</span>;
  };
  const order=bank.map((_,i)=>i).sort((a,b)=>done?rank(a)-rank(b):0);
  const idx=!done?count:active??order.find(i=>rank(i)<3&&retries[i]!==bank[i].a)??order[0];
  const q=bank[idx];
  const recheck=done&&retries[idx]>=0;
  const verifying=done&&!retrying;
  const sureWrong=done?order.filter(i=>rank(i)===0).length:0;
  const choose=(i:number)=>{open(i);retry(false);pick(-1);};
  async function submit(sure?:boolean){
    if(choice<0||busy)return;
    if(await send(done?'retry':'submit',{p_idx:idx,p_pick:choice,p_sure:sure})){
      pick(-1);retry(false);if(done)open(idx);
    }
  }
  return <>
    {status}
    {verifying?<section className="card stack">
      <div className="row-between wrap"><h2 className="section-title" tabIndex={-1} ref={active===null&&!recheck?step:undefined}>
        처음에 4문제 중 {order.filter(i=>rank(i)>1).length}개 맞혔어요
      </h2></div>
      <p className="small">{sureWrong?'확신했지만 틀린 '+sureWrong+'문제를 위에 모았어요. ':'문제를 눌러 해설을 확인하세요. '}다시 풀어도 처음 점수는 유지돼요.</p>
      <div className="learn-score" role="group" aria-label="처음 답과 다시 푼 결과">
        {order.map(i=><button className="btn" key={i}
          aria-pressed={i===idx} onClick={()=>{choose(i);if(idx===i)document.getElementById('answer-detail')?.focus();}} disabled={busy}>
          <span>{i+1}번 · {bank[i].scene}</span>{outcome(i)}
        </button>)}
      </div>
    </section>:!done?<><div className="row-between"><span className="eyebrow">발달심리 · {Number(q.lecture.slice(-2))}강</span><b>{idx+1} / 4</b></div>
      <div className="bar" role="progressbar" aria-label="저장한 답" aria-valuenow={count} aria-valuemin={0} aria-valuemax={4}><span style={{width:count*25+'%'}}/></div>
      <p className="learn-note">답을 고른 뒤 얼마나 확신하는지 표시해요.</p></>:<b className="learn-kicker">다시 풀기 · {idx+1}번</b>}
    <section className="card stack" key={idx+'-'+retrying}>
      <h2 className="learn-question" id="answer-detail" tabIndex={-1} ref={!verifying||active!==null||recheck?step:undefined}>{q.q}</h2>
      {verifying?<><p className="small">처음 고른 답　{q.o[answers[idx][0]]}</p>
        {recheck&&<div role="status" className="notice">{retries[idx]===q.a?'이번엔 맞혔어요!':'한 번 더 확인해 보세요.'}　{q.o[retries[idx]]}</div>}
        <div className="notice stack"><b>정답　{q.o[q.a]}</b><p>{q.e}</p></div>
        <details className="learn-help" key={'terms-'+idx}><summary>시험 용어 쉽게 보기</summary>
          {idx===1&&<p className="small bold">두미는 머리에서 발로, 근원은 몸의 중심에서 바깥쪽으로 발달해요.</p>}
          {idx===3&&<p className="small bold">동화는 기존 생각의 틀을 유지하고, 조절은 그 틀을 바꿔요.</p>}
          <ul>{explanations[idx].map(([name,desc])=><li key={name}><b>{name}</b>　{desc}</li>)}</ul></details>
        <details className="learn-help" key={'why-'+idx}><summary>{q.wq}</summary><p className="small">{q.wa}</p></details>
        <a className="btn soft" href={'/lectures/play/?id='+q.lecture+'&scene='+(q.si+1)+'&check='+idx}>{Number(q.lecture.slice(-2))}강 · {q.scene} 관련 강의 장면 다시 보기 →</a>
        <button className="btn primary" disabled={busy} aria-label={(idx+1)+'번 문제 다시 풀기'} onClick={()=>retry(true)}>다시 풀기</button>
        {order.indexOf(idx)<order.length-1&&<button className="btn" disabled={busy} onClick={()=>choose(order[order.indexOf(idx)+1])}>다음 문제 해설 보기</button>}
      </>:<>
        <p id="term-note" className="learn-note"><span aria-hidden="true">ⓘ </span>시험 용어의 뜻은 {done?'다시 채점한 뒤':'네 문제를 모두 제출한 뒤'} 해설에서 볼 수 있어요.</p>
        {(done?[1,3,0,2]:[0,1,2,3]).map((i,k)=><button className={'btn '+(choice===i?'soft':'')} key={i} disabled={busy} aria-pressed={choice===i}
          aria-label={(idx+1)+'번 문제, 보기 '+(k+1)+'. '+q.o[i]} aria-describedby="term-note"
          style={{textAlign:'left',justifyContent:'flex-start',padding:'12px 14px',lineHeight:1.55}}
          onClick={()=>pick(i)}><span>{k+1}. {q.o[i]}{choice===i&&<span aria-hidden="true"> ✓</span>}</span>
          <span className="term-mark" aria-hidden="true">ⓘ</span></button>)}
        {done?<><button className="btn primary" disabled={choice<0||busy} aria-label={(idx+1)+'번 문제 다시 채점하기'} onClick={()=>submit()}>다시 채점하기</button>
          <button className="btn ghost" disabled={busy} onClick={()=>choose(idx)}>해설로 돌아가기</button></>:
          <><p className="small bold" id="sure-help" aria-live="polite">{choice<0?'먼저 답을 고르세요.':(choice+1)+'번 선택 · 아래에서 하나를 누르면 답을 저장하고 '+(count===3?'결과를 보여 드려요.':'다음 문제로 넘어가요.')}</p>
          <div className="learn-tabs" role="group" aria-label="내 답에 얼마나 확신하나요?" aria-describedby="sure-help">
            <button className="btn" disabled={choice<0||busy} onClick={()=>submit(false)} aria-label={String(idx+1)+'번 헷갈려요 · 제출'}>헷갈려요 · 제출</button>
            <button className="btn" disabled={choice<0||busy} onClick={()=>submit(true)} aria-label={String(idx+1)+'번 확신해요 · 제출'}>확신해요 · 제출</button>
          </div></>}
      </>}
    </section>
    {verifying&&<details className="learn-help"><summary>점검 기록 관리</summary>
      <ConfirmErase label="점검 기록 지우고 다시 시작" description="처음 고른 답과 다시 푼 기록이 모두 사라져요. 강의 진도는 유지돼요. 지운 답은 되돌릴 수 없어요." busy={busy} onApprove={async()=>{
        if(await send('reset')){choose(0);open(null);history.replaceState(null,'',location.pathname);}
      }}/></details>}
  </>;
}
