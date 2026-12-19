// 강의 데이터(lectures/data/*.js)가 Higgsfield 저장소(CloudFront)에서 바로 불러오던 음성·그림·영상을
// 이 저장소의 public/lec/media/ 로 내려받고, 데이터의 주소를 '/lec/media/'로 바꿔요.
// 외부 파일이 지워져도 강의가 계속 나오고, 앱 안에도 파일이 같이 들어가요.
// 실행: node ci/localize-media.mjs  (GitHub Actions 'localize-media'에서 손으로 실행)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';

const DATA = 'lectures/data';
const OUT = 'public/lec/media';
mkdirSync(OUT, { recursive: true });
const CF = /https:\/\/[a-z0-9]+\.cloudfront\.net\/[A-Za-z0-9_]+\//;
const report = [];
const rewrites = [];
let failed = 0;

for (const name of readdirSync(DATA).filter((f) => f.endsWith('.js'))) {
  const path = `${DATA}/${name}`;
  const src = readFileSync(path, 'utf8');
  const urls = new Set();
  // const IMGB='https://…/'; 처럼 묶어 둔 주소
  const consts = {};
  for (const m of src.matchAll(/const\s+([A-Z_]+)\s*=\s*'(https:\/\/[^']+)'/g)) if (CF.test(m[2])) consts[m[1]] = m[2];
  for (const [k, base] of Object.entries(consts)) {
    for (const m of src.matchAll(new RegExp(`\\b${k}\\s*\\+\\s*'([^']+)'`, 'g'))) urls.add(base + m[1]);
  }
  // 음성: audio:{ base:'https://…/', scenes:[{f:'…'}] }
  const am = src.match(/base\s*:\s*'(https:\/\/[^']+)'/);
  if (am && CF.test(am[1])) {
    const after = src.slice(src.indexOf(am[0]));
    for (const m of after.matchAll(/\bf\s*:\s*'([^']+)'/g)) urls.add(am[1] + m[1]);
  }
  // 그 밖에 통째로 적힌 주소
  for (const m of src.matchAll(/'(https:\/\/[a-z0-9]+\.cloudfront\.net\/[^']+\.[a-z0-9]+)'/g)) urls.add(m[1]);

  for (const u of urls) {
    const file = u.split('/').pop();
    const dest = `${OUT}/${file}`;
    if (existsSync(dest) && statSync(dest).size > 0) { report.push(`이미 있음 ${file}`); continue; }
    const r = await fetch(u);
    const type = r.headers.get('content-type') || '';
    if (!r.ok || type.includes('text/html')) { failed++; report.push(`실패 ${r.status} ${type} ${u}`); continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    writeFileSync(dest, buf);
    report.push(`받음 ${file} ${(buf.length / 1024).toFixed(0)}KB`);
  }
  const next = src.replace(/https:\/\/[a-z0-9]+\.cloudfront\.net\/[A-Za-z0-9_]+\//g, '/lec/media/');
  if (next !== src) rewrites.push([path, next]);
}
console.log(report.join('\n'));
if (failed) { console.error(`${failed}개를 받지 못했어요. 데이터는 바꾸지 않은 채로 끝내요.`); process.exit(1); }
for (const [path, next] of rewrites) { writeFileSync(path, next); console.log(`주소 바꿈 ${path}`); }
