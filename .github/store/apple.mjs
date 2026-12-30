import { sign } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const app = '6849808753', version = '1.3.0', build = '9';
const base = 'https://api.appstoreconnect.apple.com/v1';
const ready = ['READY_FOR_SALE', 'READY_FOR_DISTRIBUTION'];
const wait = ['WAITING_FOR_REVIEW', 'IN_REVIEW', 'PENDING_APPLE_RELEASE',
  'PROCESSING_FOR_APP_STORE', 'PROCESSING_FOR_DISTRIBUTION', 'PENDING_APPLE_RELEASE_FOR_REVIEW'];

function jwt() {
  const { ASC_KEY_ID: kid, ASC_ISSUER: iss, ASC_PRIVATE: key } = process.env;
  if (!kid || !iss || !key) throw Error('Apple authentication missing');
  const iat = Math.floor(Date.now()/1000) - 10;
  const part = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const message = part({alg:'ES256', kid, typ:'JWT'}) + '.' +
    part({iss, iat, exp:iat + 300, aud:'appstoreconnect-v1'});
  return message + '.' + sign('sha256', Buffer.from(message),
    {key, dsaEncoding:'ieee-p1363'}).toString('base64url');
}

async function request(path, body) {
  const response = await fetch(base + path, {
    method: body ? 'POST' : 'GET', redirect:'error', signal:AbortSignal.timeout(25000),
    headers: {Authorization:'Bearer ' + jwt(), 'Content-Type':'application/json'},
    body: body ? JSON.stringify(body) : undefined
  });
  if (!response.ok) throw Error('Apple HTTP ' + response.status);
  if (!body) return (await response.json()).data;
}

export async function inspect(api, release, lookup) {
  const list = await api('/apps/' + app + '/appStoreVersions?filter[platform]=IOS&limit=50');
  const exact = list.filter(v => v.attributes.versionString === version && v.attributes.platform === 'IOS');
  if (exact.length !== 1 || list.some(v => v.attributes.versionString.localeCompare(version,'en',{numeric:true})>0))
    throw Error('Check target version');
  const { id, attributes: a } = exact[0];
  if (!id || (await api('/appStoreVersions/' + id + '/build'))?.attributes?.version !== build)
    throw Error('Check target build');
  const state = a.appVersionState || a.appStoreState;
  if (ready.includes(state)) return await lookup() ? 'public' : 'propagating';
  if (wait.includes(state)) return 'pending';
  if (state !== 'PENDING_DEVELOPER_RELEASE') throw Error('Check App Store Connect');
  if (!release) return 'manual';
  await api('/appStoreVersionReleaseRequests', {data:{type:'appStoreVersionReleaseRequests',
    relationships:{appStoreVersion:{data:{type:'appStoreVersions',id}}}}});
  return 'requested';
}

async function visible() {
  const r = await fetch('https://itunes.apple.com/lookup?id=' + app + '&country=kr',
    {signal:AbortSignal.timeout(20000)});
  if (!r.ok) throw Error('Check public listing');
  return (await r.json()).results.some(x => String(x.trackId) === app &&
    x.bundleId === 'com.plannedhappenstance.app' && x.version === version);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await inspect(request, process.env.APPLE_MODE === 'release', visible);
    appendFileSync(process.env.GITHUB_OUTPUT, 'state=' + result + '\n');
    console.log('iOS · ' + result);
  } catch (e) {
    console.error(/^Apple HTTP \d+$/.test(e.message) ? e.message : 'Check iOS version, build, review or access in App Store Connect.');
    process.exitCode = 1;
  }
}
