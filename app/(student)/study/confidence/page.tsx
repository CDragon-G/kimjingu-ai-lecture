'use client';
import {useState} from 'react';
import {StudentActivity,useProgress,useStepFocus} from '@/components/StudentActivity';
import ConfirmErase from '@/components/ConfirmErase';
import {bank} from '@/lib/confidenceQuestions';
import {Mascot,StudyIcon} from '@/components/StudyArt';
import styles from './confidence.module.css';

type RecordData={revision:number;answers:[number,boolean][];retries:number[]};
const labels=['틀렸는데 확신함','틀렸고 헷갈림','맞았지만 헷갈림','맞았고 확신함'];
const rankHelp=[
  '맞다고 확신했지만 틀렸어요. 관련 강의 장면을 먼저 확인하세요.',
  '헷갈려서 틀렸어요. 해설을 읽고 다시 풀어 보세요.',
  '맞혔지만 확신하지 못했어요. 왜 맞는지 설명해 보세요.',
  '확신한 답이 맞았어요. 다음 개념으로 넘어가도 좋아요.',
];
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
    if(typeof window==='undefined')return null;
    const v=new URLSearchParams(window.location.search).get('review');
    return v&&/^[0-3]$/.test(v)?Number(v):null;
  });
  const [retrying,retry]=useState(false);
  const step=useStepFocus([data?.revision,active,retrying].join('/'),
    active!==null && !retrying && data?.answers.length===bank.length);
  if(!data)return status;
  const {answers,retries}=data;
  const count=answers.length;
  const rank=(i:number)=>answers[i][0]===bank[i].a?(answers[i][1]?3:2):(answers[i][1]?0:1);
  const done=count===bank.length;
  const order=bank.map((_,i)=>i).sort((a,b)=>done?rank(a)-rank(b):0);
  const firstWeak=done?order.find(i=>rank(i)<3&&retries[i]!==bank[i].a):undefined;
  const outcome=(i:number)=>{
    const n=rank(i);
    const action=retries[i]===bank[i].a?'다시 풀어 맞음':retries[i]>=0?'다시 풀어 틀림':i===firstWeak?'먼저 복습':'';
    return <span className={styles.outcome} data-rank={n}><span aria-hidden="true">{n<2?'✕':'✓'} </span>{labels[n]}{action&&<span> · {action}</span>}</span>;
  };
  const idx=!done?count:active??firstWeak??order[0];
  const q=bank[idx];
  const recheck=done&&retries[idx]>=0;
  const verifying=done&&!retrying;
  // 네 문제를 제출하기 전에는 저장한 개수만, 해설에서는 선택한 문항의 마지막 채점만 반영합니다.
  const graded=verifying&&!busy ? (recheck?retries[idx]:answers[idx][0]) : null;
  const mood=graded===null ? (count?'progress':'idle') : graded===q.a?'correct':'encourage';
  const atSummary=verifying&&active===null&&!recheck;
  const fox=<Mascot className={verifying?styles.fox:styles.stepFox} mood={mood} still={graded===null}
    reactionKey={verifying?idx+'-'+data.revision:count}/>;
  const choose=(i:number)=>{open(i);retry(false);pick(-1);};
  async function submit(sure?:boolean){
    if(choice<0||busy)return;
    if(await send(done?'retry':'submit',{p_idx:idx,p_pick:choice,p_sure:sure})){
      pick(-1);retry(false);if(done)open(idx);
    }
  }
  return <div className={styles.quiz}>
    {status}
    {verifying ? <section className={styles.summary}>
      <div className={atSummary?styles.resultTitle:undefined}>
        <div>
          <h2 className={styles.score} tabIndex={-1} ref={atSummary?step:undefined}>
            처음에 {bank.length}문제 중 {order.filter(i=>rank(i)>1).length}개 맞혔어요
          </h2>
          <p>{firstWeak===undefined?'문제를 눌러 해설을 확인하세요.':(firstWeak+1)+'번부터 다시 보세요. '+(rank(firstWeak)===0?'확신했지만 틀린 문제예요.':'헷갈렸던 문제예요.')}</p>
        </div>
        {atSummary&&fox}
      </div>
      <div className={styles.results} role="group" aria-label="처음 답과 다시 푼 결과">
        {order.map(i=><button type="button" key={i} aria-pressed={i===idx} disabled={busy}
          onClick={()=>{choose(i);if(idx===i)document.getElementById('answer-detail')?.focus();}}>
          <strong>{i+1}번 · {bank[i].scene}</strong>{outcome(i)}
        </button>)}
      </div>
      <details className={styles.help}>
        <summary>네 가지 결과는 어떻게 나뉘나요?</summary>
        <p>처음 고른 답과 확신 정도를 함께 봐요. 다시 풀어도 처음 점수는 유지돼요.</p>
        <dl>{labels.map((label,i)=><div key={label}><dt>{label}</dt><dd>{rankHelp[i]}</dd></div>)}</dl>
      </details>
    </section> : !done ? <div className={styles.progress}>
      <div className={styles.line}>
        {fox}
        <span>발달심리 · {Number(q.lecture.slice(-2))}강</span><b>{idx+1} / {bank.length}</b>
      </div>
      <div className={styles.steps} role="progressbar" aria-label="저장한 답"
        aria-valuenow={count} aria-valuemin={0} aria-valuemax={bank.length}>
        {bank.map((_,i)=><span key={i} className={i<count?styles.saved:i===idx?styles.now:undefined}/>)}
      </div>
    </div> : <p className={styles.line}>{fox}다시 풀기 · {idx+1}번</p>}
    <section className={styles.card} key={idx+'-'+retrying}>
      <div className={verifying&&!atSummary?styles.resultTitle:undefined}>
        <h2 className={styles.question} id="answer-detail" tabIndex={-1} ref={atSummary?undefined:step}>{q.q}</h2>
        {verifying&&!atSummary&&fox}
      </div>
      {verifying ? <>
        <p className={styles.first}>처음 고른 답　{q.o[answers[idx][0]]}</p>
        {recheck&&<div role="status" className={styles.feedback}>{retries[idx]===q.a?'이번엔 맞혔어요!':'한 번 더 확인해 보세요.'}　{q.o[retries[idx]]}</div>}
        <div className={styles.answer}><strong>정답　{q.o[q.a]}</strong><p>{q.e}</p></div>
        <details className={styles.help} key={'terms-'+idx}><summary>시험 용어 쉽게 보기</summary>
          {idx===1&&<p><b>두미는 머리에서 발로, 근원은 몸의 중심에서 바깥쪽으로 발달해요.</b></p>}
          {idx===3&&<p><b>동화는 기존 생각의 틀을 유지하고, 조절은 그 틀을 바꿔요.</b></p>}
          <dl>{explanations[idx].map(([name,desc])=><div key={name}><dt>{name}</dt><dd>{desc}</dd></div>)}</dl>
        </details>
        <details className={styles.help} key={'why-'+idx}><summary>{q.wq}</summary><p>{q.wa}</p></details>
        <a className={styles.video} href={'/lectures/play/?id='+q.lecture+'&scene='+(q.si+1)+'&check='+idx}>
          <span aria-hidden="true"><StudyIcon name="play" size={32}/></span>
          <span>{Number(q.lecture.slice(-2))}강 · {q.scene} 관련 강의 장면 다시 보기 →</span>
        </a>
        {recheck&&retries[idx]===q.a&&firstWeak!==undefined ?
          <><button type="button" className={styles.primary} disabled={busy} onClick={()=>choose(firstWeak)}>{firstWeak+1}번 약점 복습하기</button>
            <button type="button" className={styles.secondary} disabled={busy} aria-label={(idx+1)+'번 문제 다시 풀기'} onClick={()=>retry(true)}>다시 풀기</button></> :
          <button type="button" className={styles.primary} disabled={busy} aria-label={(idx+1)+'번 문제 다시 풀기'} onClick={()=>retry(true)}>다시 풀기</button>}
        {order.indexOf(idx)<order.length-1&&<button type="button" className={styles.secondary} disabled={busy} onClick={()=>choose(order[order.indexOf(idx)+1])}>다음 문제 해설 보기</button>}
      </> : <>
        <div className={styles.options} role="group" aria-labelledby="answer-detail" aria-describedby="term-note">
          {(done?[1,3,0,2]:[0,1,2,3]).map((i,k)=><button type="button" key={i} disabled={busy} aria-pressed={choice===i}
            aria-label={(idx+1)+'번 문제, 보기 '+(k+1)+'. '+q.o[i]} onClick={()=>pick(i)}>
            <span aria-hidden="true" className={styles.index}>{choice===i?'✓':k+1}</span>
            <span>{q.o[i]}</span>
          </button>)}
        </div>
        {done ? <>
          <button type="button" className={styles.primary} disabled={choice<0||busy} aria-label={(idx+1)+'번 문제 다시 채점하기'} onClick={()=>submit()}>다시 채점하기</button>
          <button type="button" className={styles.secondary} disabled={busy} onClick={()=>choose(idx)}>해설로 돌아가기</button>
        </> : <>
          <p className={styles.instruction} id="sure-help" aria-live="polite" aria-atomic="true">
            {choice<0?'먼저 답을 고르세요.':(choice+1)+'번 선택 · 확신 정도를 눌러 '+(count===bank.length-1?'결과를 보세요.':'다음 문제로 넘어가세요.')}
          </p>
          <div className={styles.submits} role="group" aria-label="내 답에 얼마나 확신하나요?" aria-describedby="sure-help">
            <button type="button" disabled={choice<0||busy} onClick={()=>submit(false)} aria-label={String(idx+1)+'번 헷갈려요 · 제출'}>헷갈려요 · 제출</button>
            <button type="button" disabled={choice<0||busy} onClick={()=>submit(true)} aria-label={String(idx+1)+'번 확신해요 · 제출'}>확신해요 · 제출</button>
          </div>
        </>}
        <p id="term-note" className={styles.termNote}>시험 용어는 {done?'다시 채점한 뒤':'네 문제를 모두 제출한 뒤'} 해설에서 확인해요.</p>
      </>}
    </section>
    {verifying&&<details className={styles.help}><summary>점검 기록 관리</summary>
      <ConfirmErase label="점검 기록 지우고 다시 시작" description="처음 고른 답과 다시 푼 기록이 모두 사라져요. 강의 진도는 유지돼요. 지운 답은 되돌릴 수 없어요." busy={busy} onApprove={async()=>{
        if(await send('reset')){choose(0);open(null);history.replaceState(null,'',location.pathname);}
      }}/></details>}
  </div>;
}
