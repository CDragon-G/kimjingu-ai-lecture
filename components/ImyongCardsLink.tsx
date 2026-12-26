'use client';
import Link from 'next/link';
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
  return <section className="card" style={{border:'1px solid #d8d3fa',background:'#f6f5ff',padding:18,borderRadius:18}}>
    <div className="row-between" style={{flexWrap:'wrap',gap:15}}>
      <div><div className="eyebrow">전문상담교사 임용 · 4개 단원 12장</div>
        <h2 style={{fontSize:22,margin:'6px 0'}}>개인별 집중 복습</h2>
        <p className="small">먼저 한 장씩 답을 써 보세요. 자주 틀린 용어를 모아 다시 풀 수 있어요.</p>
        {!on?<span className="muted small">강의 계정 연결이 필요합니다.</span>:!id?<p className="small">기존 강의 계정으로 로그인하세요. 한 장씩 답을 쓰는 건 무료이고, 첫 복습 묶음은 계정당 한 번 무료예요. 최대 3장과 재도전이 포함돼요.</p>:
          status?<CardStatusText value={status}/>:<span className="small">{record?.id===id?'이용권을 확인할 수 없어요.':'내 이용권 확인 중…'}</span>}
        {on&&!status?.paid&&<div className="xs muted">두 번째 묶음부터 이용권이 필요해요. 신규 구독은 준비 중이에요.</div>}
      </div>
      {on&&<Link className="btn primary" href={id?to:'/login/?next='+encodeURIComponent(to)}>{!id?'강의 계정으로 로그인':status?.trial==='started'?'이어서 복습하기':'한 장씩 답 입력하기 · 복습 목록'} →</Link>}
    </div>
  </section>;
}
