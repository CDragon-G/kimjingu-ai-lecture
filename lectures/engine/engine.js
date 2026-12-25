/* 판서 엔진: 강의 데이터(META, S, CHK, FIN, CARDS, SCENE_CARDS, SHORT)를 받아 화면을 그려요.
   강의 내용은 여기 말고 lectures/data/<id>.js 에서 고쳐요. */
const REVIEW_LABEL={draft:'검수 전 초안',checking:'선생님 검수 중',approved:'선생님 검수 완료'}[META.review]||'검수 전 초안';

const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>{x=Math.max(0,Math.round(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const COL={w:'#f4f1e8',y:'#ffd96a',p:'#ff9db0',b:'#8fd3ff',g:'#a8e6a3',r:'#ff7a6e'};
const MDEF={u:'y',u2:'y',w:'y',c:'p',b:'y',h:'y',x:'r'};
const NS='http://www.w3.org/2000/svg';

/* 제작 수준 미리보기(?tier=50): 투자 비교용 화면. 판서하는 손 보이기(손이 보이는 판서 d≈0.35, Fiorella 외 2019),
   사례 적용 문제 추가(사례 기반 학습 g=0.68). 데이터에서 tier:50 이 붙은 문제·판서는 이 화면에서만 보여요. */
const TIER=(()=>{const m=/[?&]tier=(\d{2,3})/.exec(location.search);if(m)return +m[1]>=50?+m[1]:10;return META.tier>=50?META.tier:10})();
{const keep=q=>!q.tier||q.tier<=TIER;const f=FIN.filter(keep);FIN.length=0;FIN.push(...f);S.forEach(sc=>{if(sc.B)sc.B=sc.B.filter(keep)})}
if(TIER>=50){document.body.classList.add('t50');const bd=document.querySelector('.badges');if(bd)bd.insertAdjacentHTML('beforeend','<span class="chip tier">제작 수준 '+TIER+(TIER>=100?' · 손 판서 + 개념 그림 + 사례 영상 + 장면 전환 + 사례 문제':META.tier>=50?' · 손 판서 + 개념 그림 + 사례 문제':' 미리보기 · 손 판서 + 사례 문제')+'</span>')}

/* ---------- 문장 시간표 ---------- */
const segs=[];
S.forEach((sl,si)=>sl.s.forEach((t,li)=>segs.push({si,li,t,d:t.replace(/\s/g,'').length*0.19+0.6})));
let TOTAL=0;
function retime(){let a=0;segs.forEach(g=>{g.st=a;a+=g.d});TOTAL=a}
retime();
const lastOf=si=>{let k=-1;segs.forEach((g,i)=>{if(g.si===si)k=i});return k};
const firstOf=si=>segs.findIndex(g=>g.si===si);

/* ---------- 손그림 도구 ---------- */
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const f1=n=>Math.round(n*10)/10;
function rLine(x1,y1,x2,y2,r,amt){const len=Math.hypot(x2-x1,y2-y1),k=amt??Math.min(len*.025,5)+1,j=()=>(r()-.5)*k;
 const mx=(x1+x2)/2+j()*1.6,my=(y1+y2)/2+j()*1.6;
 return 'M'+f1(x1+j())+','+f1(y1+j())+' Q'+f1(mx)+','+f1(my)+' '+f1(x2+j())+','+f1(y2+j())}
function rEllipse(cx,cy,rx,ry,r){const n=26,a0=r()*Math.PI*2,over=0.25+r()*0.2,pts=[];
 for(let i=0;i<=n;i++){const a=a0+(Math.PI*2+over)*i/n,k=1+(r()-.5)*0.08+(i/n)*0.06;pts.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}
 let d='M'+f1(pts[0][0])+','+f1(pts[0][1]);
 for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];d+=' Q'+f1(pts[i][0])+','+f1(pts[i][1])+' '+f1(m[0])+','+f1(m[1])}
 return d}
function rRect(x,y,w,h,r){const o=()=>(r()-.5)*6,e=6;
 return rLine(x-e,y+o(),x+w+e,y+o(),r)+' '+rLine(x+w+o(),y-e,x+w+o(),y+h+e,r)+' '+rLine(x+w+e,y+h+o(),x-e,y+h+o(),r)+' '+rLine(x+o(),y+h+e,x+o(),y-e,r)}
function rStar(cx,cy,R,r){let d='';for(let i=0;i<=5;i++){const a=-Math.PI/2+i*Math.PI*4/5,k=1+(r()-.5)*.12;d+=(i?' L':'M')+f1(cx+Math.cos(a)*R*k)+','+f1(cy+Math.sin(a)*R*k)}return d}
function rArrow(x1,y1,x2,y2,r,both){const a=Math.atan2(y2-y1,x2-x1),h=15;
 const head=(x,y,ang)=>' M'+f1(x-Math.cos(ang-0.45)*h)+','+f1(y-Math.sin(ang-0.45)*h)+' L'+f1(x)+','+f1(y)+' L'+f1(x-Math.cos(ang+0.45)*h)+','+f1(y-Math.sin(ang+0.45)*h);
 return rLine(x1,y1,x2,y2,r)+head(x2,y2,a)+(both?head(x1,y1,a+Math.PI):'')}
function rWave(x,y,w,r){let d='M'+f1(x)+','+f1(y);const n=Math.max(3,Math.round(w/18));for(let i=1;i<=n;i++){const xx=x+w*i/n;d+=' Q'+f1(xx-w/n/2)+','+f1(y+(i%2?-6:6)+(r()-.5)*2)+' '+f1(xx)+','+f1(y)}return d}

/* ---------- 칠판 그리기 ---------- */
let board=null,timers=[],penTimer=null;
const stage=$('stage'),txtL=$('txt'),inkG=$('inkg'),pen=$('pen');
function clearTimers(){timers.forEach(clearTimeout);timers=[];clearTimeout(penTimer);pen.classList.remove('on')}
function mkPath(d,c,w,cls){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('stroke',COL[c]||c);p.setAttribute('stroke-width',w);if(cls)p.setAttribute('class',cls);inkG.appendChild(p);return p}
function stroke(p,anim,dur){
 if(!anim){p.style.strokeDasharray='';p.style.strokeDashoffset='';return}
 const len=p.getTotalLength()+2;p.style.strokeDasharray=len;p.style.strokeDashoffset=len;p.getBoundingClientRect();
 p.style.transition='stroke-dashoffset '+dur+'s cubic-bezier(.4,.1,.3,1)';p.style.strokeDashoffset=0;
 // 분필 끝 빛
 try{const pt=p.getPointAtLength(0);movePen(pt.x,pt.y);const steps=8;for(let i=1;i<=steps;i++){const t=setTimeout(()=>{const q=p.getPointAtLength(len*i/steps*0.98);movePen(q.x,q.y)},dur*1000*i/steps);timers.push(t)}}catch(e){}
}
function movePen(x,y){pen.style.left=x+'px';pen.style.top=y+'px';pen.classList.add('on');clearTimeout(penTimer);penTimer=setTimeout(()=>pen.classList.remove('on'),TIER>=50?900:450)}

function parseMarks(txt){const marks=[];let n=0;
 const html=esc(txt).replace(/\[\[([a-z]\d?)(?::([a-z]))?(?:@([\d.]+))?\|(.+?)\]\]/g,(m,k,c,cue,inner)=>{marks.push({k,c:c||MDEF[k]||'y',cue:cue?parseFloat(cue):null,id:n});return '<span class="m" data-m="'+(n++)+'">'+inner+'</span>'});
 return {html,marks}}

function buildBoard(si){
 /* 제작 수준 100: 장면이 바뀔 때 칠판을 지우개로 닦는 전환 */
 if(TIER>=100&&board&&board.si!==si){stage.classList.remove('sx');void stage.offsetWidth;stage.classList.add('sx')}
 txtL.innerHTML='';inkG.innerHTML='';
 const ev=[];let seed=si*1000+7;
 S[si].B.forEach((it,ii)=>{
  const r=rng(seed+=31),cseg=Math.floor(it.cue+1e-9),cat=it.cue-cseg;
  const at=(sec)=>({seg:cseg,at:cat,extra:sec||0});
  if(it.k==='T'){
   const {html,marks}=parseMarks(it.txt);
   const el=document.createElement('div');el.className='bt'+(it.pen?' pen':'')+(it.cls?' '+it.cls:'');
   el.style.left=it.x+'px';el.style.top=it.y+'px';if(it.sz)el.style.fontSize=it.sz+'px';if(it.c)el.style.color=COL[it.c];
   el.innerHTML=html;txtL.appendChild(el);
   const plain=it.txt.replace(/\[\[[^|]*\||\]\]/g,''),wd=Math.min(2.2,Math.max(.45,plain.length*0.065));
   ev.push({...at(0),run:(anim,sp)=>{el.style.transitionDuration=anim?(wd/sp)+'s':'0s';el.classList.add('on');if(anim){const b=el.getBoundingClientRect(),s=stage.getBoundingClientRect(),sc=s.width/1000;const y=(b.top-s.top)/sc+el.offsetHeight*.6;for(let i=0;i<=6;i++){timers.push(setTimeout(()=>movePen(it.x+el.offsetWidth*i/6,y),wd/sp*1000*i/6))}}}});
   marks.forEach((mk,mi)=>{
    const span=el.querySelector('[data-m="'+mk.id+'"]');
    const draw=(anim,sp)=>{
     const x=it.x+span.offsetLeft,y=it.y+span.offsetTop,w=span.offsetWidth,h=span.offsetHeight,rr=rng(seed+mi*7+3);let p,dur=.55;
     if(mk.k==='u')p=mkPath(rLine(x-2,y+h-3,x+w+4,y+h-5,rr,2.5),mk.c,3.4);
     else if(mk.k==='u2'){p=mkPath(rLine(x-2,y+h-5,x+w+4,y+h-7,rr,2.5)+' '+rLine(x+2,y+h+1,x+w+6,y+h-1,rr,2.5),mk.c,3);dur=.7}
     else if(mk.k==='w')p=mkPath(rWave(x,y+h-2,w,rr),mk.c,3);
     else if(mk.k==='c'){p=mkPath(rEllipse(x+w/2,y+h/2,w/2+14,h/2+7,rr),mk.c,3.2);dur=.65}
     else if(mk.k==='b'){p=mkPath(rRect(x-6,y-1,w+12,h+2,rr),mk.c,3);dur=.75}
     else if(mk.k==='h'){p=mkPath(rLine(x-4,y+h*.58,x+w+4,y+h*.55,rr,2),mk.c,h*.62,'hl');p.style.strokeOpacity=.32;p.style.strokeLinecap='butt';dur=.5}
     else if(mk.k==='x'){p=mkPath(rLine(x-4,y+h*.55,x+w+6,y+h*.42,rr,3),mk.c,3.6);dur=.45}
     stroke(p,anim,dur/sp)};
    if(mk.cue!=null){const s2=Math.floor(mk.cue+1e-9);ev.push({seg:s2,at:mk.cue-s2,extra:0,run:draw})}
    else ev.push({...at(wd+0.15+mi*0.45),run:draw});
   });
  }else if(it.k==='N'){
   const el=document.createElement('div');el.className='sticky';el.style.left=it.x+'px';el.style.top=it.y+'px';el.innerHTML=it.txt;txtL.appendChild(el);
   ev.push({...at(0),run:(anim)=>{el.style.transitionDuration=anim?'':'0s';el.classList.add('on')}});
  }else if(it.k==='G'){
   /* 개념 그림(검은 바탕 분필 그림). 화면 혼합(screen)으로 칠판 위에 얹고, 왼쪽부터 그려지듯 드러나요 */
   const el=document.createElement('img');el.className='bimg';el.src=it.src;el.alt=it.alt||'';el.decoding='async';
   el.style.left=it.x+'px';el.style.top=it.y+'px';el.style.width=it.w+'px';el.style.height=it.h+'px';txtL.appendChild(el);
   ev.push({...at(0),run:(anim,sp)=>{const d=(it.dur||1.8)/sp;el.style.transitionDuration=anim?d+'s':'0s';el.classList.add('on');
    if(anim)for(let i=0;i<=8;i++)timers.push(setTimeout(()=>movePen(it.x+it.w*(i/8),it.y+it.h*(i%2?.62:.38)),d*1000*i/8))}});
  }else if(it.k==='V'){
   /* 사례 영상(제작 수준 100). 소리 없이 재생하고, 설명 목소리는 그대로 이어져요. 다시 보기 버튼이 있어요 */
   const el=document.createElement('div');el.className='bvid';
   el.style.left=it.x+'px';el.style.top=it.y+'px';el.style.width=it.w+'px';el.style.height=it.h+'px';
   el.innerHTML='<video muted playsinline preload="auto"></video><span class="vl"></span><button class="vr" type="button" aria-label="영상 다시 보기">↻ 다시 보기</button>';
   const v=el.querySelector('video');v.src=it.src;v.setAttribute('aria-label',it.alt||'사례 영상');el.querySelector('.vl').textContent=it.label||'사례 영상';
   const go=(sp)=>{try{v.currentTime=0;v.playbackRate=Math.min(2,Math.max(.5,sp||1));const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}};
   el.querySelector('.vr').onclick=(e)=>{e.stopPropagation();go(speed)};
   txtL.appendChild(el);
   ev.push({...at(0),run:(anim,sp)=>{el.style.transitionDuration=anim?'':'0s';el.classList.add('on');if(anim)go(sp);else{try{v.pause()}catch(e){}}}});
  }else if(it.k==='I'){
   const el=document.createElement('div');el.className='ico';el.style.left=it.x+'px';el.style.top=it.y+'px';el.style.fontSize=it.sz+'px';el.textContent=it.ch;txtL.appendChild(el);
   ev.push({...at(0),run:(anim)=>{el.style.transitionDuration=anim?'':'0s';el.classList.add('on')}});
  }else{
   let d,w=(it.k==='R'?it.sw:it.w)||3.2,dur=it.dur||.7,fill=false;
   if(it.k==='A'){d=rArrow(it.x1,it.y1,it.x2,it.y2,r,it.both);dur=it.dur||.6}
   else if(it.k==='S'){d=rStar(it.x,it.y,it.r,r);w=3;fill=true;dur=.55}
   else if(it.k==='X'){d=rLine(it.x-it.s,it.y-it.s,it.x+it.s,it.y+it.s,r,3)+' '+rLine(it.x+it.s,it.y-it.s,it.x-it.s,it.y+it.s,r,3);w=4.2;dur=.45}
   else if(it.k==='O'){d=rEllipse(it.x,it.y,it.s,it.s,r);w=4;dur=.45}
   else if(it.k==='L'){d=it.pts.slice(1).map((p,i)=>rLine(it.pts[i][0],it.pts[i][1],p[0],p[1],r,2)).join(' ');dur=it.dur||.5}
   else if(it.k==='E'){d=rEllipse(it.cx,it.cy,it.rx,it.ry,r);fill=!!it.fill;dur=it.dur||.7}
   else if(it.k==='R'){d=rRect(it.x,it.y,it.w,it.h,r);fill=!!it.fill;dur=it.dur||.9}
   else if(it.k==='P'){d=it.d;dur=it.dur||1.2}
   const c=it.k==='X'?'r':it.k==='O'?'g':it.c;
   const p=mkPath(d,c,w,fill?'fillin':'');
   if(fill){p.style.fill=COL[c]||c;p.style.fillOpacity=0}
   p.style.visibility='hidden';
   ev.push({...at(0),run:(anim,sp)=>{p.style.visibility='';stroke(p,anim,dur/sp);if(fill)timers.push(setTimeout(()=>p.style.fillOpacity=it.k==='S'?.35:.28,anim?dur/sp*1000:0))}});
  }
 });
 // 밑줄 등은 글씨가 나온 뒤에만 그려요
 ev.forEach(e=>e.done=false);
 board={si,ev,max:-1};
 $('tag').textContent=(si+1)+' / '+S.length+' · AI 판서 강의 · '+REVIEW_LABEL;
}
function evTime(e){const g=segs[firstOf(board.si)+e.seg];return e.at*g.d+e.extra}
function schedEv(e,ms){const t=setTimeout(()=>{e.pend=null;e.run(true,speed)},ms);e.pend=t;timers.push(t)}
function applyBoard(i,anim){
 const g=segs[i];
 if(!board||board.si!==g.si||board.max>g.li)buildBoard(g.si);
 board.ev.forEach(e=>{
  if(e.done)return;
  if(e.seg<g.li||(!anim&&e.seg===g.li)){e.done=true;e.run(false,1)}
 });
 // 아직 숨은 마크(글씨보다 먼저 오는 것)를 막아요: 위에서 순서대로 실행
 if(anim){board.ev.filter(e=>!e.done&&e.seg===g.li).forEach(e=>{e.done=true;schedEv(e,evTime(e)/speed*1000)})}
 board.max=Math.max(board.max,g.li);
}
/* 마크는 위치를 재야 하니 빈 path만 숨겨 두고, 글씨가 숨겨져 있어도 레이아웃은 있어요 */

/* ---------- 칠판 크기 ---------- */
const fit=()=>{const w=$('bw').clientWidth;stage.style.transform='scale('+(w/1000)+')'};
new ResizeObserver(fit).observe($('bw'));fit();

/* ---------- 학습 기록(이 브라우저에 저장) ---------- */
const KEY='kjg-ai-lecture:'+META.id+':v1';
const store=(()=>{try{const k='__kjg';localStorage.setItem(k,'1');localStorage.removeItem(k);return localStorage}catch(e){return null}})();
/* 사이트 전체 복습 기록: 강의마다 따로 저장한 기록을 'kjg-ai:srs:v1' 한 곳에도 모아 둬요.
   사이트의 '오늘 복습' 화면이 여러 강의를 섞어 물을 때 이걸 써요. 양쪽에서 같은 개념을 풀었으면 마지막에 푼 쪽을 따라요.
   일정 계산(sched)은 lib/srs.ts 와 같아야 해요. 한쪽을 고치면 다른 쪽도 고쳐 주세요. */
const GKEY='kjg-ai:srs:v1';
function gLoad(){try{const g=JSON.parse(store&&store.getItem(GKEY)||'null');if(g&&g.items){g.days=g.days||[];g.lectures=g.lectures||{};return g}}catch(e){}return {v:1,items:{},days:[],lectures:{}}}
function gPull(){const g=gLoad(),p=META.id+':';let ch=false;
 for(const k in g.items){if(k.indexOf(p)!==0)continue;const id=k.slice(p.length),it=g.items[k],l=DB.sr[id];
  if(!l||(it.last||0)>(l.last||0)){DB.sr[id]={box:it.box,due:it.due,last:it.last};if((it.miss||0)>(DB.miss[id]||0))DB.miss[id]=it.miss;ch=true}}
 g.days.forEach(d=>{if(!DB.days.includes(d)){DB.days.push(d);ch=true}});
 if(ch){DB.days.sort();DB.days=DB.days.slice(-60)}return ch}
function gPush(){const g=gLoad(),p=META.id+':';
 for(const id in DB.sr){const s=DB.sr[id],k=p+id,o=g.items[k];if(!o||(s.last||0)>=(o.last||0))g.items[k]={box:s.box,due:s.due,last:s.last,miss:DB.miss[id]||0}}
 g.days=[...new Set([...g.days,...DB.days])].sort().slice(-60);
 g.lectures[META.id]={title:META.title,num:META.num,subject:META.subject,seen:DB.seen.length,total:S.length,idx:DB.idx,at:Date.now()};
 try{store&&store.setItem(GKEY,JSON.stringify(g))}catch(e){}}
let DB={idx:0,seen:[],ans:{},miss:{},cards:{},note:'',noteAt:0,days:[],speed:1,sr:{},cap:null,preDone:0,preG:{},pace:true};
try{const raw=store&&store.getItem(KEY);if(raw)Object.assign(DB,JSON.parse(raw))}catch(e){}
const save=()=>{try{store&&store.setItem(KEY,JSON.stringify(DB))}catch(e){}gPush()};
gPull();
const dayKey=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*60000);return z.toISOString().slice(0,10)};
(()=>{const t=dayKey(new Date());if(!DB.days.includes(t)){DB.days.push(t);DB.days=DB.days.slice(-60);save()}})();
function streak(){let n=0;const d=new Date();for(;;){if(DB.days.includes(dayKey(d))){n++;d.setDate(d.getDate()-1)}else break}return n}
const QALL=[...CHK,...FIN];
/* 간격 복습 일정(Leitner 상자 방식): 틀림 → 상자 0, 내일 다시 / 맞았지만 확신 없음 → 내일 다시 /
   확신하고 맞힘 → 날을 달리해 맞힐 때마다 한 칸씩, 복습 간격 1·3·7·14·30일. 상자 2 이상이면 숙달. */
