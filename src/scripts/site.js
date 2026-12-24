import { dragDown } from './sheet.js';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const data = JSON.parse($('#data').textContent);
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Toast and copy */
let toastTimer;
function toast(text) {
  const el = $('.toast');
  el.textContent = text; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}
async function copy(text, done, btn) {
  try { await navigator.clipboard.writeText(text); } catch { return toast('Could not copy. Select the text instead.'); }
  toast(done); btn?.classList.add('ok'); setTimeout(() => btn?.classList.remove('ok'), 1800);
}
addEventListener('click', (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) copy(c.dataset.copy, c.dataset.done, c);
  const s = e.target.closest('[data-share]');
  if (s) {
    const url = $('link[rel=canonical]').href;
    if (navigator.share && !fine) navigator.share({ title: document.title, url }).catch(() => {});
    else copy(url, 'Link copied. Paste it anywhere.', s);
  }
});

/* Lahore clock */
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' });
const tick = () => $$('[data-clock]').forEach((t) => { t.textContent = clock.format(new Date()); });
tick(); setInterval(tick, 15000);

/* Built-in browser: side panel on desktop, bottom sheet on phones */
const dlg = $('#browser'), stage = $('.stage', dlg);
const sites = data.filter((p) => p.url);
const sheet = matchMedia('(max-width: 900px)');
let now, mode, loadTimer;
const btn = (n) => $(`[data-b=${n}]`, dlg);

function fit() {
  const f = $('iframe', stage);
  if (!f || sheet.matches || mode === 'phone') return f?.removeAttribute('style');
  const k = Math.min(1, stage.clientWidth / 1280);
  f.style.cssText = `width:${stage.clientWidth / k}px;height:${stage.clientHeight / k}px;transform:scale(${k});justify-self:start`;
}
function render() {
  const phone = mode === 'phone' && !sheet.matches;
  stage.replaceChildren(); stage.classList.toggle('as-phone', phone);
  dlg.classList.remove('loaded', 'loading'); void dlg.offsetWidth; dlg.classList.add('loading');
  clearTimeout(loadTimer);
  const loaded = () => { clearTimeout(loadTimer); dlg.classList.replace('loading', 'loaded'); };
  btn('desktop').setAttribute('aria-pressed', !phone); btn('phone').setAttribute('aria-pressed', phone);
  $('#b-host').textContent = new URL(now.url).host.replace(/^www\./, '');
  $('#b-out').href = now.url;
  $('#b-name').textContent = now.name;
  $('#b-note').textContent = now.embed ? now.kind : 'This site blocks live embedding, so this is a capture.';
  if (now.embed) {
    const f = Object.assign(document.createElement('iframe'), { src: now.url, title: `${now.name}, live site`, referrerPolicy: 'no-referrer' });
    // No top-navigation permission, so a framed site cannot take the visitor away.
    f.sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox';
    if (sheet.matches) { f.width = '100%'; f.height = '100%'; }
    f.addEventListener('load', loaded); loadTimer = setTimeout(loaded, 9000);
    stage.append(f); fit();
  } else {
    const box = Object.assign(document.createElement('div'), { className: 'capture', tabIndex: 0 });
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', `${now.name}, page capture`);
    const img = Object.assign(new Image(), { alt: `Capture of the ${now.name} home page`, onload: loaded, onerror: loaded });
    img.src = phone || sheet.matches ? now.m : now.full;
    box.append(img); stage.append(box);
  }
}
function openSite(slug) {
  now = sites.find((p) => p.slug === slug);
  if (!now) return false;
  mode = 'desktop'; dlg.style.removeProperty('translate');
  dlg.showModal(); render();
  // The phone's back gesture should close the sheet, not leave the page.
  history.pushState({ browser: true }, '');
  return true;
}
function closeSite() { if (history.state?.browser) history.back(); else dlg.close(); }
function step(d) { now = sites[(sites.indexOf(now) + d + sites.length) % sites.length]; render(); }

