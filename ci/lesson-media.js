// Only injected into Android lesson copies. No account data is cached.
function lessonMedia(files) {
  const origin = 'https://www.planned-happenstance.com';
  const ready = new Map(), loading = new Map();
  const cacheName = 'lesson-av-v1';
  // Eight clips occupy at most ~10 MB for the current catalog.
  async function store(cache, key, blob) {
    await cache.put(key, new Response(blob));
    const keys = await cache.keys();
    for (const old of keys.slice(0, -8)) await cache.delete(old);
  }
  async function valid(response, entry) {
    if (!response || response.status !== 200) return;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength !== entry.bytes) return;
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    if (Array.from(new Uint8Array(hash), n=>n.toString(16).padStart(2,'0')).join('') !== entry.sha) return;
    return new Blob([bytes], {type:entry.type});
  }
  async function load(path) {
    const entry = files[path];
    if (!entry) throw Error('Unlisted file');
    const key = location.origin + '/_lesson-cache/' + entry.sha;
    let cache;
    try {
      cache = await caches.open(cacheName);
      const blob = await valid(await cache.match(key), entry);
      if (blob) return URL.createObjectURL(blob);
    } catch { /* Storage may be disabled. Playback still works. */ }
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), 20000);
    try {
      const res = await fetch(origin+path, {signal:controller.signal, credentials:'omit',
        referrerPolicy:'no-referrer', redirect:'error', cache:'no-store'});
      const blob = await valid(res, entry);
      if (!blob) throw Error('Unexpected file');
      if (cache) store(cache, key, blob).catch(()=>{});
      return URL.createObjectURL(blob);
    } finally { clearTimeout(timer); }
  }
  function prepare(path) {
    if (ready.has(path)) return Promise.resolve();
    if (!loading.has(path)) {
      loading.set(path,load(path).then(url=>ready.set(path,url)).finally(()=>loading.delete(path)));
    }
    return loading.get(path);
  }
  // URLs are scoped to the lifetime of this lesson document.
  return {prepare, url:path=>ready.get(path), waiting:false};
}
