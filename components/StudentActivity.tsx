'use client';
import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import Link from 'next/link';
import {useAccount} from '@/components/AccountProvider';
import {useLectureIdentityBoundary} from '@/components/ImyongCardsLink';
import {freshSession, loadSession, rpc} from '@/lib/backend';

export function StudentActivity({path, title, children}:{path:string;title:string;children:(id:string)=>ReactNode}) {
  const {ready,on,session}=useAccount();
  useLectureIdentityBoundary();
  const member=session?.user.id;
  return <main className="stack" style={{maxWidth:720,margin:'0 auto',width:'100%',lineHeight:1.65,overflowWrap:'anywhere'}}>
    <div className="row-between wrap">
      <Link className="small bold" href={path.startsWith('/cards/')?'/cards/imyong/':'/study/'}>← {path.startsWith('/cards/')?'임용 카드':'오늘의 학습'}</Link>
      {member&&<Link className="small" href="/account/">내 강의 계정</Link>}
    </div>
    <h1 className="page-title">{title}</h1>
    {!ready?<p role="status">계정 확인 중…</p>:!on?<p>지금은 강의 계정에 연결할 수 없어요.</p>:!member?
      <section className="card stack"><h2 className="section-title">기존 강의 계정으로 이어서 공부하세요.</h2>
        <p className="small">별도 가입 없이 학습 기록을 저장하고 다른 기기에서 이어 볼 수 있어요.</p>
        <Link className="btn primary" href={'/login/?next='+encodeURIComponent(path)}>강의 계정으로 로그인</Link>
      </section>:children(member)}
  </main>;
}

export function useProgress<T extends {revision:number}>(method:'confidence_check'|'imyong_cards',member:string) {
  const [data,setData]=useState<T|null>(null);
  const [busy,setBusy]=useState(false);
  const pending=useRef(false);
  const [error,setError]=useState('');
  const run=useCallback(async(action:string,params:Record<string,unknown>={})=>{
    if(pending.current)return false;
    pending.current=true;setBusy(true);setError('');
    try {
      if((await freshSession())?.user.id!==member)throw new Error('identity');
      const r=await rpc<T & {error?:string}>(method,{...params,p_action:action,p_expected:member});
      if(loadSession()?.user.id!==member)throw new Error('identity');
      if(r?.error==='empty'){setError('지금 풀 묶음이 없어요. 새로고침하면 최신 일정을 볼 수 있어요.');return false;}
      if(!r||r.error||typeof r.revision!=='number')throw new Error(r?.error);
      setData(r);
      return true;
    }catch(e){
      const code=e instanceof Error?e.message:'';
      setError(code==='stale'?'다른 기기에서 진도가 바뀌었어요. 최신 기록을 불러와 주세요.':
        code==='subscription'?'다음 묶음에는 유효한 카드 이용권이 필요해요.':
        code==='identity'?'로그인 계정이 바뀌었어요. 다시 연결해 주세요.':'저장 내역을 확인할 수 없어요. 연결을 확인하고 최신 기록을 불러와 주세요.');
      return false;
    }finally{pending.current=false;setBusy(false);}
  },[method,member]);
  useEffect(()=>{void run('read');},[run]);
  const status=error?<div className="notice amber stack" role="alert">{error}<button className="btn" onClick={()=>window.location.reload()}>최신 기록 불러오기</button></div>:
    <p className="xs muted" role="status">{busy||!data?'계정과 동기화 중…':'✓ 계정에 저장됨 · 다른 기기에서도 이어서 학습할 수 있어요.'}</p>;
  return {data,status,busy:busy||!!error,send:(action:string,args?:Record<string,unknown>)=>run(action,{p_revision:data?.revision,...args})};
}
