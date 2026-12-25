'use client';
import {useState} from 'react';
import {StudentActivity,useProgress} from '@/components/StudentActivity';
import {bank} from '@/lib/confidenceQuestions';

type RecordData={revision:number;answers:[number,boolean][];retries:number[]};
const labels=['확신한 오답','헷갈린 오답','헷갈린 정답','확신한 정답'];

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
  if(!data)return status;
  const {answers,retries}=data;
  const count=answers.length;
  const rank=(i:number)=>answers[i][0]===bank[i].a?(answers[i][1]?3:2):(answers[i][1]?0:1);
  const order=bank.map((_,i)=>i).sort((a,b)=>count===4?rank(a)-rank(b):0);
  const idx=count<4?count:active??order.find(i=>rank(i)<3&&retries[i]!==bank[i].a)??order[0];
  const q=bank[idx];
  const done=count===4;
  const recheck=done&&retries[idx]>=0;
  const verifying=done&&!retrying;
  const choose=(i:number)=>{open(i);retry(false);pick(-1);};
  async function submit(sure?:boolean){
    if(choice<0||busy)return;
    if(await send(done?'retry':'submit',{p_idx:idx,p_pick:choice,p_sure:sure})){
      pick(-1);retry(false);if(done)open(idx);
    }
  }
  return <>
    {status}
    {done?<section className="card stack">
      <div className="row-between wrap"><h2 className="section-title">첫 답 {order.filter(i=>rank(i)>1).length} / 4 정답</h2>
        <span className="chip amber">확신한 오답 {order.filter(i=>rank(i)===0).length}개</span></div>
      <p className="small">확신한 오답부터 살펴보세요. 다시 풀어도 첫 답은 유지돼요.</p>
      {order.map(i=><button className={'btn '+(idx===i?'soft':'')} key={i} style={{justifyContent:'space-between',textAlign:'left',padding:'10px 12px',flexWrap:'wrap'}}
        aria-pressed={i===idx} onClick={()=>choose(i)} disabled={busy}>
        <span>{i+1}. {bank[i].scene}</span><span>{labels[rank(i)]}{retries[i]===bank[i].a?' · 해결 ✓':retries[i]>=0?' · 재도전':''}</span></button>)}
    </section>:<><div className="row-between"><span className="eyebrow">발달심리 · 첫 답</span><b>{idx+1} / 4</b></div>
      <div className="bar"><span style={{width:count*25+'%'}}/></div></>}
    <section className="card stack" key={idx}>
      <h2 style={{fontSize:19,lineHeight:1.6}}>{q.q}</h2>
      {verifying?<><p className="small">첫 답　{q.o[answers[idx][0]]}</p>
        {recheck&&<div role="status" className="notice">{retries[idx]===q.a?'이번엔 맞혔어요!':'한 번 더 확인해 보세요.'}　{q.o[retries[idx]]}</div>}
        <div className="notice stack"><b>정답　{q.o[q.a]}</b><p>{q.e}</p></div>
        <details><summary>{q.wq}</summary><p className="small">{q.wa}</p></details>
        <a className="btn soft" href={'/lectures/play/?id='+q.lecture+'&scene='+(q.si+1)+'&check='+idx}>{Number(q.lecture.slice(-2))}강 · {q.scene} 장면 다시 보기 →</a>
        <button className="btn primary" disabled={busy} onClick={()=>retry(true)}>다시 풀기</button>
      </>:<>
        {(done?[1,3,0,2]:[0,1,2,3]).map((i,k)=><button className={'btn '+(choice===i?'soft':'')} key={i} disabled={busy} aria-pressed={choice===i}
          style={{textAlign:'left',justifyContent:'flex-start',padding:'12px 14px',lineHeight:1.55,borderColor:choice===i?'var(--brand)':undefined}}
          onClick={()=>pick(i)}>{k+1}. {q.o[i]}</button>)}
        {done?<button className="btn primary" disabled={choice<0||busy} onClick={()=>submit()}>다시 채점하기</button>:
          <><p className="small">{choice<0?'답을 먼저 고르세요.':'이 답에 얼마나 확신하나요? 선택하면 답이 저장돼요.'}</p>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            <button className="btn" disabled={choice<0||busy} onClick={()=>submit(false)}>헷갈려요</button>
            <button className="btn primary" disabled={choice<0||busy} onClick={()=>submit(true)}>확신해요</button>
          </div></>}
      </>}
    </section>
    {done&&<button className="btn ghost" disabled={busy} onClick={async()=>{
      if(confirm('첫 답과 재도전 기록을 지우고 네 문제를 다시 풀까요?')&&await send('reset')){choose(0);open(null);history.replaceState(null,'',location.pathname);}
    }}>처음부터 새로 점검</button>}
  </>;
}
