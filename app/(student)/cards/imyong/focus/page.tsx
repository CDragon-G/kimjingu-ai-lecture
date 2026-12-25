'use client';
import {useState} from 'react';
import {CardStatusText, type CardStatus} from '@/components/ImyongCardsLink';
import {StudentActivity,useProgress} from '@/components/StudentActivity';
import {cards,units} from '@/lib/imyongQuestions';

type Attempt={id:number;gaps:number[];level:number;date:string;manual:boolean;skip:boolean;again:boolean;overridden?:boolean};
type Item={i:number;ids:number[];retry:boolean};
type Basic={history:Attempt[];unit:number;records:Record<string,unknown>;steps:object;marks:number[];amount:number;plan:null;cursor:null;talks:object};
type Result={kind:string;date:string;next:string;terms:{i:number;j:number;ok:boolean}[]};
type Progress=CardStatus & {state:Basic & {
  focus:Record<string,{due:string;ok:boolean}>;
  round:{kind:string;queue:Item[];last:(Item & {failed:number[]})|null}|null;
  firstResult:Result|null;lastResult:Result|null;
}};
const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
const word=(i:number,j:number)=>cards[i][1][j].split('|')[0];
const clean=(s:string)=>s.normalize('NFC').toLowerCase().replace(/[\s.,·]/g,'');
const missed=(i:number,ids:number[],text:string[])=>ids.filter(j=>
  !cards[i][1][j].split('|').some(v=>clean(text[j]||'')===clean(v)));

function patterns(state:Progress['state']){
  return cards.flatMap((card,i)=>{
    const recent=state.history.filter(e=>e.id===i&&!e.again&&!e.manual&&!e.skip&&!e.overridden).slice(-5);
    return card[1].flatMap((_,j)=>{
      const count=recent.filter(e=>e.gaps.includes(j)).length;
      if(count<2||!recent.slice(-2).some(e=>e.gaps.includes(j)))return [];
      const due=state.focus[i+'_'+j]?.due;
      return [{i,j,count,due,ready:!due||due<=today()}];
    });
  }).sort((a,b)=>Number(b.ready)-Number(a.ready)||b.count-a.count);
}

export default function Focus(){
  return <StudentActivity title="개인별 집중 복습" path="/cards/imyong/focus/">{id=><Drill key={id} member={id}/>}</StudentActivity>;
}