const DAY=864e5,OFF=(()=>{const m=/[?&]day=(\d{1,3})/.exec(location.search);return m?+m[1]*DAY:0})(); // ?day=3 → 사흘 뒤 화면 시연
const now=()=>Date.now()+OFF;
const dnum=t=>Math.floor((t-new Date(t).getTimezoneOffset()*60000)/DAY);
const dueAt=n=>{const d=new Date(now());d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getTime()};
const IV=[1,1,3,7,14,30];
function sched(key,res){
 const t=now(),s=DB.sr[key]||{box:-1,due:0,last:0},first=s.box<0,newDay=!first&&dnum(t)>dnum(s.last||0);
 if(res==='wrong'){s.box=0;s.due=dueAt(1)}
 else if(res==='unsure'){s.box=Math.max(0,s.box);s.due=dueAt(1)}
 else{if(s.box<1)s.box=1;else if(newDay)s.box=Math.min(5,s.box+1);s.due=dueAt(IV[s.box])}
 s.last=t;DB.sr[key]=s;save();
}
const cKey=i=>'k'+i;
const box=k=>DB.sr[k]?DB.sr[k].box:-1;
if(!Object.keys(DB.sr).length){ // 이전 버전 기록 옮기기
 QALL.forEach(q=>{const a=DB.ans[q.id];if(a)DB.sr[q.id]=a.ok?{box:2,due:dueAt(3),last:a.at}:{box:0,due:dueAt(0),last:a.at}});
 Object.keys(DB.cards).forEach(i=>{const v=DB.cards[i];if(v)DB.sr[cKey(i)]=v==='know'?{box:2,due:dueAt(3),last:now()}:{box:0,due:dueAt(0),last:now()}});save()}
