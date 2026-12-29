'use client';
import { Mascot, StudyIcon } from '@/components/StudyArt';
import ui from '@/components/Practice.module.css';
import styles from './focus.module.css';
import ConfirmErase from '@/components/ConfirmErase';
import {useEffect,useState} from 'react';
import {CardStatusText, type CardStatus} from '@/components/ImyongCardsLink';
import {StudentActivity,useProgress,useStepFocus} from '@/components/StudentActivity';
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
  return <StudentActivity title="임용 암기카드" path="/cards/imyong/focus/">{id=><Drill key={id} member={id}/>}</StudentActivity>;
}

function Drill({member}:{member:string}){
  const {data,busy,status,send}=useProgress<Progress>('imyong_cards',member);
  const [selected,select]=useState<number|null>(null);
  const [values,fill]=useState<string[]>([]);
  const [result,grade]=useState<number[]|null>(null);
  const [pause,setPause]=useState(false);
  const [receipt,show]=useState<'firstResult'|'lastResult'|null>(null);
  const [unit,pickUnit]=useState<number|null>(null);
  const dirty=values.some(v=>v?.trim());
  useEffect(()=>{
    if(!dirty)return;
    const guard=(e:Event)=>{
      if(!window.confirm('채점하지 않은 답은 사라져요. 다른 화면으로 이동할까요?')){
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onLink=(e:MouseEvent)=>{
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const a=e.target instanceof Element?e.target.closest('a[href]'):null;
      if(!(a instanceof HTMLAnchorElement)||a.target==='_blank'||a.hasAttribute('download'))return;
      if(a.pathname===location.pathname&&a.search===location.search)return;
      guard(e);
    };
    document.addEventListener('click',onLink,true);
    window.addEventListener('kjg-study-leave',guard);
    return ()=>{
      document.removeEventListener('click',onLink,true);
      window.removeEventListener('kjg-study-leave',guard);
    };
  },[dirty]);
  const heading=useStepFocus([data?.revision,selected,result!==null,pause,receipt].join('/'));
  // Android can keep the page scrolled after the second field loses its keyboard.
  // Restore only when the whole card fits. Leave long cards and zoomed views alone.
  useEffect(()=>{
    const viewport=window.visualViewport;
    if(!viewport)return;
    let frame=0;
    const fitCard=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const card=heading.current?.closest('section.card');
        if(!card?.querySelector('form input') || viewport.scale!==1 ||
           viewport.width>860 || window.scrollY<=0)return;
        const menu=document.querySelector('.s-bottom');
        const available=viewport.height-(menu?.getBoundingClientRect().height??0);
        if(card.getBoundingClientRect().bottom+window.scrollY+4<=available){
          window.scrollTo({top:0,behavior:'instant'});
        }
      });
    };
    viewport.addEventListener('resize',fitCard);
    return ()=>{
      viewport.removeEventListener('resize',fitCard);
      cancelAnimationFrame(frame);
    };
  },[heading]);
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
  const locked=used&&!paid&&!round;
  const lastCard = state.history.at(-1)?.id;
  const suggested = lastCard === undefined ? 0 : (lastCard + 1) % cards.length;
  const canReview = Boolean(round || active.some(t=>t.ready)) && !locked;
  function switchTo(i:number|null){
    select(i);fill([]);grade(null);show(null);setPause(true);
  }
  const gate=<div className="notice stack">
    <b>무료 첫 묶음을 사용했어요</b>
    <p className="small">두 번째 묶음부터 이용권이 필요해요. 신규 구독은 준비 중이며 자동 결제되지 않아요. 한 장씩 답을 쓰거나 틀린 용어를 확인하는 건 계속 무료예요.</p>
  </div>;

  if(id!==null){
    const [prompt,terms,answer,hint]=cards[id];
    const ids=task?.ids??terms.map((_,i)=>i);
    // 입력값은 반응에 쓰지 않고, 저장된 채점에서 한 칸이라도 틀리면 격려합니다.
    const mood=busy||!ids.length?'idle':failed===null?(task?'progress':'idle'):failed.length?'encourage':'correct';
    const fox=<Mascot className={styles.fox} mood={mood} still={failed===null} reactionKey={id+'-'+data.revision}/>;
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
        <div className="row-between wrap"><span className="chip">{task?(task.retry?'재도전':round?.kind==='trial'?'무료 첫 묶음':'이용권으로 집중 복습'):'한 장씩 연습 · 무료'}</span>
          <span className="small muted">{units[Math.floor(id/3)]} · {id+1}번</span></div>
        <h2 className="learn-question" tabIndex={-1} ref={heading}>{prompt}</h2>
        {failed!==null?<div className="stack">
          <div className={ui.heading}>
            {fox}<strong role="status">{failed.length?'다시 볼 용어 '+failed.length+'개':'모든 용어를 맞혔어요!'}</strong>
          </div>
          {ids.map(j=><div key={j} className={'notice '+(failed.includes(j)?'amber':'')}>{j+1}번 · {word(id,j)} {failed.includes(j)?' · 다시 연습':' · 정답 ✓'}</div>)}
          <p className="small"><b>예시 답안</b>　{answer}</p><p className="small muted">{hint}</p>
          {task?<button className="btn primary" disabled={busy} onClick={next}>{round?.queue.length?'다음 빈칸':'묶음 결과 보기'}</button>:
            <><button className="btn primary" disabled={busy} onClick={()=>switchTo(null)}>자주 틀린 용어 보기</button>
            <button className="btn" disabled={busy} onClick={()=>switchTo(id)}>이 카드 다시 쓰기</button>
            <button className="btn" disabled={busy} onClick={()=>{pickUnit(Math.floor(((id+1)%cards.length)/3));switchTo((id+1)%cards.length);}}>다음 카드 →</button></>}
        </div>:<form className="stack" onKeyDown={e=>{
          if(e.key==='Enter'&&(e.nativeEvent.isComposing||e.nativeEvent.keyCode===229))e.preventDefault();
        }} onSubmit={e=>{e.preventDefault();void submit();}}>
          <div className={ui.heading}>
            {fox}<p className="small muted">순서대로 답을 쓰세요. 빈칸도 오답으로 기록돼요.</p>
          </div>
          {terms.map((_,j)=>ids.includes(j)?<label className="learn-blank" key={j}>{j+1}번 빈칸
            <input className="input" style={{fontSize:16}} autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={70} value={values[j]||''}
              disabled={busy} onChange={e=>{const v=values.slice();v[j]=e.currentTarget.value;fill(v);}}/></label>:
            <div className="notice gray small" key={j}>{j+1}번 · {word(id,j)}</div>)}
          <button className="btn primary" disabled={busy} type="submit" aria-label={(id+1)+'번 카드, '+(dirty?'채점하고 결과 저장':'빈칸으로 채점하고 답 보기')}>{dirty?'채점하고 결과 저장':'빈칸으로 채점하고 답 보기'}</button>
          <p className="xs muted">채점 결과만 저장해요. 입력한 글은 저장하지 않아요.</p>
        </form>}
        {(task||failed===null)&&<button className="btn ghost" disabled={busy} onClick={()=>{
          if(!dirty||confirm('채점하지 않은 답은 사라져요. 목록으로 돌아갈까요?'))switchTo(null);
        }}>{task?'잠시 멈추고 목록으로':'목록으로'}</button>}
      </section>
    </>;
  }
  if(finished)return <>
    {status}
    <section className="card stack">
      <span className="eyebrow">{finished.date} · {finished.kind==='trial'?'무료 첫 묶음':'이용권으로 집중 복습'}</span>
      <div className={ui.heading}>
        <Mascot className={styles.fox} reactionKey={data.revision}
          mood={busy||!finished.terms.length?'idle':finished.terms.every(t=>t.ok===true)?'complete':'encourage'}/>
        <h2 ref={heading} tabIndex={-1} className="section-title">빈칸 {finished.terms.length}개 중 {finished.terms.filter(t=>t.ok).length}개를 맞혔어요.</h2>
      </div>
      {finished.terms.map(t=><div className={'notice '+(t.ok?'':'amber')} key={t.i+'_'+t.j}>{word(t.i,t.j)} · {t.ok?finished.next+' 복습 추천':'한 번 더 연습해 보세요.'}</div>)}
      {locked&&gate}
      <button className="btn primary" onClick={()=>switchTo(null)}>내 복습 목록으로</button>
    </section>
  </>;
  return <>
    {status}
    <section className={ui.focusCard}>
      <div className={ui.heading}>
        {round?<Mascot className={styles.fox} mood={busy?'idle':'progress'} reactionKey={data.revision}/>:
          <StudyIcon name={canReview?'review':'cards'} size={54}/>}
        <div>
          <h2 ref={heading} tabIndex={-1}>{canReview?(round?'풀던 묶음이 있어요':'복습할 용어 '+active.filter(t=>t.ready).length+'개'):units[Math.floor(suggested/3)]}</h2>
          <p>{canReview?(round?'지난번 답 다음부터 계속해요.':paid?'이용권으로 집중 복습할 수 있어요.':'첫 묶음은 계정당 한 번 무료예요.'):('추천 '+(suggested+1)+'번 · 한 장씩 계속 무료')}</p>
        </div>
      </div>
      {canReview?<>{!paid&&!round&&<p>시작하면 무료 1회를 사용해요. 최대 3장과 재도전을 포함하고, 다음 묶음부터 이용권이 필요해요. 신규 구독은 준비 중이에요.</p>}
        <button type="button" className="btn primary" disabled={busy} onClick={async()=>{
          if(await send('start')){switchTo(null);setPause(false);}
        }}>{round?'묶음 이어서 풀기':paid?'집중 복습 시작':'첫 묶음 무료로 풀기'}</button>
      </>:<button type="button" className="btn primary" disabled={busy}
         onClick={()=>{pickUnit(Math.floor(suggested/3));switchTo(suggested);}}>
          {suggested+1}번 카드에 답 쓰기
        </button>}
    </section>
    {locked&&gate}
    <section className={ui.group}>
      <div className="row-between wrap"><h2>자주 틀린 용어 {active.length}개</h2><span className="chip">계속 무료</span></div>
      {active.length===0?<p className="small muted">같은 카드에서 두 번 이상 놓친 용어를 여기에 모아요.</p>:
        !canReview&&!locked&&<p className="small">오늘 복습을 마쳤어요.</p>}
      {active.map(t=><button className="btn" key={t.i+'_'+t.j} disabled={busy} onClick={()=>switchTo(t.i)}
        style={{justifyContent:'space-between',flexWrap:'wrap',textAlign:'left',padding:'10px 12px'}}>
        <span>{word(t.i,t.j)} · {t.count}번 틀림</span><span className="small">{!t.ready?t.due+' 복습 예정 · ':''}무료로 연습 →</span></button>)}
      {(firstResult||lastResult?.kind==='paid')&&<div className="row wrap">
        {firstResult&&<button className="btn sm" onClick={()=>show('firstResult')}>무료 첫 묶음 결과</button>}
        {lastResult?.kind==='paid'&&<button className="btn sm" onClick={()=>show('lastResult')}>최근 복습 결과</button>}
      </div>}
      <details className="learn-help"><summary>어떤 용어가 모이나요?</summary>
        <p>같은 카드에서 최근 5번 중 2번 이상 틀리고, 마지막 2번 중에도 한 번 이상 틀린 용어예요. 집중 복습에서 푼 답은 제외해요.</p>
      </details>
    </section>
    <details className={ui.fold}>
      <summary>다른 카드 고르기 · {cards.length}장</summary>
      <div className="learn-tabs learn-units" role="group" aria-label="단원 선택">{units.map((name,k)=><button key={k} aria-pressed={chapter===k} disabled={busy} className={'btn sm '+(chapter===k?'primary':'')} onClick={()=>pickUnit(k)}>{name}</button>)}</div>
      {cards.map(([prompt],i)=>Math.floor(i/3)===chapter&&<button disabled={busy} className="btn" key={i} onClick={()=>switchTo(i)}
        style={{textAlign:'left',padding:'14px',justifyContent:'flex-start',lineHeight:1.6}}>{i+1}. {prompt}</button>)}
    </details>
    <details className={ui.fold}><summary>내 이용권과 기록 관리</summary><CardStatusText value={data}/>
      {!paid&&<p className="small">{used?'첫 묶음 무료 기회를 사용했어요.':round?'이미 시작한 첫 묶음은 재도전까지 무료예요.':'첫 묶음은 이용권 없이 계정당 1회 무료예요. 최대 3장이고 재도전도 포함돼요.'} 두 번째부터는 이용권이 필요해요. 신규 구독은 준비 중이며 자동 결제되지 않아요.</p>}
      <details className="learn-help"><summary>학습 기록 관리</summary>
      <p className="small">카드별 채점 기록과 복습 결과, 진행 중인 묶음이 사라져요. 무료 묶음은 시작한 후 기록을 지워도 다시 받을 수 없어요.</p>
      <ConfirmErase label="카드 학습 기록 모두 지우기" description="카드 학습 기록과 진행 중인 묶음이 사라져요. 시작한 무료 묶음은 사용한 것으로 처리돼요. 이 작업은 되돌릴 수 없어요." busy={busy} onApprove={async()=>{
        if(await send('erase')){switchTo(null);pickUnit(null);}
      }}/></details>
    </details>
  </>;
}