function Drill({member}:{member:string}){
  const {data,busy,status,send}=useProgress<Progress>('imyong_cards',member);
  const [selected,select]=useState<number|null>(null);
  const [values,fill]=useState<string[]>([]);
  const [result,grade]=useState<number[]|null>(null);
  const [pause,setPause]=useState(false);
  const [receipt,show]=useState<'firstResult'|'lastResult'|null>(null);
  const [unit,pickUnit]=useState<number|null>(null);
  if(!data)return status;
  const {state,used,paid}=data;
  const {round,focus,firstResult,lastResult,...basic}=state;
  const active=patterns(state);
  const chapter=unit??basic.unit;
  const ongoing=round&&!pause;
  const last=ongoing?round.last:null;
  const task=ongoing?last??round.queue[0]:null;
  const id=task?.i??selected;
  const failed=task?last?.failed??null:result;
  const finished=receipt?state[receipt]:null;
  const locked=used&&!paid;
  function switchTo(i:number|null){
    select(i);fill([]);grade(null);show(null);setPause(true);
  }
  const gate=<div className="notice stack">
    <b>첫 묶음 완료 · 다음 묶음은 구독으로</b>
    <p className="small">신규 구독은 준비 중입니다. 결제는 발생하지 않아요. 놓친 표현 확인과 한 장씩 다시 쓰기는 계속 무료예요.</p>
  </div>;

  if(id!==null){
    const [prompt,terms,answer,hint]=cards[id];
    const ids=task?.ids??terms.map((_,i)=>i);
    async function submit(){
      if(id===null||busy)return;
      const gaps=missed(id,ids,values);
      if(task){
        if(await send('answer',{p_payload:{failed:gaps}}))fill([]);
      }else{
        const event:Attempt={id,gaps,date:today(),level:gaps.length?1:3,manual:false,skip:false,again:false};
        const next={...basic,unit:Math.floor(id/3),history:[...basic.history.slice(-499),event]};
        if(await send('save',{p_payload:{basic:next}})){grade(gaps);fill([]);}
      }
    }
    async function next(){
      if(await send('next')){
        fill([]);grade(null);
        if(round?.queue.length===0){switchTo(null);show('lastResult');}
      }
    }
    return <>
      {status}
      <section className="card stack">
        <div className="row-between wrap"><span className="chip">{task?(task.retry?'재도전':round?.kind==='trial'?'무료 첫 묶음':'구독 집중 복습'):'한 장씩 무료'}</span>
          <span className="small muted">{units[Math.floor(id/3)]} · {id+1}번</span></div>
        <h2 style={{fontSize:19,lineHeight:1.55}}>{prompt}</h2>
        {failed!==null?<div className="stack">
          <strong role="status">{failed.length?'다시 볼 표현 '+failed.length+'개':'빈칸을 모두 채웠어요!'}</strong>
          {ids.map(j=><div key={j} className={'notice '+(failed.includes(j)?'amber':'')}>{j+1}번 · {word(id,j)} {failed.includes(j)?' · 다시 보기':' ✓'}</div>)}
          <p className="small"><b>예시 답안</b>　{answer}</p><p className="small muted">{hint}</p>
          {task?<button className="btn primary" disabled={busy} onClick={next}>{round?.queue.length?'다음 빈칸':'묶음 결과 보기'}</button>:
            <><button className="btn primary" disabled={busy} onClick={()=>switchTo(null)}>놓친 표현 확인하기</button>
            <button className="btn" disabled={busy} onClick={()=>switchTo(id)}>이 카드 다시 쓰기</button>
            <button className="btn" disabled={busy} onClick={()=>{pickUnit(Math.floor(((id+1)%cards.length)/3));switchTo((id+1)%cards.length);}}>다음 카드 →</button></>}
        </div>:<form className="stack" onSubmit={e=>{e.preventDefault();void submit();}}>
          <p className="small muted">빈칸마다 핵심 용어 하나씩 순서대로 적으세요. 모르면 비워 두세요.</p>
          {terms.map((_,j)=>ids.includes(j)?<label className="small bold" key={j}>{j+1}번 빈칸
            <input className="input" style={{fontSize:16}} autoComplete="off" maxLength={70} value={values[j]||''}
              disabled={busy} onChange={e=>{const v=values.slice();v[j]=e.currentTarget.value;fill(v);}}/></label>:
            <div className="notice gray small" key={j}>{j+1}번 · {word(id,j)}</div>)}
          <button className="btn primary" disabled={busy} type="submit">{ids.some(j=>values[j]?.trim())?'답 확인하기':'모르겠어요 · 답 확인'}</button>
          <p className="xs muted">입력한 글은 이 화면에서만 비교합니다. 채점한 뒤에는 빈칸별 결과가 계정에 저장돼요.</p>
        </form>}
        {(task||failed===null)&&<button className="btn ghost" disabled={busy} onClick={()=>switchTo(null)}>{task?'잠시 멈추고 목록으로':'목록으로'}</button>}
      </section>
    </>;
  }
  if(finished)return <>
    {status}
    <section className="card stack">
      <span className="eyebrow">{finished.date} · {finished.kind==='trial'?'무료 첫 묶음':'구독 집중 복습'}</span>
      <h2 className="section-title">빈칸 {finished.terms.length}개 중 {finished.terms.filter(t=>t.ok).length}개를 채웠어요.</h2>
      {finished.terms.map(t=><div className={'notice '+(t.ok?'':'amber')} key={t.i+'_'+t.j}>{word(t.i,t.j)} · {t.ok?finished.next+' 복습 추천':'한 번 더 연습해 보세요.'}</div>)}
      {locked&&gate}
      <button className="btn primary" onClick={()=>switchTo(null)}>내 복습 목록으로</button>
    </section>
  </>;
  return <>
    {status}
    <section className="card stack" style={{background:'#f4faf8',borderColor:'#cfe4df'}}>
      <div className="row-between wrap"><h2 className="section-title">반복해서 놓친 표현 {active.length}개</h2><span className="chip">무료 분석</span></div>
      <p className="small">카드마다 최근 5회 중 두 번 이상 놓친 표현을 모아요. 최근 두 번 모두 맞히면 목록에서 빠져요.</p>
      {active.length===0&&<p className="small bold">아래에서 카드 한 장을 골라 답을 써 보세요. 복습할 표현이 모이면 첫 묶음이 열려요.</p>}
      {active.map(t=><button className="btn" key={t.i+'_'+t.j} disabled={busy} onClick={()=>switchTo(t.i)}
        style={{justifyContent:'space-between',flexWrap:'wrap',textAlign:'left',padding:'10px 12px'}}>
        <span>{word(t.i,t.j)} · {t.count}회</span><span className="small">{!t.ready?t.due+' · ':''}한 장씩 무료 →</span></button>)}
      {locked?gate:<>
        <p className="small">{round?'완료한 답부터 저장했어요. 같은 묶음을 이어서 풀 수 있어요.':paid?'현재 이용권으로 집중 복습할 수 있어요.':'첫 묶음은 계정당 한 번 무료예요. 최대 세 장과 재도전이 포함돼요. 두 번째부터는 구독이 필요하며 신규 구독은 준비 중입니다.'}</p>
        {(round||active.some(t=>t.ready))?<button className="btn primary" disabled={busy} onClick={async()=>{
          if(await send('start')){switchTo(null);setPause(false);}
        }}>{round?'묶음 이어서 풀기':paid?'집중 복습 시작':'첫 묶음 무료로 풀기'}</button>:active.length>0&&<b>오늘 복습을 마쳤어요.</b>}
      </>}
      <div className="row wrap">
        {firstResult&&<button className="btn sm" onClick={()=>show('firstResult')}>무료 첫 묶음 결과</button>}
        {lastResult?.kind==='paid'&&<button className="btn sm" onClick={()=>show('lastResult')}>최근 복습 결과</button>}
      </div>
    </section>
    <section className="card stack">
      <h2 className="section-title">한 장씩 쓰기 · 무료</h2>
      <div className="row wrap">{units.map((name,k)=><button key={k} aria-pressed={chapter===k} disabled={busy} className={'btn sm '+(chapter===k?'primary':'')} onClick={()=>pickUnit(k)}>{name}</button>)}</div>
      {cards.map(([prompt],i)=>Math.floor(i/3)===chapter&&<button disabled={busy} className="btn" key={i} onClick={()=>switchTo(i)}
        style={{textAlign:'left',padding:'14px',justifyContent:'flex-start',lineHeight:1.6}}>{i+1}. {prompt}</button>)}
    </section>
    <section className="card stack"><b>내 이용권</b><CardStatusText value={data}/>
      <button className="btn ghost sm" disabled={busy} onClick={async()=>{
        if(confirm('카드 기록과 진행 중인 묶음을 지울까요? 시작한 무료 묶음은 사용 처리되며 무료 횟수는 되돌릴 수 없어요.')&&await send('erase')){switchTo(null);pickUnit(null);}
      }}>카드 학습 기록 초기화</button>
    </section>
  </>;
}
