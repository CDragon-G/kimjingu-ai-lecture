import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const pkg = 'com.plannedhappenstance.app';
const host = 'https://androidpublisher.googleapis.com';
const root = '/androidpublisher/v3/applications/' + pkg;
const files = JSON.parse(readFileSync(new URL('play.json',import.meta.url)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function ensure(ok) { if (!ok) throw Error('Check release state or inputs'); }

async function call(path,method='GET',body,upload=false) {
  const r = await fetch(host + (upload ? '/upload' : '') + root + path, {
    method, redirect:'error', signal:AbortSignal.timeout(90000),
    headers: { Authorization:'Bearer ' + process.env.PLAY_ACCESS,
      'Content-Type':upload ? 'application/octet-stream' : 'application/json' },
    body:upload ? body : JSON.stringify(body)
  });
  if (!r.ok) throw Error('Play HTTP ' + r.status);
  if (r.status !== 204 && method !== 'DELETE') return r.json();
}

function one(items,track) {
  if (!items?.length) return null;
  ensure(items.length === 1);
  const r = items[0];
  ensure(r.track === track && r.activeArtifacts?.length === 1);
  const code = Number(r.activeArtifacts[0].versionCode);
  ensure([8,9].includes(code));
  if (r.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_IN_REVIEW') return {code, pending:true};
  ensure(r.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_PUBLISHED');
  return {code, pending:false};
}

export function decide(alpha,prod,mode) {
  const a = one(alpha,'alpha');
  ensure(a?.code === 8 && !a.pending);
  if (prod.some(r=>r.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_IN_REVIEW')) {
    ensure(prod.length<=2 && prod.every(r=>one([r],'production')));
    return 'pending';
  }
  const p = one(prod,'production');
  if (p?.code === 9) return 'verify';
  if (mode !== 'release') return p ? 'observed' : 'access';
  return p ? 9 : 8;
}
async function snapshot(api,mode) {
  const alpha = await api('/tracks/alpha/releases');
  const prod = await api('/tracks/production/releases');
  ensure(alpha && prod && typeof alpha==='object' && typeof prod==='object' &&
    !Array.isArray(alpha) && !Array.isArray(prod) && !alpha.nextPageToken && !prod.nextPageToken);
  return decide(alpha.releases ?? [],prod.releases ?? [],mode);
}
function matches(b,n) {
  return Number(b.versionCode) === n && b.sha256 === files.bundles[n].sha256;
}
async function media() {
  ensure(Object.keys(files.media).length === 30);
  for (const [file,hash] of Object.entries(files.media)) {
    const r = await fetch('https://www.planned-happenstance.com/' + file, {
      redirect:'error', signal:AbortSignal.timeout(30000)
    });
    ensure(r.ok && sha(new Uint8Array(await r.arrayBuffer())) === hash);
  }
}
function artifact() {
  const zip = process.env.RUNNER_TEMP + '/reviewed.zip';
  const run = 'repos/CDragon-G/kimjingu-ai-lecture/actions/';
  const options = {stdio:['ignore','pipe','ignore'],maxBuffer:10000000};
  const meta = JSON.parse(execFileSync('gh',['api',run+'artifacts/18190547433'], options));
  ensure(meta.workflow_run.id===52629055891 && !meta.expired &&
    meta.workflow_run.head_sha==='d6219f6cd9169148bfc8c0005c43118e7ff85fa3' &&
    meta.digest === 'sha256:82f3d56f5c3cb128dec090e52e27cb131706488ec988658ae6805f951b3bd3c7');
  const archive = execFileSync('gh',['api',run+'artifacts/18190547433/zip'],options);
  ensure('sha256:'+sha(archive) === meta.digest);
  writeFileSync(zip, archive, {flag:'wx',mode:0o600});
  return execFileSync('unzip',['-p',zip,'bundle/release/app-release.aab'], options);
}

export async function run(api,mode,verifyMedia=media,readAab=artifact) {
  const next = await snapshot(api,mode);
  if (typeof next !== 'number' && next !== 'verify') return next;
  if (mode !== 'release') return 'observed';
  if (next === 9) await verifyMedia();
  const {id} = await api('/edits','POST',{});
  ensure(/^[a-zA-Z0-9_-]+$/.test(id));
  const prefix = '/edits/'+id;
  let committing=false;
  try {
    const versions = (await api(prefix+'/bundles')).bundles ?? [];
    ensure(!versions.some(b=>Number(b.versionCode)>9));
    ensure(versions.some(b=>matches(b,8)));
    const nine = versions.filter(b=>Number(b.versionCode)===9);
    ensure(!nine.length || (nine.length===1 && matches(nine[0],9)));
    const tracks = (await api(prefix+'/tracks')).tracks ?? [];
    const current = tracks.find(t=>t.track==='production')?.releases ?? [];
    const exact = (rs,n) => rs?.length===1 && rs[0].status==='completed' &&
      rs[0].versionCodes?.length===1 && Number(rs[0].versionCodes[0])===n;
    ensure(exact(tracks.find(t=>t.track==='alpha')?.releases,8));
    ensure(next===8 ? current.length===0 : exact(current,next==='verify'?9:8));
    if (next==='verify') { ensure(nine.length===1); return 'public'; }
    if (next===9 && !nine.length) {
      const bytes = readAab();
      ensure(sha(bytes)===files.bundles[9].sha256);
      ensure(matches(await api(prefix+'/bundles?uploadType=media','POST',bytes,true),9));
    }
    const target = {track:'production',releases:[{status:'completed',versionCodes:[String(next)],
      releaseNotes:[{language:'ko-KR',text:files.bundles[next].notes}]}]};
    const saved = await api(prefix+'/tracks/production','PUT',target);
    ensure(exact(saved.releases,next));
    await api(prefix+':validate','POST');
    ensure(await snapshot(api,mode)===next);
    committing=true;
    await api(prefix+':commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW','POST');
    return 'submitted';
  } finally {
    if (!committing) await api(prefix,'DELETE');
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv[2]==='--preflight') {
      ensure(!process.env.PLAY_ACCESS);
      const bytes=artifact();
      ensure(sha(bytes)===files.bundles[9].sha256);
      console.log('Verified signed release artifact.');
      await media();
      console.log('Verified 30 public media files.');
      process.exit(0);
    }
    ensure(process.env.PLAY_ACCESS);
    const result=await run(call,process.env.PLAY_MODE);
    appendFileSync(process.env.GITHUB_OUTPUT,'state='+result+'\n');
    console.log('Play · '+result);
  } catch(e) {
    console.error(/^Play HTTP \d+$/.test(e.message) ? e.message :
      'Check Google Play access, publishing overview, rollout, signed build or public media.');
    process.exitCode=1;
  }
}