const weakQs=()=>QALL.filter(q=>DB.ans[q.id]&&box(q.id)<2);
const hardCards=()=>CARDS.map((c,i)=>i).filter(i=>DB.cards[i]==='hard');
const dueQs=()=>QALL.filter(q=>DB.sr[q.id]&&DB.sr[q.id].due<=now());
const dueCards=()=>CARDS.map((c,i)=>i).filter(i=>DB.sr[cKey(i)]&&DB.sr[cKey(i)].due<=now());
const mastered=()=>QALL.filter(q=>box(q.id)>=2).length;
const whenTxt=t=>{const d=dnum(t)-dnum(now());return d<=0?'오늘':d===1?'내일':d+'일 뒤'};
function record(q,ok,conf){DB.ans[q.id]={ok,conf,at:now()};if(!ok)DB.miss[q.id]=(DB.miss[q.id]||0)+1;sched(q.id,!ok?'wrong':conf==='sure'?'sure':'unsure');renderAll()}

/* ---------- 재생 ---------- */
let idx=0,playing=false,speed=DB.speed||1,voiceOn=true,koVoice=null,token=0,timer=null,segStart=0,asked=[],reviewQ=null;
const synth='speechSynthesis' in window?window.speechSynthesis:null;
const speeds=[0.8,1,1.25,1.5,1.75,2];
if(!speeds.includes(speed))speed=1;
const spLabel=v=>(v%1?String(v):v.toFixed(1))+'×';
let AUD=null;const audio=new Audio();audio.preload='auto';
function pickVoice(){if(!synth)return;const v=synth.getVoices().filter(x=>/^ko/i.test(x.lang));koVoice=v.find(x=>/google|yuna|heami|sunhi|injoon/i.test(x.name))||v[0]||null;renderVoice()}
function voiceMode(){if(!voiceOn)return 'off';if(AUD)return 'ai';if(synth&&koVoice)return 'tts';return 'off'}
function renderVoice(){const b=$('voice'),m=voiceMode();
 b.textContent=m==='ai'?'🔊 AI 음성':m==='tts'?'🔊 브라우저 음성':'🔇 자막만';
 $('vnote').innerHTML=AUD?'<b>음성:</b> '+(META.audio&&META.audio.voice?esc(META.audio.voice)+'. ':'')+'AI 음성(기본 제공 목소리)으로 미리 만들어 둔 파일을 재생해요. 판서는 문장마다 실제 음성 길이에 맞춰 그려져요. 선생님 목소리 복제는 동의서를 받은 뒤에만 해요.'
 :'<b>음성:</b> 지금은 브라우저에 들어 있는 무료 음성으로 읽어요. 자연스러운 AI 음성 파일이 준비되면 같은 화면에서 그 음성으로 바뀌고, 판서도 음성 길이에 맞춰 그려져요.';renderCapBtn();$('vnote').insertAdjacentHTML('beforeend',' <button class="btn mini" id="paceBtn" style="margin-left:4px">장면 끝에서 멈춤: '+(DB.pace!==false?'켬':'끔')+'</button>');$('paceBtn').onclick=()=>{DB.pace=DB.pace===false;save();renderVoice()}}
