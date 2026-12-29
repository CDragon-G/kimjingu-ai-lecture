// Standalone lessons run inside an iframe, without the app's React tree.
window.placeStudyFox = function (target, mood, summary) {
  if (!target) return;
  const wrap = document.createElement('span');
  wrap.className = 'ph-fox ' + (summary ? 'ph-fox-summary' : 'ph-fox-inline');
  wrap.setAttribute('aria-hidden','true');
  wrap.dataset.fox = mood;
  const art = new Image(1080,360);
  art.alt = '';
  art.draggable = false;
  art.onload = () => { art.dataset.ready = '1'; };
  art.onerror = () => wrap.remove();
  wrap.append(art);
  if (summary) target.replaceWith(wrap);
  else target.prepend(wrap);
  art.src = '/study-art/fox-' + mood + '.webp';
};

// In the phone layout the panel is below the board, inside a tall lesson iframe.
// Its own scrollIntoView cannot account for the app's two fixed navigation bars.
(() => {
  const frame = window.frameElement;
  const panel = document.getElementById('ov');
  const box = document.getElementById('box');
  const player = document.getElementById('player');
  if (!frame || !panel || !box || !player) return;
  const host = frame.ownerDocument;
  const viewport = host.defaultView;
  if (!viewport) return;
  let scheduled = 0;
  function reveal() {
    if (getComputedStyle(panel).position !== 'static' || !frame.isConnected) return;
    const returning = panel.hidden;
    if (returning && document.getElementById('play')?.getAttribute('aria-label') !== '일시정지') return;
    const target = returning ? player : (box.querySelector('#qr .conf, #qr .exp')?.parentElement || box);
    const topBar = host.querySelector('.s-topbar')?.getBoundingClientRect();
    const bottomBar = host.querySelector('.s-bottom')?.getBoundingClientRect();
    const top = Math.max(0,topBar?.bottom || 0) + 12;
    const bottom = (bottomBar?.height ? bottomBar.top : viewport.innerHeight) - 12;
    const area = target.getBoundingClientRect();
    const y = area.top + frame.getBoundingClientRect().top;
    if (bottom <= top || (y >= top && y + area.height <= bottom)) return;
    const offset = y - top - Math.max(0, (bottom - top - area.height) / 2);
    viewport.scrollBy({top: Math.round(offset),behavior:'instant'});
  }
  const observer = new MutationObserver(() => {
    cancelAnimationFrame(scheduled);
    scheduled = requestAnimationFrame(() => { scheduled = requestAnimationFrame(reveal); });
  });
  observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
  observer.observe(box,{childList:true,subtree:true});
})();
