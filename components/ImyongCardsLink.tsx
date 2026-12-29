'use client';
import Link from 'next/link';
import { StudyIcon } from '@/components/StudyArt';
import ui from '@/components/Practice.module.css';
import { useAccount } from '@/components/AccountProvider';
import { useEffect, useState } from 'react';
import { loadSession, rpc } from '@/lib/backend';

export type CardStatus = {
  paid: boolean; used: boolean; trial: 'available'|'started'|'used'; remaining: number;
  until: string|null; source: 'none'|'platform'|'addon'; original: string;
  addonActive: boolean; addonUntil: string|null; revision: number;
};
const to='/cards/imyong/focus/';
export function CardStatusText({value}:{value:CardStatus}) {
  const trial=value.used?'무료 첫 묶음 사용 완료':value.trial==='started'?'무료 첫 묶음 진행 중':'첫 묶음 1회 무료';
  const end=value.until?new Date(value.until).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})+'까지':'기간 제한 없음';
  return <div className="small" style={{lineHeight:1.7}}>
    <div>{trial}</div>
    <strong>{value.paid?'카드 이용권 적용 중 · '+end:'한 장씩 연습 · 틀린 용어 확인은 계속 무료'}</strong>
  </div>;
}

export function useLectureIdentityBoundary(){
  const {on,ready,session}=useAccount();
  const member=session?.user.id;
  useEffect(()=>{
    if(!ready||!on)return;
    const verify=()=>{if(loadSession()?.user.id!==member)window.location.reload();};
    verify();
    window.addEventListener('storage',verify);
    window.addEventListener('pageshow',verify);
    return ()=>{window.removeEventListener('storage',verify);window.removeEventListener('pageshow',verify);};
  },[member,ready,on]);
}

export default function ImyongCardsLink(){
  useLectureIdentityBoundary();
  const {on,ready,session}=useAccount();
  const id=session?.user.id;
  const [record,setRecord]=useState<{id:string,status:CardStatus|null}|null>(null);
  useEffect(()=>{
    if(!on||!id)return;
    let live=true;
    const update=()=>rpc<CardStatus>('imyong_membership',{p_member:id}).then(status=>{
      if(live)setRecord({id,status});
    }).catch(()=>{if(live)setRecord({id,status:null});});
    void update();
    const active=()=>{if(!document.hidden)void update();};
    document.addEventListener('visibilitychange',active);
    return ()=>{live=false;document.removeEventListener('visibilitychange',active);};
  },[on,id]);
  if(!ready)return null;
  const status=record?.id===id?record?.status:null;
  return <section className={ui.focusCard}>
    <div>
      <h2>직접 쓰고 채점하기</h2>
      <p>상담이론 12장 · 개별 연습은 계속 무료예요.</p>
    </div>
    {on?<Link className="btn primary" href={id?to:'/login/?next='+encodeURIComponent(to)}>
      {!id?'강의 계정으로 로그인':status?.trial==='started'?'복습 이어서 풀기':'한 장씩 답 쓰기'}
    </Link>:<p>강의 계정 연결이 필요해요.</p>}
    <details className="learn-help">
      <summary>자주 틀린 용어 복습 · 이용 조건</summary>
      {id&&(status?<CardStatusText value={status}/>:<p role="status">{record?.id===id?'이용권을 확인할 수 없어요.':'이용권 확인 중…'}</p>)}
      <p>한 장씩 채점하면 반복해서 놓친 용어가 모여요. 첫 복습 묶음은 계정당 한 번 무료로 최대 3장과 재도전을 포함해요. 두 번째부터 이용권이 필요해요. 신규 구독은 준비 중이에요.</p>
    </details>
  </section>;
}