if(synth){pickVoice();synth.onvoiceschanged=pickVoice}
/* AI 음성: META.audio 가 있으면 장면 파일 하나에 문장별 시작·끝 시각(초)으로 재생해요.
   판서는 문장 길이(d)에 비례해 그려지므로, 실제 음성 길이로 d를 바꾸면 판서가 음성에 맞춰져요. */
let SEGA=null; // 문장마다 {src,a,b}
if(META.audio&&Array.isArray(META.audio.scenes)&&META.audio.scenes.length===S.length&&META.audio.scenes.every((sc,si)=>sc.t&&sc.t.length===S[si].s.length)){
 SEGA=[];META.audio.scenes.forEach(sc=>sc.t.forEach(([a,b])=>SEGA.push({src:(META.audio.base||'')+sc.f,a,b})));
 AUD=SEGA.map(x=>x.src);segs.forEach((g,i)=>{g.d=Math.max(0.5,SEGA[i].b-SEGA[i].a)+(i===lastOf(g.si)?0.25:0)});retime();
 setTimeout(()=>{drawTrack();renderVoice()},0);
}else fetch('audio/dev-principles/manifest.json').then(r=>r.ok?r.json():null).then(m=>{if(m&&Array.isArray(m.files)&&m.files.length===segs.length){AUD=m.files.map(f=>'audio/dev-principles/'+f.src);m.files.forEach((f,i)=>{if(f.d)segs[i].d=f.d+0.35});retime();drawTrack();renderVoice()}}).catch(()=>{}).finally(renderVoice);
const preAud={};function preload(src){if(!src||preAud[src])return;const a=new Audio();a.preload='auto';a.src=src;preAud[src]=a}

function capOn(){return voiceMode()==='off'?true:DB.cap===null?!AUD:DB.cap}
function renderCapBtn(){const b=$('capBtn');if(!b)return;b.setAttribute('aria-pressed',String(capOn()));b.textContent=capOn()?'자막 켬':'자막 끔'}
function drawCap(){const c=$('cap');c.classList.toggle('off',!capOn());c.textContent=capOn()?segs[idx].t:'자막을 껐어요. 판서와 목소리에 집중해 보세요.';renderCapBtn();document.querySelectorAll('.line').forEach(l=>l.classList.toggle('cur',+l.dataset.i===idx))}
function tick(){const g=segs[idx];let el=g.st;if(playing)el+=Math.min(g.d,(Date.now()-segStart)/1000*speed);
 $('bar').style.width=(el/TOTAL*100)+'%';$('time').textContent=fmt(el)+' / '+fmt(TOTAL)}
setInterval(tick,250);
let curDone=null;
function stopAudio(){token++;curDone=null;clearTimeout(timer);clearTimers();if(synth)synth.cancel();try{audio.ontimeupdate=null;audio.pause()}catch(e){}}
function playSeg(i){
 stopAudio();const prevSi=segs[idx].si;idx=i;drawCap();segStart=Date.now();
 if(DB.idx!==i){DB.idx=i;save()}
 if(segs[i].si!==prevSi)renderChap();
 applyBoard(i,playing);
 if(!playing){tick();return}
 const my=token,g=segs[i],mode=voiceMode();
 const done=()=>{if(my!==token)return;clearTimeout(timer);advance()};curDone=done;
 if(mode==='ai'){
  if(SEGA){const x=SEGA[i],last=i===lastOf(g.si),same=audio.src===x.src;
   if(!same)audio.src=x.src;
   const seek=()=>{if(Math.abs(audio.currentTime-x.a)>0.6)audio.currentTime=x.a};
   if(same&&audio.readyState>=1)seek();else audio.addEventListener('loadedmetadata',seek,{once:true});
   audio.playbackRate=speed;audio.ontimeupdate=()=>{if(my!==token)return;if(!last&&audio.currentTime>=x.b-0.04){audio.ontimeupdate=null;done()}};
   audio.onended=()=>{if(my!==token)return;timer=setTimeout(done,250/speed)};
   audio.play().catch(()=>{timer=setTimeout(done,g.d*1000/speed)});
   const nx=SEGA[firstOf(g.si+1)];if(nx)preload(nx.src);
   timer=setTimeout(()=>{if(my===token&&audio.paused)done()},(g.d*1.6/speed+4)*1000);
  }else{
  audio.src=AUD[i];audio.playbackRate=speed;audio.onended=()=>{timer=setTimeout(done,250/speed)};
  audio.play().catch(()=>{timer=setTimeout(done,g.d*1000/speed)});
  timer=setTimeout(()=>{if(my===token&&audio.paused)done()},(g.d*1.6/speed+3)*1000);}
 }else if(mode==='tts'){
  setTimeout(()=>{if(my!==token)return;
   const u=new SpeechSynthesisUtterance(g.t);u.lang='ko-KR';u.voice=koVoice;u.rate=Math.min(speed,2);u.onend=done;u.onerror=done;synth.speak(u);
   const guard=()=>{if(my!==token)return;if(synth.speaking){timer=setTimeout(guard,1000)}else done()};
   timer=setTimeout(guard,(g.d*2.2/speed+2)*1000)},60);
 }else timer=setTimeout(done,g.d*1000/speed);
}
function markSeen(si){if(!DB.seen.includes(si)){DB.seen.push(si);save();renderAll()}}
function advance(){
 const g=segs[idx];
 if(idx===lastOf(g.si)){
  markSeen(g.si);
  // 복습 모드: 그 장면만 다시 듣고 문제를 다시 풀어요
  if(reviewQ&&reviewQ.si===g.si){const q=reviewQ;reviewQ=null;pause();showQ(q,'다시 풀기 · '+q.tag,ok=>{openTab('review');$('cap').textContent=!ok?'아직 헷갈리면 카드로 한 번 더 보고 다시 풀어 보세요.':box(q.id)>=2?'숙달했어요. 이 개념은 목록에서 빠졌어요.':'맞았어요. 하루 지나 확신하고 한 번 더 맞히면 숙달로 바뀌어요.'},'복습 목록으로');return}
  const k=CHK.findIndex(m=>m.si===g.si&&!asked.includes(m.id));
  if(k>=0){const q=CHK[k];asked.push(q.id);pause();
   showQ(q,'확인 문제 '+(k+1)+' / '+CHK.length,ok=>{play();playSeg(idx+1)},'이어서 듣기',true);return}
  // 학습자 주도 분절(Rey 외 2019): 확인 문제가 없는 장면도 끝에서 멈추고, 학습자가 눌러서 넘어가요
  if(g.si<S.length-1&&DB.pace!==false){pause();sceneBreak(g.si);return}
 }
 if(idx+1>=segs.length){pause();finalQuiz(0,0);return}
 playSeg(idx+1);
}
function play(){playing=true;$('play').textContent='❚❚';$('play').setAttribute('aria-label','일시정지')}
function pause(){playing=false;stopAudio();txtL.querySelectorAll('.bvid video').forEach(v=>{try{v.pause()}catch(e){}});$('play').textContent='▶';$('play').setAttribute('aria-label','재생')}

