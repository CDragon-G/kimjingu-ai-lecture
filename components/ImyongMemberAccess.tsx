'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import { rpc } from '@/lib/backend';
import { CardStatusText, useLectureIdentityBoundary, type CardStatus } from '@/components/ImyongCardsLink';

export default function ImyongMemberAccess({target}:{target:string}){
  useLectureIdentityBoundary();
  const {profile,session}=useAccount();
  const [value,setValue]=useState<CardStatus|null>(null);
  const [until,setUntil]=useState('');
  const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState('');
  const admin=profile?.role==='admin';
  const canEdit=admin&&session?.user.id!==target;
  const load=useCallback(async (action:'status'|'grant'|'revoke',date:string|null)=>{
    setBusy(true);setMsg('');
    try{
      const r=await rpc<CardStatus>('imyong_membership',{p_member:target,p_action:action,p_until:date});
      setValue(r);
      if(action!=='status')setMsg(action==='grant'?'카드 이용권을 반영했어요.':'추가 이용권을 회수했어요.');
    }catch{setMsg('이용권을 확인하지 못했어요. 권한과 연결을 확인한 뒤 새로고침하세요.');setValue(null);}
    finally{setBusy(false);}
  },[target]);
  useEffect(()=>{if(admin)void load('status',null);},[admin,load]);
  if(!admin)return null;
  function change(cmd:'grant'|'revoke'){
    if(!canEdit||busy)return;
    const date=cmd==='grant'?new Date(until+'T23:59:59+09:00'):null;
    if(date&&(!Number.isFinite(date.getTime())||date.getTime()<=Date.now())){setMsg('오늘 이후의 종료일을 입력하세요.');return;}
    if(!window.confirm(cmd==='grant'?until+'까지 이 회원에게 카드 추가 이용권을 적용할까요?':'이 회원의 추가 이용권을 회수할까요? 기본 강의 이용권은 유지됩니다.'))return;
    void load(cmd,date?.toISOString()||null);
  }
  return <section className="card stack" style={{padding:18,background:'#f5f4ff',borderRadius:14,border:'1px solid #dcd7fb'}}>
    <div className="row-between"><strong>임용 암기카드 · 집중 복습</strong><button className="btn sm ghost" disabled={busy} onClick={()=>load('status',null)}>새로고침</button></div>
    {value&&<><CardStatusText value={value}/>
      {value.source==='platform'&&<span className="small">기본 이용권의 임용 암기카드 자격이 적용 중입니다. 아래 기본 이용권 메뉴에서 변경하세요.</span>}
      {value.addonActive&&<span className="small">추가 이용권 만료일　{new Date(value.addonUntil!).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})}</span>}
      {canEdit&&<><div className="row" style={{flexWrap:'wrap',gap:8}}>
        <label className="small">종료일 · 한국 시간 <input type="date" value={until} className="input" style={{width:'auto'}} onChange={e=>setUntil(e.target.value)}/></label>
        <button className="btn sm" disabled={busy||!until||value.source==='platform'} onClick={()=>change('grant')}>{value.addonActive?'추가 기간 변경':'카드 이용권 추가'}</button>
        {value.addonActive&&<button className="btn sm ghost" disabled={busy} onClick={()=>change('revoke')}>추가 이용권 회수</button>}
      </div>
      <span className="xs muted">기본 강의 이용권과 무료 이력은 유지됩니다. 기간 변경은 선택한 날 23시 59분 59초를 종료 시각으로 설정합니다. 결제는 발생하지 않습니다.</span></>}
    </>}
    <span className="small" role="status">{msg}</span>
  </section>;
}
