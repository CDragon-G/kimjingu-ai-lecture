// 안드로이드 에뮬레이터에서 앱을 띄운 뒤, 앱 안 웹 화면(WebView)을 원격 디버깅으로 움직이며 화면을 찍어요.
// 실행: node ci/app-screens.mjs <출력 폴더>
// 한 단계가 막혀도 전체가 멈추지 않게, 모든 요청에 시간 제한을 두고 단계마다 결과를 파일에 바로 써요.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const out = process.argv[2] || 'app-screens';
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 64 * 1024 * 1024, timeout: 30000 });
const report = { steps: [], log: [] };
const save = () => writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
const note = (s) => { report.steps.push(`${new Date().toISOString().slice(11, 19)} ${s}`); save(); console.log(s); };
// 전체 시간 제한: 어디서 막혀도 9분 뒤에는 지금까지의 결과를 남기고 끝내요.
setTimeout(() => { note('전체 시간 제한으로 끝냄'); process.exit(0); }, 9 * 60 * 1000).unref();

// 기기 전체 화면(상태 표시줄 포함)
const deviceShot = (name) => {
  try { writeFileSync(`${out}/${name}-device.png`, adb('exec-out', 'screencap', '-p')); } catch (e) { note(`기기 화면 실패 ${name}: ${e.message}`); }
};
const appPid = () => { try { return adb('shell', 'pidof', 'com.plannedhappenstance.app').toString().trim(); } catch { return ''; } };

let ws = null;
let id = 0;
const pending = new Map();

function send(method, params = {}, timeout = 15000) {
  return new Promise((resolve) => {
    if (!ws) return resolve({ error: 'no-connection' });
    const i = ++id;
    const t = setTimeout(() => { pending.delete(i); resolve({ error: 'timeout' }); }, timeout);
    pending.set(i, (m) => { clearTimeout(t); resolve(m); });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
}

async function connect() {
  const pid = appPid();
  if (!pid) throw new Error('앱이 켜져 있지 않아요');
  try { adb('forward', '--remove', 'tcp:9222'); } catch {}
  adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
  let page = null;
  for (let i = 0; i < 20 && !page; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9222/json', { signal: AbortSignal.timeout(5000) })).json();
      page = list.find((t) => t.type === 'page' && t.url.startsWith('https://localhost')) || list.find((t) => t.type === 'page');
    } catch {}
    if (!page) await sleep(1500);
  }
  if (!page) throw new Error('WebView 화면을 찾지 못했어요');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('연결 오류')); setTimeout(() => j(new Error('연결 시간 초과')), 8000); }).catch((e) => { try { ws.close(); } catch {} ws = null; throw e; });
  ws.onclose = () => { note('원격 디버깅 연결 끊김'); for (const [, r] of pending) r({ error: 'closed' }); pending.clear(); ws = null; };
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') report.log.push('예외: ' + (m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) {
      report.log.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
    }
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') report.log.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Inspector.targetCrashed') report.log.push('웹 화면 프로세스가 죽음');
  };
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Inspector.enable');
  note(`연결됨 pid=${pid} url=${page.url}`);
}

const evalJs = async (expr) => {
  const m = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (m.error) return { error: m.error };
  return m.result?.result?.value ?? m.result?.exceptionDetails?.text;
};
async function webShot(name) {
  const m = await send('Page.captureScreenshot', { format: 'png' }, 20000);
  if (m.result?.data) writeFileSync(`${out}/${name}.png`, Buffer.from(m.result.data, 'base64'));
  else note(`웹 화면 찍기 실패 ${name}: ${m.error || JSON.stringify(m).slice(0, 120)}`);
}
async function ensure() {
  if (ws) return true;
  for (let i = 0; i < 3; i++) {
    if (!appPid()) {
      // 앱이 닫혔으면 기록을 남기고 다시 켜서 다음 화면을 계속 봐요.
      report.relaunched = (report.relaunched || 0) + 1;
      note('앱이 닫혀 있어 다시 켜요');
      try { adb('shell', 'am', 'start', '-n', 'com.plannedhappenstance.app/.MainActivity'); } catch {}
      await sleep(12000);
    }
    try { await sleep(3000); await connect(); return true; } catch (e) { note('다시 연결 실패: ' + e.message); }
  }
  return false;
}

try {
  await connect();
} catch (e) {
  note('처음 연결 실패: ' + e.message);
  deviceShot('00-fail');
  process.exit(1);
}

report.start = await evalJs(`({ bottomNav: [...document.querySelectorAll('.s-bottom a')].map(a => a.textContent.trim()).join(' | '), href: location.href, isApp: document.documentElement.classList.contains('is-app'), ua: navigator.userAgent, w: innerWidth, h: innerHeight,
  dpr: devicePixelRatio, safeTop: getComputedStyle(document.body).paddingTop, text: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 160) })`);
save();
await webShot('01-start');
deviceShot('01-start');