function showQ(m,label,cont,btnText,skippable){
 $('ov').hidden=false;
 $('box').innerHTML='<span class="chip warn" style="align-self:flex-start">'+esc(label)+'</span><div class="q">'+esc(m.q)+'</div>'+m.o.map((o,i)=>'<button class="opt" data-i="'+i+'">'+(i+1)+'. '+esc(o)+'</button>').join('')+'<div id="qr">'+(skippable?'<button class="btn mini" id="qskip" style="margin-top:4px">건너뛰고 이어서 듣기</button>':'')+'</div>';
 let picked=-1,done=false;
 if(skippable)$('qskip').onclick=()=>{$('ov').hidden=true;play();playSeg(Math.min(segs.length-1,idx+1))};
 const opts=$('box').querySelectorAll('.opt');
 // 1단계: 답 고르기 → 2단계: 확신 정도 고르기 → 3단계: 정답과 해설, "왜" 질문
 opts.forEach(b=>b.onclick=()=>{if(done)return;picked=+b.dataset.i;opts.forEach(x=>x.classList.toggle('pick',+x.dataset.i===picked));
  $('qr').innerHTML='<div class="conf"><span>'+(picked+1)+'번을 골랐어요. 얼마나 확신해요?</span><div class="row"><button class="btn mini" data-cf="sure">확실해요</button><button class="btn mini" data-cf="half">반쯤</button><button class="btn mini" data-cf="guess">찍었어요</button></div></div>';
  $('qr').querySelectorAll('[data-cf]').forEach(c=>c.onclick=()=>reveal(c.dataset.cf));
  $('qr').querySelector('[data-cf]').focus();
 });
 function reveal(cf){done=true;const ok=picked===m.a,sure=cf==='sure';record(m,ok,cf);
  opts.forEach(x=>{x.classList.remove('pick');const j=+x.dataset.i;if(j===m.a)x.classList.add('ok');else if(j===picked)x.classList.add('no')});
  const pg=label.indexOf('확인 문제')===0&&DB.preG&&DB.preG[m.id]!=null?'강의 전에는 '+(DB.preG[m.id]+1)+'번이라고 추측했어요. ':'';
  const lead=pg+(ok&&sure?'맞아요. ':ok?'맞아요. 다만 확신이 없었으니 내일 한 번 더 물어볼게요. ':sure?'정답은 '+(m.a+1)+'번이에요. 확신했는데 틀린 답은 해설을 읽고 나면 오히려 더 잘 고쳐져요. ':'정답은 '+(m.a+1)+'번이에요. ');
  $('qr').innerHTML='<div class="exp">'+lead+esc(m.e)+(ok?'':'<br><b>오늘 복습 탭에 넣었어요. 내일 다시 물어볼게요.</b>')+'</div>'+
   (m.wq?'<div class="why"><b>한 걸음 더 · 왜 그럴까요?</b><span>'+esc(m.wq)+'</span><button class="btn mini" id="wb" style="align-self:flex-start">생각해 봤어요, 예시 답 보기</button><span id="wa" hidden>'+esc(m.wa)+'</span></div>':'')+
   '<button class="btn pri" id="qn" style="margin-top:8px">'+(btnText||'이어서 듣기')+'</button>';
  if(m.wq)$('wb').onclick=()=>{$('wa').hidden=false;$('wb').remove();$('qn').focus()};
  $('qn').onclick=()=>{$('ov').hidden=true;cont(ok)};$('qn').focus();
 }
 opts[0].focus();
}
function finalQuiz(k,score){if(k>=FIN.length){markSeen(S.length-1);if(META.summary)summaryStep(score);else endScreen(score);return}
 showQ(FIN[k],'마무리 퀴즈 '+(k+1)+' / '+FIN.length,ok=>{finalQuiz(k+1,score+(ok?1:0))},k===FIN.length-1?'결과 보기':'다음 문제')}
/* 강의 전 추측(사전질문, St. Hilaire 외 2023 메타분석): 정답은 바로 보여주지 않고, 해당 장면 확인 문제에서 알려줘요 */
function preIds(){return (META.pre||[]).filter(id=>QALL.some(q=>q.id===id))}
function needPre(){return idx===0&&!DB.preDone&&!DB.seen.length&&preIds().length>0}
function preQuiz(k){const ids=preIds(),fin=()=>{DB.preDone=1;save();$('ov').hidden=true;play();playSeg(idx)};
 if(k>=ids.length){fin();return}
 const q=QALL.find(x=>x.id===ids[k]);$('ov').hidden=false;
 $('box').innerHTML='<span class="chip" style="align-self:flex-start">강의 전에 추측해 보기 '+(k+1)+' / '+ids.length+'</span><p class="sub">아직 배우기 전이라 몰라도 괜찮아요. 먼저 추측해 두면 강의에서 그 답을 더 잘 기억해요. 정답은 강의 중 확인 문제에서 알려 드려요.</p><div class="q">'+esc(q.q)+'</div>'+q.o.map((o,i)=>'<button class="opt" data-i="'+i+'">'+(i+1)+'. '+esc(o)+'</button>').join('')+'<div class="row" style="margin-top:4px"><button class="btn mini" id="preSkip">건너뛰고 바로 듣기</button></div>';
 $('box').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{DB.preG[q.id]=+b.dataset.i;save();preQuiz(k+1)});
 $('preSkip').onclick=fin;$('box').querySelector('.opt').focus();
}
/* 장면 끝 멈춤 */
function sceneBreak(si){$('ov').hidden=false;
 $('box').innerHTML='<span class="chip" style="align-self:flex-start">'+(si+1)+'장면 끝 · '+esc(SHORT[si])+'</span><div class="exp">잠깐 멈췄어요. 방금 들은 내용을 머릿속으로 한 번 떠올려 보고, 준비되면 다음 장면으로 넘어가세요.</div><div class="row"><button class="btn pri" id="sbNext">다음 장면 듣기</button><button class="btn" id="sbAgain">이 장면 다시 듣기</button></div><button class="btn mini" id="sbOff" style="align-self:flex-start">앞으로는 멈추지 않고 이어서 듣기</button>';
 $('sbNext').onclick=()=>{$('ov').hidden=true;play();playSeg(Math.min(segs.length-1,idx+1))};
 $('sbAgain').onclick=()=>{$('ov').hidden=true;board=null;play();playSeg(firstOf(si))};
 $('sbOff').onclick=()=>{DB.pace=false;save();renderVoice();$('sbNext').click()};
 $('sbNext').focus();
}
/* 강의 끝 내 말로 요약하기(생성 학습, Fiorella & Mayer 2016) */
function summaryStep(score){$('ov').hidden=false;
 $('box').innerHTML='<span class="chip" style="align-self:flex-start">마지막 1분 · 내 말로 요약하기</span><p class="sub">화면을 보지 않고 오늘 내용을 한두 문장으로 써 보세요. 스스로 정리해 보면 더 오래 기억돼요. 쓴 요약은 노트에 저장돼요.</p><textarea class="nt" id="smTxt" style="min-height:110px" placeholder="예: 발달은 순서는 같지만 속도는…"></textarea><div class="row"><button class="btn pri" id="smGo">다 썼어요, 모범 요약과 비교</button><button class="btn mini" id="smSkip">건너뛰기</button></div>';
 $('smSkip').onclick=()=>endScreen(score);
 $('smGo').onclick=()=>{const t=$('smTxt').value.trim();
  if(t){const d=new Date(),tag='[내 요약 · '+(d.getMonth()+1)+'/'+d.getDate()+'] ';noteEl.value=(noteEl.value?noteEl.value.replace(/\s*$/,'')+'\n\n':'')+tag+t;noteEl.oninput()}
  $('box').innerHTML='<span class="chip" style="align-self:flex-start">모범 요약과 비교하기</span>'+(t?'<div class="exp"><b>내 요약</b><br>'+esc(t)+'</div>':'')+'<div class="exp"><b>모범 요약</b><br>'+esc(META.summary)+'</div><p class="sub">빠진 내용이 있으면 노트 탭에서 내 요약에 더해 두세요.</p><button class="btn pri" id="smEnd">결과 보기</button>';
  $('smEnd').onclick=()=>endScreen(score);$('smEnd').focus()};
 $('smTxt').focus();
}
function endScreen(score){
 const w=weakQs().length;
 $('ov').hidden=false;
 $('box').innerHTML='<div style="font-size:34px;text-align:center">✓</div><div class="q" style="text-align:center">'+META.num+'강을 다 들었어요 · 마무리 퀴즈 '+score+' / '+FIN.length+'</div><div class="exp">'+(w?'숙달 전 개념 '+w+'개를 오늘 복습 탭에 모아 두었어요. 그 장면만 다시 듣고 풀 수 있고, 내일부터 간격을 두고 섞어서 다시 물어봐요.':'모두 확신하고 맞혔어요. 며칠 뒤 섞어서 다시 물어볼게요. 간격을 두고 다시 떠올릴 때 오래 기억돼요.')+'</div><div class="row" style="justify-content:center">'+(w?'<button class="btn pri" id="eRv">오늘 복습 탭</button>':'')+'<button class="btn'+(w?'':' pri')+'" id="eCards">카드 보기</button><button class="btn" id="eAgain">처음부터 다시</button></div>';
 if(w)$('eRv').onclick=()=>{$('ov').hidden=true;openTab('review',true)};
 $('eCards').onclick=()=>{$('ov').hidden=true;openTab('cards',true)};
 $('eAgain').onclick=()=>{$('ov').hidden=true;asked=[];board=null;play();playSeg(0)};
}