addEventListener('popstate', () => { if (dlg.open) dlg.close(); });
dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeSite(); });
dlg.addEventListener('close', () => setTimeout(() => { if (!dlg.open) stage.replaceChildren(); }, 320));
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) return closeSite();
  const b = e.target.closest('[data-b]')?.dataset.b;
  if (b === 'close') closeSite();
  if (b === 'reload') render();
  if (b === 'prev') step(-1);
  if (b === 'next') step(1);
  if (b === 'desktop' || b === 'phone') { mode = b; render(); }
});
addEventListener('resize', fit);
addEventListener('click', (e) => {
  const a = e.target.closest('a[data-browse]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  if (openSite(a.dataset.browse)) e.preventDefault();
});
dragDown(dlg, closeSite, () => sheet.matches);

/* Command palette */
const pal = $('#palette'), field = $('input', pal), opts = $$('[role=option]', pal);
let pick = 0;
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('kbd').forEach((k) => { k.textContent = 'Ctrl K'; });
const shown = () => opts.filter((o) => !o.hidden);
function mark(i) {
  const list = shown(); pick = list.length ? (i + list.length) % list.length : 0;
  opts.forEach((o) => o.setAttribute('aria-selected', o === list[pick]));
  field.setAttribute('aria-activedescendant', list[pick]?.id ?? ''); list[pick]?.scrollIntoView({ block: 'nearest' });
}
function filter() {
  const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
  opts.forEach((o) => { o.hidden = !words.every((w) => o.dataset.find.includes(w)); });
  $('.none', pal).hidden = shown().length > 0; mark(0);
}
function openPalette() { if (dlg.open || pal.open) return; field.value = ''; pal.showModal(); filter(); field.focus(); }
$$('[data-palette]').forEach((b) => b.addEventListener('click', openPalette));
addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPalette(); } });
field.addEventListener('input', filter);
field.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); mark(pick + 1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); mark(pick - 1); }
  if (e.key === 'Enter') { e.preventDefault(); $('a', shown()[pick])?.click(); }
});
pal.addEventListener('click', (e) => { if (e.target === pal || e.target.closest('a')) pal.close(); });
pal.addEventListener('pointermove', (e) => { const o = e.target.closest('[role=option]'); if (o && o.getAttribute('aria-selected') !== 'true') mark(shown().indexOf(o)); });

/* Carry the clicked screenshot into the next page */
addEventListener('click', (e) => {
  const a = e.target.closest('a[data-morph]');
  const img = a && $(`[data-shot="${a.dataset.morph}"]`, a.closest('.panel') ?? document);
  if (img) { $$('[data-shot]').forEach((n) => n.style.removeProperty('view-transition-name')); img.style.viewTransitionName = 'shot'; }
}, true);

/* Hero name: letters widen near the pointer */
const letters = $$('[data-stretch] i');
if (letters.length && fine && !calm) {
  let frame;
  $('.hero').addEventListener('pointermove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => letters.forEach((l) => {
      const r = l.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)) / innerWidth;
      l.style.setProperty('--near', Math.max(0, 1 - d * 5).toFixed(3));
    }));
  });
  $('.hero').addEventListener('pointerleave', () => letters.forEach((l) => l.style.setProperty('--near', 0)));
}

