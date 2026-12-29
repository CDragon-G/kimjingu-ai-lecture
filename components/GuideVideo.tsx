'use client';

import { useEffect, useId, useRef, useState } from 'react';

const guides = {
  lecture: { title:'확신도 점검', seconds:36, src:'/course-preview/check.mp4', mb:'9.3',
    sha:'1010507c1b0cbea839911da4ed74dde4f035f3284f7b2bcbd449aede57c54789',
    steps:['답을 고른 뒤 확신하는 정도를 눌러 저장하세요.','맞을 줄 알았는데 틀린 문제를 먼저 살펴보세요.','관련 장면을 본 뒤 점검 결과로 돌아와 다시 풀어 보세요.'] },
  imyong: { title:'집중 복습', seconds:43, src:'/imyong-study/focus.mp4', mb:'9.1',
    sha:'bc1a623d6caca3d27c3623b8a4f572cef489f8e9c7515b77100f393fe418b5c9',
    steps:['임용 카드에서 한 장씩 답을 쓰고 채점하세요.','같은 용어를 두 번 이상 놓치면 복습 목록을 확인하세요.','첫 묶음은 계정당 한 번 무료예요. 다음 묶음에는 이용권이 필요해요.'] },
};

export default function GuideVideo({topic}:{topic:keyof typeof guides}){
  const [open,setOpen]=useState(false);
  const [failed,setFailed]=useState(false);
  const [local,setLocal]=useState('');
  const [checked,setChecked]=useState(false);
  const [saved,setSaved]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const current=useRef<HTMLVideoElement>(null);
  const id=useId();
  const {title,seconds,src:path,steps,sha,mb}=guides[topic];
  const android=typeof window!=='undefined' &&
    (window as Window & { Capacitor?: { getPlatform?:()=>string } }).Capacitor?.getPlatform?.()==='android';
  const src=android ? 'https://www.planned-happenstance.com'+path : path;
  const slot='/_saved-guides/'+topic;
  const position='guide-pos:'+sha;
  useEffect(()=>{
    if(!android||!open||!checked||failed)return;
    const frame=requestAnimationFrame(()=>{
      const video=current.current;
      if(!video)return;
      const rect=video.getBoundingClientRect();
      const top=document.querySelector('.s-topbar')?.getBoundingClientRect().bottom??0;
      const bottom=document.querySelector('.s-bottom')?.getBoundingClientRect().top??window.innerHeight;
      if(rect.top<top||rect.bottom>bottom)video.scrollIntoView({block:'center',behavior:'instant'});
    });
    return ()=>cancelAnimationFrame(frame);
  },[android,open,checked,failed]);
  useEffect(()=>{
    if(!android || !open) return;
    let alive=true, url='';
    (async()=>{
      try {
        const entry=await (await caches.open('saved-guides-v1')).match(slot);
        if(entry?.headers.get('X-Guide')===sha){
          const blob=await entry.blob();
          if(alive){url=URL.createObjectURL(blob);setLocal(url);setSaved(true)}
        }
      } catch { /* Stream if storage is unavailable. */ }
      finally {if(alive)setChecked(true)}
    })();
    return ()=>{alive=false;if(url)URL.revokeObjectURL(url)};
  },[android,open,sha,slot]);
  function remember(v:HTMLVideoElement){
    if(!android || !Number.isFinite(v.duration) || v.currentTime<=0)return;
    try {
      if(v.ended||v.currentTime>=v.duration-.4)localStorage.removeItem(position);
      else localStorage.setItem(position,String(v.currentTime));
    } catch {}
  }
  async function toggleSave(){
    setBusy(true);setNotice('');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),45000);
    try {
      const cache=await caches.open('saved-guides-v1');
      if(saved){
        await cache.delete(slot);
        setSaved(false);setNotice('저장한 영상을 지웠어요.');
      }else{
        const response=await fetch(src,{signal:controller.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error();
        const bytes=await response.arrayBuffer();
        const hash=await crypto.subtle.digest('SHA-256',bytes);
        if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!==sha)throw Error();
        await cache.put(slot,new Response(bytes,{headers:{'Content-Type':'video/mp4','X-Guide':sha}}));
        setSaved(true);setNotice('이 기기에서 오프라인으로 볼 수 있어요.');
      }
    }catch{setNotice('저장 상태를 바꾸지 못했어요. 연결과 남은 공간을 확인해 주세요.')}
    finally{clearTimeout(timer);setBusy(false)}
  }
  return <div className="stack learn-guide">
    <button type="button" className="btn ghost" aria-expanded={open} aria-controls={id}
      onClick={()=>{if(current.current)remember(current.current);setLocal('');setSaved(false);setChecked(false);setNotice('');setFailed(false);setOpen(!open)}}>
      <span aria-hidden="true">{open?'−':'▶'}</span> {title} 사용법 영상 {open?'닫기':'보기'} · {seconds}초
    </button>
    <div id={id} hidden={!open}>
      {open&&<div className="stack">
        {android&&!checked ? null : failed ? <div role="status" className="stack">
          <span>영상을 불러오지 못했어요. 연결을 확인하거나 아래에서 글로 보세요.</span>
          <button type="button" className="btn ghost" onClick={()=>setFailed(false)}>영상 다시 시도</button>
        </div> : <video ref={current} src={local||src} aria-label={title+' 사용법'} controls playsInline autoPlay
          onLoadedMetadata={e=>{if(android)try{
            const t=Number(localStorage.getItem(position));
            if(t>0&&t<e.currentTarget.duration-.4)e.currentTarget.currentTime=t;
          }catch{}}}
          onTimeUpdate={e=>remember(e.currentTarget)} onPause={e=>remember(e.currentTarget)} onEnded={e=>remember(e.currentTarget)}
          onError={()=>setFailed(true)}
          style={{display:'block',width:'100%',aspectRatio:'16/9',background:'#101816',borderRadius:12}} />}
        {android&&checked&&<>
          <button type="button" className="btn ghost" disabled={busy} onClick={toggleSave}>
            {busy?'처리 중…':saved?'저장한 영상 삭제':'오프라인 저장 · '+mb+'MB'}
          </button>
          {notice&&<span className="small" role="status">{notice}</span>}
        </>}
        <details className="learn-help">
          <summary>사용법을 글로 보기</summary>
          <ol>{steps.map(step=><li key={step}>{step}</li>)}</ol>
        </details>
        <a className="small bold learn-text-link" rel="noreferrer" href={src}>영상이 재생되지 않으면 직접 열기 ↗</a>
      </div>}
    </div>
  </div>;
}