/* ---------- 장면 카드(강의 중에 뒤집어 보기) ---------- */
function flipHTML(i){const c=CARDS[i],st=DB.cards[i]||'';
 return '<div class="fwrap"><button class="flip" data-c="'+i+'" aria-label="카드 뒤집기: '+esc(c[0])+'"><div class="in"><div class="face f"><small>질문 · 눌러서 뒤집기</small><span>'+esc(c[0])+'</span></div><div class="face b"><small>답</small><span>'+esc(c[1])+'</span></div></div></button>'+
  '<div class="knows"><button class="kb k'+(st==='know'?' on':'')+'" data-k="know" data-c="'+i+'">알아요</button><button class="kb h'+(st==='hard'?' on':'')+'" data-k="hard" data-c="'+i+'">헷갈려요</button></div></div>'}
function wireCards(root){
 root.querySelectorAll('.flip').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
 root.querySelectorAll('.kb').forEach(b=>b.onclick=()=>{const i=+b.dataset.c,k=b.dataset.k;DB.cards[i]=DB.cards[i]===k?'':k;if(DB.cards[i])sched(cKey(i),DB.cards[i]==='know'?'sure':'wrong');save();
  root.querySelectorAll('.kb[data-c="'+i+'"]').forEach(x=>x.classList.toggle('on',DB.cards[i]===x.dataset.k));renderAll(root);
  const hb=$('tp-cards').querySelector('.filt button[data-f="hard"]');if(hb)hb.textContent='헷갈린 것 '+hardCards().length});
}
$('sceneCards').onclick=()=>{
 if(!$('ov').hidden)return;
 const si=segs[idx].si,list=SCENE_CARDS[si].length?SCENE_CARDS[si]:SCENE_CARDS[S.length-1],was=playing;
 if(playing)pause();
 $('ov').hidden=false;
 $('box').style.width='min(760px,100%)';
 $('box').innerHTML='<span class="chip" style="align-self:flex-start">이 장면 카드 · '+esc(SHORT[si])+'</span><p class="sub">눌러서 뒤집고, 헷갈리면 표시해 두세요. 오늘 복습에 들어가 간격을 두고 다시 물어봐요.</p><div class="ovcards">'+list.map(flipHTML).join('')+'</div><button class="btn pri" id="ovClose" style="margin-top:6px">'+(was?'이어서 듣기':'닫기')+'</button>';
 wireCards($('box'));
 $('ovClose').onclick=()=>{$('ov').hidden=true;$('box').style.width='';renderCards();if(was){play();playSeg(idx)}};
 $('box').querySelector('.flip').focus();
};

/* ---------- 탭 ---------- */
function openTab(t,scroll){document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));
 ['cards','review','note','script'].forEach(k=>$('tp-'+k).hidden=k!==t);
 if(scroll)$('tp-'+t).scrollIntoView({behavior:'smooth',block:'start'})}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>openTab(b.dataset.t));

let cardFilter='all';
function renderCards(){
 const list=CARDS.map((c,i)=>i).filter(i=>cardFilter==='all'||(cardFilter==='hard'?DB.cards[i]==='hard':DB.cards[i]!=='know'));
 const f=(k,l)=>'<button data-f="'+k+'" aria-pressed="'+(cardFilter===k)+'">'+l+'</button>';
 $('tp-cards').innerHTML='<div class="panel"><div class="row" style="justify-content:space-between"><h3>이 강의 카드 '+CARDS.length+'장</h3><div class="filt">'+f('all','전체')+f('todo','아직 못 외운 것')+f('hard','헷갈린 것 '+hardCards().length)+'</div></div>'+
  (list.length?'<div class="cardgrid">'+list.map(flipHTML).join('')+'</div>':'<div class="empty">'+(cardFilter==='hard'?'헷갈린다고 표시한 카드가 없어요.':'모두 외웠다고 표시했어요. 잘했어요.')+'</div>')+'</div>';
 $('tp-cards').querySelectorAll('.filt button').forEach(b=>b.onclick=()=>{cardFilter=b.dataset.f;renderCards()});
 wireCards($('tp-cards'));
}
function renderReview(){
 const qs=weakQs(),hc=hardCards(),dq=dueQs(),dc=dueCards(),nd=dq.length+dc.length;
 let h='<div class="panel"><h3>오늘 복습</h3>';
 if(nd)h+='<div class="rv today"><b>오늘 복습할 것 '+nd+'개</b><span class="meta">문제 '+dq.length+'개 · 카드 '+dc.length+'장 · 여러 장면을 섞어서 물어봐요</span><div class="row"><button class="btn pri mini" id="sess">섞어서 복습 시작</button></div></div>';
 else{const fut=Object.values(DB.sr).map(x=>x.due).filter(t=>t>now()).sort((a,b)=>a-b)[0];
  h+='<div class="empty">'+(fut?'오늘 복습할 것은 다 했어요.<br>다음 복습은 '+whenTxt(fut)+'이에요.':'아직 복습할 것이 없어요.<br>확인 문제를 풀면 틀리거나 확신이 없던 것을 하루 뒤, 사흘 뒤처럼 간격을 두고 다시 물어봐요.')+'</div>'}
 if(qs.length){h+='<h3 style="margin-top:6px">숙달 전 개념 '+qs.length+'개</h3>';
  qs.forEach(q=>{const sr=DB.sr[q.id]||{},a=DB.ans[q.id]||{};
   h+='<div class="rv"><b>'+esc(q.tag)+'</b><span class="meta">'+(q.si+1)+'장면 · '+esc(SHORT[q.si])+' · '+(DB.miss[q.id]?DB.miss[q.id]+'번 틀렸어요':'확신 없이 맞혔어요')+' · '+(box(q.id)===1?'하루 뒤 한 번 더 맞히면 숙달':'확신하고 날을 달리해 두 번 맞히면 숙달')+' · 다음 복습 '+whenTxt(sr.due||now())+'</span><div class="row"><button class="btn pri mini" data-rs="'+q.id+'">이 장면만 다시 듣고 풀기</button><button class="btn mini" data-rq="'+q.id+'">문제만 다시 풀기</button>'+(q.cards.length?'<button class="btn mini" data-rc="'+q.id+'">관련 카드</button>':'')+'</div></div>'})}
 if(hc.length)h+='<div class="rv"><b>헷갈린 카드 '+hc.length+'장</b><span class="meta">'+hc.map(i=>esc(CARDS[i][0])).join(' · ')+'</span><div class="row"><button class="btn mini" id="rvCards">헷갈린 카드만 넘겨 보기</button></div></div>';
 h+='<p class="sub" style="margin:2px 0 0">바로 다시 읽는 것보다, 간격을 두고 여러 개념을 섞어 다시 떠올릴 때 오래 기억돼요. 그래서 복습 날짜를 정해 섞어서 물어봐요.</p>';
 $('tp-review').innerHTML=h+'</div>';
 const byId=id=>QALL.find(q=>q.id===id);
 if($('sess'))$('sess').onclick=startSession;
 $('tp-review').querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{const q=byId(b.dataset.rs);reviewQ=q;$('ov').hidden=true;play();playSeg(firstOf(q.si));$('player').scrollIntoView({behavior:'smooth',block:'start'})});
 $('tp-review').querySelectorAll('[data-rq]').forEach(b=>b.onclick=()=>{const q=byId(b.dataset.rq);if(playing)pause();showQ(q,'다시 풀기 · '+q.tag,()=>{},'닫기');$('player').scrollIntoView({behavior:'smooth',block:'start'})});
 $('tp-review').querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const q=byId(b.dataset.rc);if(playing)pause();$('ov').hidden=false;$('box').style.width='min(760px,100%)';
  $('box').innerHTML='<span class="chip" style="align-self:flex-start">'+esc(q.tag)+'</span><div class="ovcards">'+q.cards.map(flipHTML).join('')+'</div><button class="btn pri" id="ovClose">닫기</button>';wireCards($('box'));
  $('ovClose').onclick=()=>{$('ov').hidden=true;$('box').style.width='';renderAll()};$('player').scrollIntoView({behavior:'smooth',block:'start'})});
 if($('rvCards'))$('rvCards').onclick=()=>{cardFilter='hard';renderCards();openTab('cards')};
}
/* ---------- 섞어 복습: 오늘 날짜가 된 문제와 카드를 장면이 겹치지 않게 번갈아 ---------- */
const cardSi=i=>{const k=SCENE_CARDS.findIndex((a,si)=>si<S.length-1&&a.includes(i));return k<0?0:k};
function interleave(items){const g={};items.forEach(it=>{(g[it.si]=g[it.si]||[]).push(it)});
 Object.values(g).forEach(a=>a.sort(()=>Math.random()-.5));const ks=Object.keys(g).sort(()=>Math.random()-.5),out=[];
 while(out.length<items.length)ks.forEach(k=>{if(g[k].length)out.push(g[k].shift())});return out}
