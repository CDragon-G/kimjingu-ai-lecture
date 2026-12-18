// 강의 빌드: lectures/data/*.js 를 판서 엔진과 합쳐 public/lec/ 에 강의 파일을 만들어요.
// 실행: node lectures/scripts/build.mjs   (설치할 것 없음, Node 18 이상)
// 만드는 것
//   public/lec/<id>.html          학생이 보는 강의(파일 하나로 완결)
//   public/lec/<id>-script.html   선생님 검수용 대본(장면별 확인 표시·메모)
//   public/lec/index.json         강의 목록과 문제·카드(사이트의 '오늘 복습'이 씀)
//   public/demo/lecture-dev-principles.html   dev01의 예전 주소(이미 공유한 링크용)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LEC = path.join(ROOT, 'lectures');
const OUT = path.join(ROOT, 'public', 'lec');
const LEGACY = { dev01: path.join(ROOT, 'public', 'demo', 'lecture-dev-principles.html') };
const REVIEW = { draft: '검수 전 초안', checking: '선생님 검수 중', approved: '선생님 검수 완료' };

const head = fs.readFileSync(path.join(LEC, 'engine', 'head.html'), 'utf8');
const kit = fs.readFileSync(path.join(LEC, 'engine', 'kit.js'), 'utf8');
const engine = fs.readFileSync(path.join(LEC, 'engine', 'engine.js'), 'utf8');

const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const errors = [];
const warns = [];

function load(file) {
  const code = fs.readFileSync(file, 'utf8');
  const out = vm.runInNewContext(kit + '\n' + code + '\n;({META,S,CHK,FIN,CARDS,SCENE_CARDS,SHORT})', {}, { filename: file });
  return { code, ...out };
}

