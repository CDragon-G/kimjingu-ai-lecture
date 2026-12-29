// Capacitor runs this after copying out/ into the platform. Never edit public/ or out/.
import {readFileSync,writeFileSync,readdirSync,realpathSync,unlinkSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';

function packageAndroid(){
  const dir = resolve('android/app/src/main/assets/public');
  const web = resolve('out');
  const guides = ['course-preview/check.mp4','imyong-study/focus.mp4'];
  const media = readdirSync(resolve(web,'lec/media'))
    .filter(n=>/^hf_[\w-]+\.(mp3|mp4)$/.test(n)).map(n=>'lec/media/'+n);
  const lessons = readdirSync(resolve(web,'lec')).filter(n=>/^dev\d+\.html$/.test(n));
  const keep = process.env.ANDROID_KEEP_LESSONS === '1';
  const remove = keep ? guides : [...guides,...media];
  const planned = new Map(), metadata = {};
  const helper = readFileSync(new URL('lesson-media.js',import.meta.url),'utf8');
  const verify = process.argv.includes('--verify');
  // Reject links or stale output. Do all checks before dropping any copied file.
  function check(name){
    const dest = resolve(dir,name);
    if (realpathSync(dest)!==dest) throw Error('Unexpected asset path: '+name);
    const bytes = readFileSync(resolve(web,name));
    if (!verify && !bytes.equals(readFileSync(dest))) throw Error('Copy differs: '+name);
    return bytes;
  }
  for (const name of remove) {
    if (verify && existsSync(resolve(dir,name))) throw Error('Media still packaged: '+name);
    const bytes = verify ? readFileSync(resolve(web,name)) : check(name);
    metadata['/'+name] = {bytes:bytes.length,sha:createHash('sha256').update(bytes).digest('hex'),
      type:name.endsWith('.mp4')?'video/mp4':'audio/mpeg'};
  }
  if (!keep) {
    const used = new Set();
    for (const name of lessons) {
      const file = 'lec/'+name;
      const html = check(file).toString('utf8');
      const entries = media.filter(path=>html.includes(path.slice('lec/media/'.length)));
      if (!entries.length) continue;
      const table={};
      for (const key of entries) {used.add(key);table['/'+key]=metadata['/'+key];}
      planned.set(resolve(dir,file),instrument(html,table,name));
    }
    if (!media.length || used.size!==media.length) throw Error('Check lesson media references');
    planned.set(resolve(dir,'lec/lesson-media.js'),helper);
  }
  // cap sync logs copy failures and can continue. Check the resulting files again.
  if (verify) {
    for (const [path,html] of planned) {
      if (readFileSync(path,'utf8')!==html) throw Error('Android player mismatch: '+path);
    }
    if (keep) for (const name of media) {
      if (!readFileSync(resolve(dir,name)).equals(readFileSync(resolve(web,name)))) throw Error('Missing local clip: '+name);
    }
    console.log('Android media verified');
    return;
  }
  for (const [path,html] of planned) writeFileSync(path,html);
  for(const name of remove) unlinkSync(resolve(dir,name));
  console.log('Android only. Removed copied media:',remove.length,
    'bytes:',Object.values(metadata).reduce((s,x)=>s+x.bytes,0));
}

// Guard the shared player layout. A player redesign must not silently produce a broken APK.
function instrument(html,table,name) {
  function once(before,after) {
    if (html.split(before).length!==2) throw Error(name+' player changed: '+before);
    html = html.replace(before,()=>after);
  }
  once('<script>{','<script src="/lec/lesson-media.js"></script>\n<script>{\nconst mobileAV=lessonMedia('+JSON.stringify(table)+');');
  once('function stopAudio(){','function stopAudio(){if(mobileAV.waiting){mobileAV.waiting=false;drawCap()}');
  once('if(playing)el+=','if(playing&&!mobileAV.waiting)el+=');
  once('function playSeg(i){',resumeHelpers+'\nfunction playSeg(i){if(i!==idx)clearPoint();');
  once('function pause(){playing=false;', 'function pause(){savePoint();playing=false;');
  once('const start=()=>{board=null;', 'if(fromQuiz||PV>=0)point=null;const start=()=>{board=null;');
  once('if(idx>0&&PV<0)', 'if((idx>0||resumeAt(idx)>0)&&PV<0)');
  once("'('+fmt(segs[idx].st)+')'", "'('+fmt(segs[idx].st+resumeAt(idx))+')'");
  once("$('resTop').onclick=()=>{asked=[];", "$('resTop').onclick=()=>{clearPoint();asked=[];");
  once('if(Math.abs(audio.currentTime-x.a)>0.6)audio.currentTime=x.a',
       'if(my===token&&Math.abs(audio.currentTime-x.a-offset)>0.08)audio.currentTime=x.a+offset');
  once('schedEv(e,evTime(e)/speed*1000)', 'if(evTime(e)<skipTo)e.run(false,1);else schedEv(e,(evTime(e)-skipTo)/speed*1000)');
  once('function applyBoard(i,anim){','function applyBoard(i,anim,skipTo=0){');
  once('applyBoard(i,playing);',sceneGate);
  once('v.src=it.src;', 'if(mobileAV.url(it.src))v.src=mobileAV.url(it.src);');
  once("el.querySelector('.vr').onclick=(e)=>{e.stopPropagation();go(speed)};",replay);
  once('const x=SEGA[i],last=', 'const x={...SEGA[i],src:mobileAV.url(SEGA[i].src)},last=');
  once('const nx=SEGA[firstOf(g.si+1)];if(nx)preload(nx.src);',
       'const nx=SEGA[firstOf(g.si+1)];if(nx)mobileAV.prepare(nx.src).catch(()=>{});');
  once('const preAud={};function preload(src){if(!src||preAud[src])return;const a=new Audio();a.preload=\'auto\';a.src=src;preAud[src]=a}','');
  return html;
}

// A learner can scrub to an example and replay it without starting the narration.
const replay = `
   const replayButton = el.querySelector('.vr');
   replayButton.onclick=async e=>{
     e.stopPropagation();
     replayButton.disabled=true;
     const at=token;
     try {
       await mobileAV.prepare(it.src);
       if (!v.isConnected || at!==token) return;
       if (!v.src) v.src=mobileAV.url(it.src);
       replayButton.textContent='↻ 다시 보기';
       go(speed);
     } catch { replayButton.textContent='연결 후 다시 시도'; }
     finally { replayButton.disabled=false; }
   };`;

// Inserted in playSeg, just after the player saves the new position.
const sceneGate = `
  if (playing) {
    const needed = S[segs[i].si].B.filter(x=>x.k==='V').map(x=>x.src);
    if (voiceMode()==='ai' && SEGA) needed.push(SEGA[i].src);
    if (needed.some(path=>!mobileAV.url(path))) {
      const current=token;
      mobileAV.waiting=true;
      const caption=$('cap');
      caption.classList.remove('off');
      caption.textContent='강의 자료를 불러오고 있어요…';
      Promise.all(needed.map(mobileAV.prepare)).then(()=>{
        if (current!==token || !playing) return;
        board=null;
        playSeg(i);
      },()=>{
        if (current!==token || !playing) return;
        pause();
        caption.classList.remove('off');
        caption.setAttribute('role','status');
        caption.textContent='자료를 불러오지 못했어요. 연결 후 재생을 누르면 여기서 이어져요.';
      });
      return;
    }
  }
  const offset=playing&&voiceMode()==='ai'?resumeAt(i):0;
  if(offset>0){board=null;segStart=Date.now()-offset*1000/speed}
  applyBoard(i,playing,offset);
`;

const resumeHelpers = `
const resumeKey=KEY+':audio-offset';
let point=null;
try {point=JSON.parse(store?.getItem(resumeKey)||'null')} catch {}
function clearPoint(){
 if(!point)return;
 point=null;
 try {store?.removeItem(resumeKey)}catch{}
}
function resumeAt(i){
 const clip=SEGA?.[i];
 if(!clip||!point||point.i!==i||point.src!==clip.src||!(point.t>clip.a&&point.t<clip.b-.08))return 0;
 return point.t-clip.a;
}
function savePoint(){
 const clip=SEGA?.[idx],t=audio.currentTime;
 if(!playing||mobileAV.waiting||!clip||audio.src!==mobileAV.url(clip.src)||t<=clip.a||t>=clip.b-.08)return;
 point={i:idx,src:clip.src,t};
 try {store?.setItem(resumeKey,JSON.stringify(point))} catch {}
}
audio.addEventListener('timeupdate',savePoint);
window.addEventListener('pagehide',savePoint);
`;

if (process.env.CAPACITOR_PLATFORM_NAME === 'android') packageAndroid();
