'use client';

import { useId, useState } from 'react';

const guides = {
  lecture: { title:'확신도 점검', seconds:36, src:'/course-preview/check.mp4',
    steps:['답을 고른 뒤 확신하는 정도를 눌러 저장하세요.','맞을 줄 알았는데 틀린 문제를 먼저 살펴보세요.','관련 장면을 본 뒤 점검 결과로 돌아와 다시 풀어 보세요.'] },
  imyong: { title:'집중 복습', seconds:43, src:'/imyong-study/focus.mp4',
    steps:['임용 카드에서 한 장씩 답을 쓰고 채점하세요.','같은 용어를 두 번 이상 놓치면 복습 목록을 확인하세요.','첫 묶음은 계정당 한 번 무료예요. 다음 묶음에는 이용권이 필요해요.'] },
};

export default function GuideVideo({topic}:{topic:keyof typeof guides}){
  const [open,setOpen]=useState(false);
  const id=useId();
  const {title,seconds,src,steps}=guides[topic];
  return <div className="stack learn-guide">
    <button type="button" className="btn ghost" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>
      <span aria-hidden="true">{open?'−':'▶'}</span> {title} 사용법 영상 {open?'닫기':'보기'} · {seconds}초
    </button>
    <div id={id} hidden={!open}>
      {open&&<div className="stack">
        <video src={src} aria-label={title+' 사용법'} controls playsInline autoPlay
          style={{display:'block',width:'100%',aspectRatio:'16/9',background:'#101816',borderRadius:12}} />
        <details className="learn-help">
          <summary>사용법을 글로 보기</summary>
          <ol>{steps.map(step=><li key={step}>{step}</li>)}</ol>
        </details>
        <a className="small bold learn-text-link" href={src}>영상이 재생되지 않으면 직접 열기 ↗</a>
      </div>}
    </div>
  </div>;
}