function check(L, file) {
  const e = (m) => errors.push(path.basename(file) + ': ' + m);
  const w = (m) => warns.push(path.basename(file) + ': ' + m);
  const { META: M, S, CHK, FIN, CARDS, SCENE_CARDS, SHORT } = L;
  if (!/^[a-z0-9-]+$/.test(M.id || '')) e('META.id는 영문 소문자·숫자·하이픈만 써요');
  if (path.basename(file, '.js') !== M.id) e('파일 이름과 META.id가 같아야 해요 (' + M.id + '.js)');
  for (const k of ['exam', 'subject', 'num', 'minutes', 'title']) if (!M[k]) e('META.' + k + '가 비어 있어요');
  if (!REVIEW[M.review]) e("META.review는 'draft', 'checking', 'approved' 중 하나예요");
  if (M.review === 'approved' && !M.reviewer) w('검수 완료인데 META.reviewer(검수한 분)가 비어 있어요');
  if (!Array.isArray(S) || !S.length) e('장면(S)이 없어요');
  if (SHORT.length !== S.length) e('SHORT(장면 짧은 이름) 수가 장면 수(' + S.length + ')와 달라요');
  if (SCENE_CARDS.length !== S.length) e('SCENE_CARDS 수가 장면 수(' + S.length + ')와 달라요');
  S.forEach((sc, i) => {
    if (!sc.t || !Array.isArray(sc.s) || !sc.s.length) e(i + 1 + '장면: 제목(t)이나 대본(s)이 없어요');
    (sc.B || []).forEach((b) => {
      if (typeof b.cue !== 'number' || b.cue < 0 || b.cue >= sc.s.length) e(i + 1 + '장면: 판서 cue ' + b.cue + '가 문장 수(' + sc.s.length + ')를 벗어나요');
      for (const m of String(b.txt || '').matchAll(/\[\[([a-z0-9]+)(?::([a-z]))?(?:@([\d.]+))?\|/g))
        if (m[3] && (+m[3] < 0 || +m[3] >= sc.s.length)) e(i + 1 + '장면: 표시 cue ' + m[3] + '가 문장 수를 벗어나요');
    });
  });
  if (M.audio) {
    const sc = M.audio.scenes || [];
    if (sc.length !== S.length) e('META.audio.scenes 수(' + sc.length + ')가 장면 수(' + S.length + ')와 달라요');
    sc.forEach((x, i) => {
      if (!x.f) e('META.audio ' + (i + 1) + '장면: 파일 이름(f)이 없어요');
      if (!S[i] || !Array.isArray(x.t) || x.t.length !== S[i].s.length) e('META.audio ' + (i + 1) + '장면: 문장 시각(t) 수가 문장 수와 달라요');
      else x.t.forEach(([p, q], j) => { if (!(q > p)) e('META.audio ' + (i + 1) + '장면 ' + (j + 1) + '번째 문장: 끝 시각이 시작보다 커야 해요'); });
    });
  }
  (M.pre || []).forEach((id) => { if (!CHK.some((q) => q.id === id)) e('META.pre의 ' + id + '가 확인 문제(CHK)에 없어요'); });
  const ids = new Set();
  [...CHK, ...FIN].forEach((q) => {
    if (ids.has(q.id)) e('문제 id ' + q.id + '가 겹쳐요');
    ids.add(q.id);
    if (!Array.isArray(q.o) || q.o.length < 2) e(q.id + ': 보기가 2개 이상 있어야 해요');
    if (!(q.a >= 0 && q.a < q.o.length)) e(q.id + ': 정답 번호 a가 보기 범위를 벗어나요(0부터 세요)');
    if (!(q.si >= 0 && q.si < S.length)) e(q.id + ': 장면 번호 si가 범위를 벗어나요(0부터 세요)');
    (q.cards || []).forEach((c) => { if (!(c >= 0 && c < CARDS.length)) e(q.id + ': 카드 번호 ' + c + '가 없어요'); });
    if (!q.tag) w(q.id + ': tag(복습 목록에 보일 개념 이름)가 없어요');
    if (!q.e) w(q.id + ': 해설(e)이 없어요');
  });
  SCENE_CARDS.flat().forEach((c) => { if (!(c >= 0 && c < CARDS.length)) e('SCENE_CARDS의 카드 번호 ' + c + '가 없어요'); });
  CHK.forEach((q) => { if (CHK.filter((x) => x.si === q.si).length > 1) w(q.si + 1 + '장면에 확인 문제가 둘 이상이면 첫 문제만 강의 중에 나와요'); });
}

function page(L) {
  const M = L.META;
  const chip = REVIEW[M.review] + (M.basis ? ' · ' + M.basis : '');
  let h = head;
  const val = {
    PAGE_TITLE: M.pageTitle || M.title, SEARCH: M.search || M.title, EXAM: M.exam, SUBJECT: M.subject,
    NUM: M.num, MINUTES: M.minutes, TITLE: M.title, STATUS_CHIP: chip, SOURCE_NOTE: M.sourceNote || '',
  };
  for (const k in val) h = h.split('{{' + k + '}}').join(escH(val[k]));
  return h + '<script>{\n' + kit + '\n' + L.code + '\n' + engine + '\n}</script></body></html>\n';
}

/* ---------- 검수용 대본 ---------- */
const MARKTAG = { u: 'u', u2: 'u', w: 'u', c: 'circ', b: 'boxm', h: 'mark', x: 's' };
function boardText(t) {
  return escH(t).replace(/\[\[([a-z0-9]+)(?::[a-z])?(?:@[\d.]+)?\|(.*?)\]\]/g, (_, k, x) => {
    const tg = MARKTAG[k] || 'u';
    return tg === 'circ' || tg === 'boxm' ? '<span class="' + tg + '">' + x + '</span>' : '<' + tg + '>' + x + '</' + tg + '>';
  });
}
const hash = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 10);

function qHTML(q, label) {
  return '<div class="q"><div class="ql">' + escH(label) + ' · <code>' + escH(q.id) + '</code> · 복습 이름: ' + escH(q.tag || '') + '</div><p class="qq">' + escH(q.q) + '</p><ol>' +
    q.o.map((o, i) => '<li' + (i === q.a ? ' class="ans"' : '') + '>' + escH(o) + (i === q.a ? ' <b>← 정답</b>' : '') + '</li>').join('') + '</ol>' +
    '<p><b>해설</b> ' + escH(q.e || '') + '</p>' + (q.wq ? '<p><b>왜 질문</b> ' + escH(q.wq) + '<br><b>예시 답</b> ' + escH(q.wa || '') + '</p>' : '') + '</div>';
}
function cardsHTML(L, list) {
  return list.length ? '<table class="cards"><tr><th>#</th><th>앞면</th><th>뒷면</th></tr>' + list.map((i) => '<tr><td>' + (i + 1) + '</td><td>' + escH(L.CARDS[i][0]) + '</td><td>' + escH(L.CARDS[i][1]) + '</td></tr>').join('') + '</table>' : '';
}
function reviewBox(key, h, title) {
  return '<div class="rbox" data-k="' + key + '" data-h="' + h + '" data-t="' + escH(title) + '"><div class="rrow"><label><input type="radio" name="' + key + '" value="ok"> 확인했어요</label><label><input type="radio" name="' + key + '" value="fix"> 고칠 곳이 있어요</label><span class="chg" hidden>지난번 확인 뒤 내용이 바뀌었어요. 다시 봐 주세요.</span></div><textarea placeholder="고칠 곳, 기본서 용어, 기출 표현 등을 적어 주세요"></textarea></div>';
}
function scriptPage(L) {
  const M = L.META;
  const shown = new Set();
  let body = '';
  L.S.forEach((sc, si) => {
    const qs = L.CHK.filter((q) => q.si === si);
    const cards = L.SCENE_CARDS[si].filter((c) => si === L.S.length - 1 || !shown.has(c));
    cards.forEach((c) => shown.add(c));
    const board = (sc.B || []).filter((b) => b.txt).sort((a, b) => a.cue - b.cue);
    const h = hash({ t: sc.t, s: sc.s, b: board.map((b) => b.txt), q: qs, c: cards.map((c) => L.CARDS[c]) });
    body += '<section><h2><span class="no">' + (si + 1) + '</span>' + escH(sc.t) + ' <small>' + escH(L.SHORT[si]) + '</small></h2>' +
      '<div class="cols"><div><h3>대본</h3><ol class="say">' + sc.s.map((x) => '<li>' + escH(x) + '</li>').join('') + '</ol></div>' +
      '<div><h3>칠판에 쓰는 글</h3><ul class="board">' + board.map((b) => '<li><span class="cue">' + (Math.floor(b.cue) + 1) + '번 문장</span>' + boardText(b.txt) + '</li>').join('') + '</ul></div></div>' +
      qs.map((q, i) => qHTML(q, '장면 확인 문제' + (qs.length > 1 ? ' ' + (i + 1) : ''))).join('') +
      (cards.length ? '<h3>이 장면 암기카드</h3>' + cardsHTML(L, cards) : '') +
      reviewBox('s' + si, h, si + 1 + '장면 ' + L.SHORT[si]) + '</section>';
  });
  const fh = hash(L.FIN);
  body += '<section><h2><span class="no">끝</span>마무리 퀴즈</h2>' + L.FIN.map((q, i) => qHTML(q, (q.tier ? (q.tier <= (M.tier || 10) ? '상담 사례 문제 ' : '사례 문제(제작 수준 ' + q.tier + ' 미리보기) ') : '마무리 ') + (i + 1))).join('') + reviewBox('fin', fh, '마무리 퀴즈') + '</section>';
  const rest = L.CARDS.map((c, i) => i).filter((i) => !shown.has(i));
  if (rest.length) body += '<section><h2><span class="no">+</span>장면에 안 붙은 카드</h2>' + cardsHTML(L, rest) + reviewBox('cards', hash(rest.map((i) => L.CARDS[i])), '장면에 안 붙은 카드') + '</section>';
  const status = REVIEW[M.review] + (M.reviewer ? ' · ' + M.reviewer + (M.reviewedAt ? ' ' + M.reviewedAt : '') : '');
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>검수용 대본 · ${escH(M.num)}강 ${escH(M.title)}</title>
<style>
:root{--ink:#1d2330;--ink2:#4a5263;--ink3:#7a8191;--line:#dfe3ea;--bg:#f6f7f9;--brand:#2f5bd3;--ok:#1f8a4c;--warn:#b3541e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.65 -apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif}
.wrap{max-width:980px;margin:0 auto;padding:24px 18px 80px}
header{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin-bottom:16px}
h1{font-size:22px;margin:4px 0 6px}.crumb{color:var(--ink3);font-size:13px}.how{color:var(--ink2);font-size:14px;margin:8px 0 0}
.bar{position:sticky;top:0;z-index:5;background:rgba(246,247,249,.95);backdrop-filter:blur(6px);display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 0;margin-bottom:6px}
.bar .prog{font-weight:700}.bar .sp{flex:1}
button{font:inherit;font-size:14px;border:1px solid var(--line);background:#fff;border-radius:9px;padding:7px 12px;cursor:pointer}button.pri{background:var(--brand);border-color:var(--brand);color:#fff}
section{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 20px;margin:14px 0;break-inside:avoid-page}
h2{font-size:18px;margin:0 0 10px;display:flex;align-items:center;gap:10px}h2 small{color:var(--ink3);font-weight:400;font-size:13px}
.no{display:inline-grid;place-items:center;min-width:30px;height:30px;border-radius:8px;background:#e9eefb;color:var(--brand);font-size:14px;padding:0 6px}
h3{font-size:13px;color:var(--ink3);margin:12px 0 4px;font-weight:600}
.cols{display:grid;grid-template-columns:1.3fr 1fr;gap:18px}@media(max-width:720px){.cols{grid-template-columns:1fr}}
ol.say{margin:0;padding-left:22px}ol.say li{margin:3px 0}
ul.board{margin:0;padding:10px 12px;list-style:none;background:#24302a;color:#f4f1e8;border-radius:10px;font-size:14px}ul.board li{margin:4px 0}
.cue{display:inline-block;font-size:11px;color:#a8e6a3;margin-right:6px}
ul.board u{text-decoration-color:#ffd96a;text-decoration-thickness:2px}ul.board mark{background:#ffd96a55;color:inherit}ul.board s{text-decoration-color:#ff7a6e}
.circ{border:1.5px solid #ff9db0;border-radius:999px;padding:0 5px}.boxm{border:1.5px solid #ffd96a;padding:0 4px}
.q{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:12px 0}.ql{font-size:12px;color:var(--ink3)}.qq{font-weight:600;margin:4px 0}
.q ol{margin:4px 0 6px;padding-left:22px}.q li.ans{color:var(--ok)}.q p{margin:4px 0;font-size:14px;color:var(--ink2)}
code{font-size:12px;background:#f0f2f5;padding:1px 5px;border-radius:5px}
table.cards{border-collapse:collapse;width:100%;font-size:14px}table.cards th,table.cards td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}table.cards th{background:#f6f7f9;font-weight:600}
.rbox{margin-top:14px;border-top:1px dashed var(--line);padding-top:12px}.rrow{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-weight:600}
.rrow label{display:flex;gap:6px;align-items:center;cursor:pointer}.rbox textarea{width:100%;min-height:58px;margin-top:8px;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font:inherit;font-size:14px}
.rbox.ok{background:linear-gradient(90deg,#e8f6ee,transparent 60%)}.rbox.fix{background:linear-gradient(90deg,#fdf0e8,transparent 60%)}
.chg{color:var(--warn);font-weight:600;font-size:13px}.toast{color:var(--ok);font-size:13px}
@media print{.bar{display:none}body{background:#fff}section,header{border-color:#bbb}ul.board{background:#fff;color:#000;border:1px solid #999}.cue{color:#555}.rbox textarea{min-height:70px}}
</style></head><body><div class="wrap">
<header><div class="crumb">${escH(M.exam)} › ${escH(M.subject)}${M.unit ? ' › ' + escH(M.unit) : ''} › ${escH(M.num)}강 · 강의 id <code>${escH(M.id)}</code></div>
<h1>검수용 대본 · ${escH(M.title)}</h1>
<div class="crumb">지금 상태: <b>${escH(status)}</b>${M.basis ? ' · ' + escH(M.basis) : ''}</div>
<p class="how">장면마다 대본, 칠판에 쓰는 글, 문제와 정답·해설, 암기카드를 한 번에 볼 수 있어요. 다 읽고 <b>확인했어요</b> 또는 <b>고칠 곳이 있어요</b>를 고르고, 고칠 곳은 메모에 적어 주세요. 표시와 메모는 이 브라우저에 저장되고, 위의 <b>메모 모두 복사</b>로 한 번에 보낼 수 있어요. 종이로 보실 때는 인쇄해서 펜으로 적으셔도 돼요.</p>
<p class="how"><a href="./${escH(M.id)}.html" target="_blank" rel="noopener">이 강의 재생해 보기</a></p></header>
<div class="bar"><span class="prog" id="prog"></span><span class="sp"></span><button id="copy" class="pri">메모 모두 복사</button><button id="print">인쇄</button><span class="toast" id="toast"></span></div>
${body}
</div><script>
(()=>{const KEY='kjg-script-review:${M.id}';let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};const boxes=[...document.querySelectorAll('.rbox')];
function prog(){const n=boxes.filter(b=>{const s=st[b.dataset.k];return s&&s.v==='ok'&&s.h===b.dataset.h}).length,f=boxes.filter(b=>{const s=st[b.dataset.k];return s&&s.v==='fix'}).length;
 document.getElementById('prog').textContent=boxes.length+'곳 중 '+n+'곳 확인'+(f?' · 고칠 곳 '+f+'곳':'')}
boxes.forEach(b=>{const k=b.dataset.k,s=st[k],ta=b.querySelector('textarea');
 if(s){ta.value=s.m||'';if(s.h===b.dataset.h){if(s.v){b.querySelector('input[value='+s.v+']').checked=true;b.classList.add(s.v)}}else if(s.v){b.querySelector('.chg').hidden=false}}
 b.querySelectorAll('input').forEach(r=>r.onchange=()=>{st[k]={...(st[k]||{}),v:r.value,h:b.dataset.h};b.classList.remove('ok','fix');b.classList.add(r.value);b.querySelector('.chg').hidden=true;save();prog()});
 ta.oninput=()=>{st[k]={...(st[k]||{}),m:ta.value};save()}});
prog();
document.getElementById('print').onclick=()=>print();
document.getElementById('copy').onclick=async()=>{const lines=[${JSON.stringify('[검수 메모] ' + M.num + '강 ' + M.title + ' (' + M.id + ')').replace(/</g, '\\u003c')},''];
 boxes.forEach(b=>{const s=st[b.dataset.k]||{},cur=s.h===b.dataset.h?s.v:'';lines.push('■ '+b.dataset.t+' — '+(cur==='ok'?'확인':cur==='fix'?'고칠 곳 있음':'아직 안 봄'));if((s.m||'').trim())lines.push(s.m.trim());lines.push('')});
 const t=lines.join('\\n');let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
 if(!ok){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{ok=document.execCommand('copy')}catch(e){}a.remove()}
 document.getElementById('toast').textContent=ok?'복사했어요. 메시지나 메일에 붙여 넣어 보내 주세요.':'복사가 안 됐어요. 메모를 직접 골라 복사해 주세요.';setTimeout(()=>document.getElementById('toast').textContent='',4000)};
})();
</script></body></html>
`;
}

/* ---------- 빌드 ---------- */
const files = fs.readdirSync(path.join(LEC, 'data')).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
const lectures = [];
for (const f of files) {
  const file = path.join(LEC, 'data', f);
  let L;
  try { L = load(file); } catch (err) { errors.push(f + ': 파일을 읽다가 멈췄어요 → ' + err.message); continue; }
  check(L, file);
  lectures.push(L);
}
if (errors.length) {
  console.error('고칠 것이 있어 만들지 않았어요:\n- ' + errors.join('\n- '));
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
const index = { v: 1, lectures: [] };
for (const L of lectures) {
  const M = L.META;
  const html = page(L);
  const js = html.slice(html.lastIndexOf('<script>{') + 8, html.lastIndexOf('</script>'));
  try { new vm.Script(js, { filename: M.id + '.html' }); } catch (err) { console.error(M.id + ': 문법 오류 → ' + err.message); process.exit(1); }
  fs.writeFileSync(path.join(OUT, M.id + '.html'), html);
  if (LEGACY[M.id]) fs.writeFileSync(LEGACY[M.id], html);
  fs.writeFileSync(path.join(OUT, M.id + '-script.html'), scriptPage(L));
  index.lectures.push({
    id: M.id, exam: M.exam, subject: M.subject, unit: M.unit || '', num: M.num, minutes: M.minutes, title: M.title,
    review: M.review, reviewLabel: REVIEW[M.review], basis: M.basis || '', url: '/lec/' + M.id + '.html', script: '/lec/' + M.id + '-script.html',
    scenes: L.SHORT,
    questions: [...L.CHK.map((q) => ({ ...q, fin: false })), ...L.FIN.filter((q) => !q.tier || q.tier <= (M.tier || 10)).map((q) => ({ ...q, fin: true }))].map((q) => ({ id: q.id, si: q.si, tag: q.tag || '', q: q.q, o: q.o, a: q.a, e: q.e || '', wq: q.wq || '', wa: q.wa || '', fin: q.fin })),
    cards: L.CARDS,
  });
  console.log('✓ ' + M.id + ' · ' + M.title + ' · 장면 ' + L.S.length + ' · 문제 ' + (L.CHK.length + L.FIN.length) + ' · 카드 ' + L.CARDS.length + ' · ' + REVIEW[M.review]);
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1) + '\n');
if (warns.length) console.log('\n확인해 보면 좋은 것:\n- ' + warns.join('\n- '));
console.log('\n완료: public/lec/ 에 ' + lectures.length + '개 강의');