function startSession(){
 const items=[...dueQs().map(q=>({t:'q',q,si:q.si})),...dueCards().map(i=>({t:'c',i,si:cardSi(i)}))];if(!items.length)return;
 if(playing)pause();reviewQ=null;runSession(interleave(items).slice(0,12),0,{ok:0,nq:0});$('player').scrollIntoView({behavior:'smooth',block:'start'});
}
function runSession(list,k,st){
 if(k>=list.length){sessionEnd(st);return}
 const it=list[k],lab='섞어 복습 '+(k+1)+' / '+list.length,last=k===list.length-1;
 if(it.t==='q'){st.nq++;showQ(it.q,lab,ok=>{if(ok)st.ok++;runSession(list,k+1,st)},last?'결과 보기':'다음')}
 else cardStep(it.i,lab,()=>runSession(list,k+1,st));
}
function cardStep(i,lab,next){
 const c=CARDS[i];$('ov').hidden=false;
 $('box').innerHTML='<span class="chip warn" style="align-self:flex-start">'+esc(lab)+' · 카드</span><div class="q">'+esc(c[0])+'</div><div class="exp">답을 먼저 머릿속으로 떠올린 다음 열어 보세요.</div><div id="cr" class="row"><button class="btn pri" id="cOpen">떠올려 봤어요, 답 보기</button></div>';
 $('cOpen').onclick=()=>{$('cr').outerHTML='<div class="exp" style="color:var(--ink)">'+esc(c[1])+'</div><div class="row"><button class="btn" id="cK">맞게 떠올렸어요</button><button class="btn" id="cH">헷갈렸어요</button></div>';
  $('cK').onclick=()=>{DB.cards[i]='know';sched(cKey(i),'sure');renderAll();next()};
  $('cH').onclick=()=>{DB.cards[i]='hard';sched(cKey(i),'wrong');renderAll();next()};$('cK').focus()};
 $('cOpen').focus();
}
function sessionEnd(st){
 const tm=dueAt(1),nx=Object.values(DB.sr).filter(x=>x.due>now()&&x.due<=tm).length;
 $('ov').hidden=false;
 $('box').innerHTML='<div style="font-size:34px;text-align:center">✓</div><div class="q" style="text-align:center">오늘 복습을 마쳤어요</div><div class="exp">'+(st.nq?'문제 '+st.ok+' / '+st.nq+' 맞혔어요. ':'')+'숙달한 개념은 '+mastered()+' / '+QALL.length+'개예요. '+(nx?'내일 다시 볼 것이 '+nx+'개 있어요.':'내일은 복습할 것이 없어요.')+'</div><button class="btn pri" id="sClose" style="align-self:center">닫기</button>';
 $('sClose').onclick=()=>{$('ov').hidden=true;renderAll()};$('sClose').focus();
}
function renderStats(){
 const seen=DB.seen.length,tot=S.length,nd=dueQs().length+dueCards().length,sk=streak();
 $('stats').innerHTML=
  '<div class="stat"><small>진도</small><strong>'+seen+' / '+tot+' 장면</strong><div class="mbar"><span style="width:'+(seen/tot*100)+'%"></span></div></div>'+
  '<div class="stat"><small>숙달한 개념</small><strong>'+mastered()+' / '+QALL.length+'</strong><div class="mbar"><span style="width:'+(mastered()/QALL.length*100)+'%"></span></div></div>'+
  '<div class="stat"><small>오늘 복습</small><strong>'+(nd?nd+'개 남음':'다 했어요')+'</strong></div>'+
  '<div class="stat"><small>연속 학습</small><strong>'+sk+'일째 🔥</strong></div>';
 $('rvCnt').textContent=nd?String(nd):'';
}
function renderChap(){
 const cur=segs[idx].si,weakSi=new Set(weakQs().map(q=>q.si));
 $('chap').innerHTML=S.map((sl,si)=>'<button class="cp'+(DB.seen.includes(si)?' done':'')+(si===cur?' cur':'')+(weakSi.has(si)?' weak':'')+'" data-s="'+si+'" title="'+esc(sl.t)+'"'+(si===cur?' aria-current="step"':'')+'><i>'+(weakSi.has(si)?'!':DB.seen.includes(si)?'✓':si+1)+'</i>'+esc(SHORT[si])+'</button>').join('');
 $('chap').querySelectorAll('.cp').forEach(b=>b.onclick=()=>{if(!$('ov').hidden)return;reviewQ=null;playSeg(firstOf(+b.dataset.s))});
 const c=$('chap').querySelector('.cur');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest',inline:'nearest'});
}
function renderAll(skipCards){renderStats();renderChap();renderReview();if(!skipCards)renderCards()}

/* ---------- 노트 ---------- */
const noteEl=$('note');noteEl.value=DB.note||'';
const showSaved=()=>{$('noteSaved').textContent=DB.noteAt?'저장됨 · '+new Date(DB.noteAt).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}):(store?'쓰는 대로 이 브라우저에 저장돼요.':'이 브라우저에서는 저장이 막혀 있어 창을 닫으면 사라져요.')};
let noteT=null;noteEl.oninput=()=>{clearTimeout(noteT);noteT=setTimeout(()=>{DB.note=noteEl.value;DB.noteAt=Date.now();save();showSaved()},400)};
$('noteMark').onclick=()=>{const g=segs[idx],tag='['+(g.si+1)+'장면 '+SHORT[g.si]+' · '+fmt(g.st)+'] ',p=noteEl.selectionStart??noteEl.value.length;
 const pre=noteEl.value.slice(0,p),add=(pre&&!pre.endsWith('\n')?'\n':'')+tag;noteEl.value=pre+add+noteEl.value.slice(p);noteEl.focus();noteEl.selectionStart=noteEl.selectionEnd=(pre+add).length;noteEl.oninput()};