/* Project list: preview follows the pointer */
const peek = $('.peek');
if (peek && fine) {
  const imgs = $$('[data-peek]', peek);
  let x = 0, y = 0, tx = 0, ty = 0, raf;
  const move = () => { x += (tx - x) * (calm ? 1 : .16); y += (ty - y) * (calm ? 1 : .16); peek.style.transform = `translate3d(${x}px,${y}px,0)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(move) : 0; };
  $$('[data-row]').forEach((row) => {
    row.addEventListener('pointerenter', () => { imgs.forEach((i) => i.classList.toggle('on', i.dataset.peek === row.dataset.row)); peek.classList.add('on'); });
    row.addEventListener('pointermove', (e) => { tx = Math.min(e.clientX + 24, innerWidth - peek.offsetWidth - 16); ty = Math.min(Math.max(e.clientY - peek.offsetHeight / 2, 16), innerHeight - peek.offsetHeight - 16); raf ||= requestAnimationFrame(move); });
  });
  $('[data-rows]').addEventListener('pointerleave', () => peek.classList.remove('on'));
}

/* Work filter. State lives in the URL, so a filtered view can be shared. */
const chips = $$('[data-filter]');
if (chips.length) {
  const tiles = $$('[data-tags]');
  const apply = (f) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.filter === f));
    tiles.forEach((t) => { t.hidden = f !== 'All' && !t.dataset.tags.split('|').includes(f); });
    $('.tiles').classList.toggle('all', f === 'All');
    const n = tiles.filter((t) => !t.hidden).length; $('[data-count]').textContent = `${n} ${n === 1 ? 'project' : 'projects'}`;
  };
  const start = new URLSearchParams(location.search).get('show');
  apply(chips.some((c) => c.dataset.filter === start) ? start : 'All');
  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.dataset.filter, url = new URL(location); f === 'All' ? url.searchParams.delete('show') : url.searchParams.set('show', f);
    history.replaceState(history.state, '', url);
    document.startViewTransition && !calm ? document.startViewTransition(() => apply(f)) : apply(f);
  }));
}

/* Stacked cards: each needs its own height to know where to hold (pages/index.astro) */
const cards = new ResizeObserver((es) => es.forEach((e) => e.target.style.setProperty('--h', `${e.target.offsetHeight}px`)));
$$('.panel').forEach((p) => cards.observe(p));

/* Figures play once, when they are first seen. Without this script they simply show the result. */
if (!calm) $$('[data-wait]').forEach((el) => { el.classList.add('wait'); new IntersectionObserver(([e], io) => { if (e.isIntersecting) { el.classList.remove('wait'); io.disconnect(); } }, { threshold: .5 }).observe(el); });

/* Problems I have solved: tabs with arrow keys. Small screens show the same cards as a swipe row, without tabs. */
const tabs = $$('.names [role=tab]');
const deck = $('.deck');
// The scroll button (cue.js) asks a row to move on by one card.
deck?.addEventListener('glide', () => deck.scrollBy({ left: deck.children[1].offsetLeft - deck.children[0].offsetLeft, behavior: calm ? 'instant' : 'smooth' }));
const openLayer = (tab) => {
  tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on); });
  document.dispatchEvent(new Event('layer'));
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openLayer(t));
  t.addEventListener('keydown', (e) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); const next = tabs.at(to % tabs.length); next.focus(); openLayer(next);
  });
});

/* Product films: load near the screen, play on it, pause off it. Nothing autoplays with reduced motion or data saving. */
const films = $$('[data-film]');
if (films.length) {
  const seenBy = new Map(), toggle = $('[data-motion]');
  let off = calm || navigator.connection?.saveData;
  try { off = localStorage.films ? localStorage.films === 'off' : off; } catch {}
  const run = () => {
    let on = films.filter((v) => !off && !document.hidden && !dlg.open && (sheet.matches || !v.closest('.layer:not(.on)')) && seenBy.get(v) > .45);
    // Stacked panels cover each other, so only the top one counts.
    const top = on.map((v) => v.closest('.panel')).filter(Boolean).at(-1);
    on = on.filter((v) => !top || !v.closest('.panel') || v.closest('.panel') === top).slice(0, fine ? 4 : 1);
    films.forEach((v) => {
      if (!on.includes(v)) return v.pause();
      if (!v.src) { v.src = v.dataset.film; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
      v.play().catch(() => {});
    });
  };
  const io = new IntersectionObserver((es) => { es.forEach((e) => seenBy.set(e.target, e.intersectionRatio)); run(); }, { threshold: [0, .25, .5, .75, 1] });
  films.forEach((v) => io.observe(v));
  document.addEventListener('visibilitychange', run); document.addEventListener('layer', run); dlg.addEventListener('close', run);
  const label = () => { if (toggle) toggle.querySelector('span').textContent = off ? 'Play films' : 'Pause films'; };
  toggle?.addEventListener('click', () => { off = !off; try { localStorage.films = off ? 'off' : 'on'; } catch {} label(); run(); });
  label();
}

/* Run `fn` once, when `el` is well inside the viewport */
export function seen(el, fn) {
  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: .35 }).observe(el);
}