const pages = [
  ['02-study', '/study/'],
  ['03-lectures', '/lectures/'],
  ['04-play-dev01', '/lectures/play/?id=dev01'],
  ['05-review', '/review/'],
  ['06-login', '/login/'],
  ['07-account', '/account/'],
];
for (const [name, path] of pages) {
  if (!(await ensure())) break;
  // 앱 안에서 링크를 누른 것처럼 이동(Next.js 화면 전환)하고, 링크가 없으면 주소로 이동
  const nav = await evalJs(`(() => { const a = document.querySelector('a[href="${path}"]'); if (a) { a.click(); return 'link' } location.href = ${JSON.stringify(path)}; return 'href' })()`);
  await sleep(6000);
  if (!(await ensure())) { note(`${name}: 이동 뒤 연결 끊김`); deviceShot(`${name}-lost`); continue; }
  report[name] = { nav, ...(await evalJs(`({ href: location.href, overflowX: document.documentElement.scrollWidth - innerWidth,
    text: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 200) })`)) };
  save();
  await webShot(name);
  note(`${name} 완료 (${typeof nav === 'string' ? nav : JSON.stringify(nav)})`);
}

// 앱 안에서 주소를 새로 불러올 때(로그인 뒤 이동 등) 맞는 화면이 열리는지
if (await ensure()) {
  await evalJs(`location.href = '/lectures/'; true`);
  await sleep(12000);
  if (await ensure()) {
    report['09-reload-lectures'] = await evalJs(`({ href: location.href, text: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 160) })`);
    save();
    await webShot('09-reload-lectures');
    note('09-reload-lectures 완료');
  }
}

// 강의 재생 화면: iframe 안 강의 파일이 열리는지
if (await ensure()) {
  await evalJs(`location.href = '/lectures/play/?id=dev01'; true`);
  await sleep(8000);
  if (await ensure()) {
    report.iframe = await evalJs(`(() => { const f = document.querySelector('iframe'); if (!f) return 'iframe 없음';
      try { return { src: f.getAttribute('src'), h: f.clientHeight, inner: (f.contentDocument?.body?.innerText || '').replace(/\\s+/g,' ').slice(0, 160) } } catch (e) { return String(e) } })()`);
    save();
    await webShot('04b-play-loaded');
    // 크게 보기: 강의 안 '크게' 버튼을 누르면 화면 전체로 넓어지고, 뒤로 키를 누르면 원래대로 돌아와요.
    report.fsClick = await evalJs(`(() => { const d = document.querySelector('iframe')?.contentDocument; const b = d && d.getElementById('fsb'); if (!b) return 'fsb 없음'; b.click(); return 'clicked' })()`);
    await sleep(2500);
    report.fsOn = await evalJs(`(() => { const f = document.querySelector('iframe'); const d = f.contentDocument; const p = d.getElementById('player');
      return { pos: getComputedStyle(f).position, fw: f.clientWidth, fh: f.clientHeight, htmlFs: d.documentElement.classList.contains('fs'), pw: p.clientWidth, ph: p.clientHeight, bw: d.getElementById('bw').clientWidth, rot: getComputedStyle(p).transform } })()`);
    save();
    await webShot('04c-fullscreen');
    deviceShot('04c-fullscreen');
    try { adb('shell', 'input', 'keyevent', '4'); } catch (e) { note('뒤로 키 실패: ' + e.message); }
    await sleep(2500);
    if (await ensure()) {
      report.fsAfterBack = await evalJs(`(() => { const f = document.querySelector('iframe'); return { href: location.href, pos: f ? getComputedStyle(f).position : 'no iframe', htmlFs: f ? f.contentDocument.documentElement.classList.contains('fs') : null } })()`);
      save();
      await webShot('04d-fs-back');
    }
  }
}

// 뒤로 가기 버튼(안드로이드 하드웨어 키): 강의 재생에서 누르면 이전 화면으로, '오늘의 학습'에서 누르면 앱을 내려 둬요.
try { adb('shell', 'input', 'keyevent', '4'); } catch (e) { note('뒤로 키 실패: ' + e.message); }
await sleep(3000);
if (await ensure()) {
  report.afterBack = await evalJs('location.href');
  await webShot('08-after-back');
}
deviceShot('08-after-back');
if (await ensure()) {
  await evalJs(`(() => { const a = document.querySelector('a[href="/study/"]'); if (a) a.click(); return true })()`);
  await sleep(4000);
  report.beforeHomeBack = await evalJs('location.href');
  try { adb('shell', 'input', 'keyevent', '4'); } catch (e) { note('뒤로 키 실패: ' + e.message); }
  await sleep(3000);
  report.pidAfterHomeBack = appPid();
  try { report.focusAfterHomeBack = adb('shell', 'dumpsys', 'window').toString().split('\n').filter((l) => l.includes('mCurrentFocus')).join(' ').trim(); } catch {}
  deviceShot('10-after-home-back');
  note('홈에서 뒤로 키 점검 끝');
}
report.pidAtEnd = appPid();
note('끝');
save();
ws?.close();
process.exit(0);