const inApp=(()=>{try{const C=window.parent.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(e){return false}})();
if(inApp)$('noteDl').textContent='노트 복사';
$('noteDl').onclick=()=>{if(inApp){const t=META.noteName+'\n\n'+noteEl.value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>alert('노트를 복사했어요. 메모 앱에 붙여 넣어 보관하세요.'),()=>alert('복사하지 못했어요. 노트 글을 길게 눌러 직접 복사해 주세요.'));return}const b=new Blob([META.noteName+'\n\n'+noteEl.value],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=META.noteFile||(META.id+'-노트.txt');document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
showSaved();

/* ---------- 조작 ---------- */
$('play').onclick=()=>{if(!$('ov').hidden)return;if(playing){pause()}else if(needPre()){preQuiz(0)}else{play();playSeg(idx)}};
$('prev').onclick=()=>{if($('ov').hidden)playSeg(Math.max(0,idx-1))};
$('next').onclick=()=>{if(!$('ov').hidden)return;if(idx+1>=segs.length){pause();finalQuiz(0,0)}else playSeg(idx+1)}; // 마지막 문장에서 '다음'은 같은 문장을 다시 틀지 않고 마무리 퀴즈로
$('speed').textContent=spLabel(speed);
$('speed').onclick=()=>{const old=speed;speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];DB.speed=speed;save();$('speed').textContent=spLabel(speed);if(playing)retimeSpeed(old)};
/* 재생 중 속도 바꾸기: 지금 위치와 판서를 그대로 두고 남은 시간만 새 속도로 다시 잡아요 */
function retimeSpeed(old){const g=segs[idx],mode=voiceMode();
 if(mode==='tts'||!curDone){playSeg(idx);return} // 브라우저 음성은 말하는 도중 속도를 못 바꿔서 그 문장만 다시 읽어요
 let el;
 if(mode==='ai'){audio.playbackRate=speed;el=SEGA?audio.currentTime-SEGA[idx].a:audio.currentTime}
 else el=(Date.now()-segStart)/1000*old;
 el=Math.max(0,Math.min(g.d,el));
 segStart=Date.now()-el/speed*1000;
 if(board)board.ev.forEach(e=>{if(e.pend){clearTimeout(e.pend);schedEv(e,Math.max(0,evTime(e)-el)/speed*1000)}});
 const done=curDone,my=token;clearTimeout(timer);
 if(mode==='ai')timer=setTimeout(()=>{if(my===token&&audio.paused)done()},((g.d-el)*1.6/speed+4)*1000);
 else timer=setTimeout(done,(g.d-el)*1000/speed);
}
$('capBtn').onclick=()=>{DB.cap=!capOn();save();drawCap()};
$('voice').onclick=()=>{if(!AUD&&(!synth||!koVoice)){$('cap').textContent='이 브라우저에는 한국어 음성이 없어 자막으로만 재생해요. 크롬이나 사파리, 휴대폰 기본 브라우저에서는 대부분 음성이 나와요.';return}voiceOn=!voiceOn;renderVoice();if(playing)playSeg(idx)};
$('track').onclick=e=>{if(!$('ov').hidden)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*TOTAL;let k=0;segs.forEach((g,i)=>{if(g.st<=x)k=i});playSeg(k)};
function drawTrack(){$('track').querySelectorAll('i').forEach(n=>n.remove());$('track').insertAdjacentHTML('beforeend',CHK.map(m=>{const l=lastOf(m.si);return '<i style="left:'+(segs[l].st+segs[l].d)/TOTAL*100+'%" title="확인 문제"></i>'}).join(''));renderScript()}
function renderScript(){
 $('scriptPanel').innerHTML='<h3>대본 <span class="chip warn" style="font-size:12px;margin-left:6px">초안 · 기본서 반영 전</span></h3>'+S.map((sl,si)=>'<div class="sh">'+(si+1)+'. '+esc(sl.t)+'</div>'+segs.map((g,i)=>g.si===si?'<button class="line" data-i="'+i+'">'+fmt(g.st)+'  '+esc(g.t)+'</button>':'').join('')).join('');
 $('scriptPanel').querySelectorAll('.line').forEach(l=>l.onclick=()=>{if(!$('ov').hidden)return;playSeg(+l.dataset.i);$('player').scrollIntoView({behavior:'smooth',block:'nearest'})});
}
drawTrack();

document.addEventListener('keydown',e=>{const tg=e.target.tagName;if(tg==='TEXTAREA'||tg==='INPUT')return;if(tg==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;if(!$('ov').hidden)return;
 if(e.key===' '){e.preventDefault();$('play').click()}else if(e.key==='ArrowRight')$('next').click();else if(e.key==='ArrowLeft')$('prev').click()});
window.addEventListener('pagehide',()=>{if(synth)synth.cancel();audio.pause()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&gPull()){save();renderAll()}});
/* 크게 보기: 사이트·앱 안(iframe)에서는 바깥 화면에 알려 화면 전체로 넓히고, 따로 연 창에서는 브라우저 전체 화면을 써요. */
const inFrame=(()=>{try{return window.parent!==window}catch(e){return true}})();let fsOn=false;
function setFs(on){fsOn=on;document.documentElement.classList.toggle('fs',on);const b=$('fsb');b.textContent=on?'✕ 닫기':'⛶ 크게';b.setAttribute('aria-label',on?'전체 화면 닫기':'전체 화면');
 if(inFrame){try{parent.postMessage({type:'lecture-fs',on},'*')}catch(e){}}
 else{const d=document.documentElement;try{if(on&&d.requestFullscreen&&!document.fullscreenElement)d.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
 if(!on)$('player').classList.remove('idle');else wake();setTimeout(fit,60);setTimeout(fit,400)}
$('fsb').onclick=()=>setFs(!fsOn);
let idleT=0;const wake=()=>{$('player').classList.remove('idle');clearTimeout(idleT);if(fsOn)idleT=setTimeout(()=>{if(fsOn&&playing&&$('ov').hidden)$('player').classList.add('idle')},3000)};
['pointerdown','pointermove','keydown'].forEach(ev=>$('player').addEventListener(ev,wake,{passive:true}));
$('bw').addEventListener('click',()=>{if(fsOn&&$('player').classList.contains('idle'))wake()});
window.addEventListener('message',e=>{const d=e.data;if(d&&d.type==='lecture-fs-exit'&&fsOn)setFs(false)});
document.addEventListener('fullscreenchange',()=>{if(!inFrame&&!document.fullscreenElement&&fsOn)setFs(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fsOn)setFs(false)});
window.addEventListener('resize',()=>setTimeout(fit,60));
const post=()=>{if(fsOn)return;try{parent.postMessage({type:'lecture-height',h:Math.ceil(document.body.getBoundingClientRect().height)},'*')}catch(e){}};
new ResizeObserver(post).observe(document.body);

/* ---------- 시작: 지난번 멈춘 곳부터 ---------- */
const requestedScene=Number(new URLSearchParams(location.search).get('fromScene'));
const fromQuiz=Number.isInteger(requestedScene)&&requestedScene>=2&&requestedScene<=S.length&&firstOf(requestedScene-1)>=0;
if(fromQuiz)idx=firstOf(requestedScene-1);
else if(DB.idx>0&&DB.idx<segs.length)idx=DB.idx;
// ?board=3 → 3장면 판서를 끝까지 그린 모습(제작할 때 글자 위치 확인용, 기록은 안 바뀜)
const PV=(()=>{const m=/[?&]board=(\d{1,2})/.exec(location.search);return m?Math.min(S.length,Math.max(1,+m[1]))-1:-1})();
if(PV>=0)idx=lastOf(PV);
renderAll();
// 글꼴이 다 오면 장면을 그려요(밑줄 위치가 글꼴에 따라 달라져서)
const start=()=>{board=null;applyBoard(idx,false);drawCap();tick();
 if(idx>0&&PV<0){$('cap').innerHTML='';const w=document.createElement('div');w.className='resume';w.innerHTML='<span>'+(fromQuiz?'점검에서 선택한 ':'지난번 ')+''+(segs[idx].si+1)+'장면 '+esc(SHORT[segs[idx].si])+'('+fmt(segs[idx].st)+')'+(fromQuiz?'부터 들어 보세요.':'에서 멈췄어요.')+'</span><button class="btn mini" id="resGo" style="background:var(--brand);border-color:var(--brand);color:#fff">'+(fromQuiz?'이 장면 듣기':'이어서 듣기')+'</button><button class="btn mini" id="resTop">처음부터</button>';$('cap').appendChild(w);
  $('resGo').onclick=()=>{play();playSeg(idx)};$('resTop').onclick=()=>{asked=[];playSeg(0)}}};
start();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(!playing)start()});
