'use client';
import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import { StudyIcon } from '@/components/StudyArt';
import ui from '@/components/Practice.module.css';
import Link from 'next/link';
import {useAccount} from '@/components/AccountProvider';
import {useLectureIdentityBoundary} from '@/components/ImyongCardsLink';
import {freshSession, loadSession, rpc} from '@/lib/backend';

export function StudentActivity({path, title, children}:{path:string;title:string;children:(id:string)=>ReactNode}) {
  const {ready,on,session}=useAccount();
  useLectureIdentityBoundary();
  const member=session?.user.id;
  return <div className="stack learn-flow" style={{maxWidth:720,margin:'0 auto',width:'100%',lineHeight:1.65,overflowWrap:'anywhere'}}>
    <div className={ui.practiceHeader}>
      <Link href={path.startsWith('/cards/')?'/cards/imyong/':'/study/'} aria-label={path.startsWith('/cards/')?'임용 카드로 돌아가기':'오늘의 학습으로 돌아가기'}><span aria-hidden="true">‹</span></Link>
      <h1>{title}</h1>
      {member&&<Link href="/account/" aria-label="내 강의 계정"><StudyIcon name="user" size={31}/></Link>}
    </div>
    {!ready?<p role="status">계정 확인 중…</p>:!on?<p>지금은 강의 계정에 연결할 수 없어요.</p>:!member?
      <section className="card stack"><h2 className="section-title">기존 강의 계정으로 이어서 공부해요.</h2>
        <p className="small">{path.startsWith('/cards/')?'한 장씩 답을 쓰는 건 계속 무료예요. 자주 틀린 용어를 모은 첫 묶음은 계정당 한 번 무료예요.':'네 문제를 풀면 먼저 복습할 강의 장면을 알려 드려요.'} 별도 가입 없이 이용할 수 있어요.</p>
        <Link className="btn primary" href={'/login/?next='+encodeURIComponent(path)}>강의 계정으로 로그인</Link>
      </section>:children(member)}
  </div>;
}

export function useProgress<T extends {revision:number}>(method:'confidence_check'|'imyong_cards',member:string) {
  const [data,setData]=useState<T|null>(null);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const pending=useRef(false);
  const [error,setError]=useState('');
  const errorRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(error)errorRef.current?.focus();},[error]);
  const run=useCallback(async(action:string,params:Record<string,unknown>={})=>{
    if(pending.current)return false;
    pending.current=true;setBusy(true);setError('');
    try {
      if((await freshSession())?.user.id!==member)throw new Error('identity');
      const r=await rpc<T & {error?:string}>(method,{...params,p_action:action,p_expected:member});
      if(loadSession()?.user.id!==member)throw new Error('identity');
      if(r?.error==='empty'){setError('지금 풀 묶음이 없어요. 새로고침하면 최신 일정을 볼 수 있어요.');return false;}
      if(!r||r.error||typeof r.revision!=='number')throw new Error(r?.error);
      setNotice(action==='read'?'':action==='erase'||action==='reset'?'학습 기록을 지웠어요.':
        method==='confidence_check'?'답을 계정에 저장했어요.':
        action==='start'?'복습 묶음을 열었어요.':action==='next'?'복습 진행 상황을 저장했어요.':'채점 결과를 저장했어요. 입력한 글은 저장하지 않아요.');
      setData(r);
      return true;
    }catch(e){
      const code=e instanceof Error?e.message:'';
      setError(code==='stale'?'다른 화면에서 기록이 바뀌어 이번 답은 저장되지 않았어요. 최신 기록을 불러오면 입력 중인 내용은 사라져요.':
        code==='subscription'?'다음 묶음에는 유효한 카드 이용권이 필요해요.':
        code==='identity'?'로그인 계정이 바뀌었어요. 다시 연결해 주세요.':'저장 내역을 확인할 수 없어요. 연결을 확인하고 최신 기록을 불러와 주세요.');
      return false;
    }finally{pending.current=false;setBusy(false);}
  },[method,member]);
  useEffect(()=>{void run('read');},[run]);
  const status=error?<div className="notice amber stack" role="alert" tabIndex={-1} ref={errorRef}>{error}<button className="btn" onClick={()=>window.location.reload()}>최신 기록 불러오기</button></div>:
    <p className="xs muted" role="status" aria-live="polite" aria-atomic="true">{!data?'학습 기록을 불러오는 중…':busy?'학습 기록을 업데이트하는 중…':notice||(method==='imyong_cards'?'채점한 결과만 다른 기기에서도 볼 수 있어요.':'제출한 답은 계정에 저장돼요.')}</p>;
  return {data,status,busy:busy||!!error,send:(action:string,args?:Record<string,unknown>)=>run(action,{p_revision:data?.revision,...args})};
}


// Reset only on a new step, never while choosing or typing an answer.
export function useStepFocus(key:string, detail=false){
  const ref=useRef<HTMLHeadingElement>(null);
  const seen=useRef(false);
  useEffect(()=>{
    const el=ref.current;
    if(!el)return;
    if(seen.current){
      el.focus({preventScroll:true});
      if(window.matchMedia('(max-width: 860px)').matches){
        if(detail) el.scrollIntoView({block:'center',behavior:'instant'});
        else window.scrollTo({top:0,behavior:'instant'});
      }else el.scrollIntoView({block:'nearest'});
    }
    seen.current=true;
  },[key,detail]);
  return ref;
}
