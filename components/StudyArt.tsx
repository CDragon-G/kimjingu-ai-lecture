'use client';

import '@/public/study-art/fox.css';

export type FoxMood = 'idle' | 'progress' | 'correct' | 'encourage' | 'complete';

// 계획된 우연 공식 마스코트. 학습 정보는 주변 본문과 기존 상태 안내가 전달해요.
export function Mascot({className, mood='idle', reactionKey, still=false}: {
  className?: string; mood?: FoxMood; reactionKey?: string | number; still?: boolean;
}) {
  const idle = mood === 'idle';
  return <span className={['ph-fox', className].filter(Boolean).join(' ')}
    data-fox={mood} data-still={still || undefined} aria-hidden="true" key={mood + ':' + (reactionKey ?? '')}>
    <img alt="" draggable={false} width={idle ? 480 : 1080} height={idle ? 480 : 360}
      src={idle ? '/study-art/yeou.webp' : '/study-art/fox-' + mood + '.webp'}
      ref={img => { if (img?.complete && img.naturalWidth) img.dataset.ready = '1'; }}
      onLoad={e => { e.currentTarget.dataset.ready = '1'; }}
      onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />
  </span>;
}
const atlas={home:0,video:1,play:1,cards:2,review:3,user:4,star:5,book:6,chat:7,quiz:8} as const;
export type StudySymbol=keyof typeof atlas;
export function StudyIcon({name,size=32}: {name:StudySymbol; size?:number}){
  const i=atlas[name];
  return <span aria-hidden="true" style={{display:'inline-block',flex:'none',width:size,height:size,verticalAlign:'middle',
    backgroundImage:"url('/study-art/tools.webp')",backgroundSize:'300% 300%',backgroundRepeat:'no-repeat',
    backgroundPosition:(i%3)*50+'% '+(Math.floor(i/3)*50)+'%'}}/>;
}
