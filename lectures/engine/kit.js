/* ---------- 대본과 판서 ----------
 판서 항목의 cue는 '문장 번호.진행 비율' 이에요. 예: 2.35 = 이 장면 3번째 문장의 35% 지점.
 글씨 안의 [[종류:색@cue|글자]] 표시는 그 글자에 밑줄(u)·두 줄(u2)·물결(w)·동그라미(c)·네모(b)·형광(h)·지우기(x)를 그려요. */
const T=(x,y,txt,cue,o={})=>({k:'T',x,y,txt,cue,...o});
const A=(x1,y1,x2,y2,cue,c='w',o={})=>({k:'A',x1,y1,x2,y2,cue,c,...o});
const ST=(x,y,cue,c='y',r=17)=>({k:'S',x,y,cue,c,r});
const XM=(x,y,cue,s=20)=>({k:'X',x,y,cue,s});
const OM=(x,y,cue,s=17)=>({k:'O',x,y,cue,s});
const L=(pts,cue,c='w',w=3)=>({k:'L',pts,cue,c,w});
const E=(cx,cy,rx,ry,cue,c='w',o={})=>({k:'E',cx,cy,rx,ry,cue,c,...o});
const R=(x,y,w,h,cue,c='y',o={})=>({k:'R',x,y,w,h,cue,c,...o});
const P=(d,cue,c='g',o={})=>({k:'P',d,cue,c,...o});
const N=(x,y,txt,cue,o={})=>({k:'N',x,y,txt,cue,...o});
const I=(x,y,ch,cue,sz=40)=>({k:'I',x,y,ch,cue,sz});
/* 개념 그림: G(x,y,너비,높이,그림 주소,cue,{alt:'설명'}). 검은 바탕 분필 그림을 쓰면 칠판에 자연스럽게 얹혀요 */
const G=(x,y,w,h,src,cue,o={})=>({k:'G',x,y,w,h,src,cue,...o});
/* 사례 영상(제작 수준 100): V(x,y,너비,높이,영상 주소,cue,{alt:'설명',label:'사례 영상 · 개념'}). 소리 없이 재생되고 다시 보기 버튼이 있어요 */
const V=(x,y,w,h,src,cue,o={})=>({k:'V',x,y,w,h,src,cue,...o});
