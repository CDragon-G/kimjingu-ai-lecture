// 안드로이드 에뮬레이터에서 앱을 띄운 뒤, 앱 안 웹 화면(WebView)을 원격 디버깅으로 움직이며 화면을 찍어요.
// 실행: node ci/app-screens.mjs <출력 폴더>   (adb forward tcp:9222 가 먼저 돼 있어야 해요)
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const out = process.argv[2] || 'app-screens';
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => {
  const png = execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(`${out}/${name}.png`, png);
};

const list = await (await fetch('http://127.0.0.1:9222/json')).json();
const page = list.find((t) => t.type === 'page') || list[0];
if (!page) throw new Error('WebView 화면을 찾지 못했어요');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0;
const pending = new Map();
const log = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') log.push('예외: ' + (m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text));
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) {
    log.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
  }
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') log.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Runtime.enable');
await send('Log.enable');

const report = {};
report.start = await evalJs(`({ href: location.href, isApp: document.documentElement.classList.contains('is-app'), ua: navigator.userAgent, w: innerWidth, h: innerHeight,
  safeTop: getComputedStyle(document.body).paddingTop })`);
shot('01-start');

const pages = [
  ['02-study', '/study/'],
  ['03-lectures', '/lectures/'],
  ['04-play-dev01', '/lectures/play/?id=dev01'],
  ['05-review', '/review/'],
  ['06-login', '/login/'],
  ['07-account', '/account/'],
];
for (const [name, path] of pages) {
  await evalJs(`location.href = ${JSON.stringify(path)}; true`);
  await sleep(6000);
  report[name] = await evalJs(`({ href: location.href, title: document.title, overflowX: document.documentElement.scrollWidth - innerWidth,
    text: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 160) })`);
  shot(name);
}
// 강의 재생: iframe 안 강의 파일이 열리는지
report.playIframe = await evalJs(`(async () => { location.href = '/lectures/play/?id=dev01'; return true })()`);
await sleep(7000);
report.iframe = await evalJs(`(() => { const f = document.querySelector('iframe'); if (!f) return 'iframe 없음';
  try { return { src: f.getAttribute('src'), h: f.clientHeight, inner: (f.contentDocument?.body?.innerText || '').replace(/\\s+/g,' ').slice(0, 120) } } catch (e) { return String(e) } })()`);
// 뒤로 가기 버튼(안드로이드 하드웨어 키)
execFileSync('adb', ['shell', 'input', 'keyevent', '4']);
await sleep(3000);
report.afterBack = await evalJs('location.href');
shot('08-after-back');

report.log = log.slice(0, 40);
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
ws.close();
process.exit(0);
