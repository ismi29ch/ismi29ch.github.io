/* Travelling scroll button, carried over from TITAN, Noor and Eventors.
   It starts beside the hero's buttons, waits in a clear spot while you read, slips into the bar on phones,
   and at the end points up and launches back to the top. The label names where a tap takes you. */
const main = document.getElementById('main'), foot = document.querySelector('.foot'), dock = document.querySelector('.dock');
const ICON = {
  spark: 'M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0', lost: 'M12 3l10 18H2zM12 10v4M12 17h.01',
  tag: 'M4 4h8l8 8-8 8-8-8zM8 8h.01', house: 'M4 11l8-7 8 7v9H4zM10 20v-5h4v5', screen: 'M3 5h18v11H3zM9 20h6M12 16v4', drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', till: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', wing: 'M4 18h16M6 14h12M8 10h9M10 6h5',
  ball: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l4 3-2 5h-4l-2-5z', people: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 6M18 15a6 6 0 0 1 3 5', vase: 'M8 3h8M9 3c0 4-3 5-3 10a6 6 0 0 0 3 8h6a6 6 0 0 0 3-8c0-5-3-6-3-10', cart: 'M3 4h3l3 11h9l3-8H7M10 20h.01M17 20h.01', car: 'M4 16v-4l3-5h10l3 5v4zM7 18v2M17 18v2M4 12h16', bulb: 'M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0z',
  cone: 'M7 10a5 5 0 1 1 10 0zM6 10h12l-6 11z', gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-5 0-5-4-2-4 2 0 2 4 2 4zM12 7c5 0 5-4 2-4-2 0-2 4-2 4z', bell: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', jar: 'M7 3h10v3H7zM6 9c0-2 1-3 2-3h8c1 0 2 1 2 3v10c0 1-1 2-2 2H8c-1 0-2-1-2-2z', lotus: 'M12 5c3 3 3 8 0 12-3-4-3-9 0-12zM3 11c4 0 7 2 9 6-5 1-8-1-9-6zM21 11c-4 0-7 2-9 6 5 1 8-1 9-6z', chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3', leaf: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8',
};
// path: [badge, motion, first label]
const PAGE = {
  '/': ['spark', 'bounce', 'Meet the work'], '/work/': ['grid', 'bounce', 'Walk the row'], '/about/': ['user', 'float', 'More about me'], 
  townpost: ['tag', 'bounce', 'See the ads'], greenhomes: ['house', 'float', 'Take a tour'], pixeledu: ['screen', 'beat', 'Switch it on'], albahr: ['drop', 'float', 'Taste the shop'], 'albahr-pos': ['till', 'slam', 'Open the till'], 'arch-te': ['wing', 'float', 'Look inside'],
  titan: ['ball', 'roll', 'Kick off'], talentinfusion: ['people', 'bounce', 'Meet the matches'], shapemorfi: ['vase', 'roll', 'Turn it around'], 'world-range': ['cart', 'bounce', 'Browse the shelves'], 'auto-city': ['car', 'roll', 'Take a drive'], choudhary: ['bulb', 'beat', 'Lights on'],
  creamncrumb: ['cone', 'bounce', 'Grab a cone'], eventors: ['gift', 'bounce', 'Open it up'], oxygen: ['bell', 'slam', 'Load the bar'], dairyland: ['jar', 'float', 'Lift the lid'], noor: ['lotus', 'float', 'See the looks'], 'finance-pro': ['chart', 'slam', 'Check the books'], rafhan: ['leaf', 'float', 'Into the field'],
};
const slug = location.pathname.match(/^\/work\/([^/]+)/)?.[1];
const [icon, motion, hello] = PAGE[slug] ?? PAGE[location.pathname] ?? ['lost', 'roll', 'Find your way'];
const SOLO = ['/resume/', '/contact/']; // one screen of purpose: nothing to travel between
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 720px)');
const C = 2 * Math.PI * 23, SIZE = 52;

const cue = document.createElement('button');
cue.type = 'button'; cue.className = `cue cue--${motion}`;
cue.innerHTML = `<span class="cue__body"><svg class="cue__ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><svg class="cue__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg><span class="cue__badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[icon]}"/></svg></span></span><span class="cue__tip" aria-hidden="true"></span>`;
document.body.append(cue);
const slot = document.createElement('span'); slot.className = 'cue-slot'; dock.append(slot);
const ring = cue.querySelector('circle'), tip = cue.querySelector('.cue__tip'), body = cue.firstChild;
const stops = [...main.querySelectorAll(':scope > section:not(.panels), :scope > header, :scope > ul, :scope > a, :scope > article > *, .panel')], hero = stops[0];
const rails = [...main.querySelectorAll('[data-rail]')]; rails.forEach((r) => r.addEventListener('scroll', () => ask(), { passive: true }));
const landing = (s) => s.getBoundingClientRect().top + (s.matches('.panel') ? 0 : Math.max(0, parseFloat(getComputedStyle(s).paddingTop) - (phone.matches ? 28 : 96)));
const nameOf = (s) => (s.dataset.name || s.querySelector('h2, b')?.innerText || 'Next').trim();
const cubic = (k) => (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);

let spot = '', px = 0, py = 0, end = false, next = null, said = '', tipT = 0, flying = false, row = null, hop = null, until = 0, loop = 0, corner = 0, lookT = 0;

/* What a resting place would hide: 2 = words or a control, 1 = a picture, 0 = nothing. */
const hides = (x, y) => {
  let worst = 0;
  for (const el of document.elementsFromPoint(x, y)) {
    if (cue.contains(el)) continue;
    if (el.matches('main, body, html')) break;
    if (el.closest('button, input, textarea, label, summary, .dock')) return 2;
    if (el.matches('img, video, canvas, .win, .phone, .paper, .sheet')) worst = 1;
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) {
      const r = document.createRange(); r.selectNode(n);
      if ([...r.getClientRects()].some((b) => x > b.left - 8 && x < b.right + 8 && y > b.top - 4 && y < b.bottom + 4)) return 2;
    }
    if (el.matches('.panel, section, li, footer, article')) break; // whatever lies behind this is covered anyway
  }
  return worst;
};
const cost = (x, y) => Math.max(...[[4, 4], [48, 4], [26, 26], [4, 48], [48, 48]].map(([dx, dy]) => hides(x + dx, y + dy)));
const corners = () => { const W = document.documentElement.clientWidth, H = innerHeight; return [[W - SIZE - 18, H - SIZE - 18], [18, H - SIZE - 18], [W - SIZE - 18, H * .62], [18, H * .62], [W - SIZE - 18, H * .36]]; };
/* Looked up once the page settles, so the button never flickers between corners mid-scroll. */
const look = () => {
  if (spot !== 'side' || flying) return;
  const all = corners().map((c) => cost(...c)), best = all.indexOf(Math.min(...all));
  if (all[best] < all[corner] || (corner && all[0] === all[best])) { corner = best; ask(); }
};

const flourish = () => {
  if (calm || body.getAnimations().some((a) => a.id === 'f')) return;
  body.animate({
    bounce: [{}, { transform: 'translateY(-16px)', offset: .4 }, { transform: 'none', offset: .7 }, { transform: 'translateY(-5px)', offset: .85 }, {}],
    slam: [{}, { transform: 'scale(.9,1.12)', offset: .5 }, { transform: 'scale(1.2,.8)', offset: .75 }, {}],
    roll: [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
    float: [{}, { transform: 'translateY(-8px) rotate(-9deg)', offset: .4 }, { transform: 'translateY(2px) rotate(5deg)', offset: .8 }, {}],
    beat: [{}, { transform: 'scale(1.22)', offset: .3 }, { transform: 'scale(.94)', offset: .5 }, { transform: 'scale(1.12)', offset: .7 }, {}],
  }[motion], { duration: 650, easing: 'ease-in-out', id: 'f' });
};
const say = (text) => {
  if (text === said) return;
  said = tip.textContent = text; cue.classList.remove('tipped');
  clearTimeout(tipT); tipT = setTimeout(() => { // once settled, and only where the label covers no words
    const b = tip.getBoundingClientRect(), y = b.top + b.height / 2;
    if ([0, .25, .5, .75, 1].some((k) => hides(b.left + b.width * k, y) === 2)) return;
    cue.classList.add('tipped'); tipT = setTimeout(() => cue.classList.remove('tipped'), 2200);
  }, 380);
};

function place() {
  if (flying || scrollY < 0) return; // rubber-band past the top would shake it
  const W = document.documentElement.clientWidth, H = innerHeight, max = document.documentElement.scrollHeight - H;
  const off = max < 160 || !stops[1] || SOLO.includes(location.pathname); cue.classList.toggle('off', off); if (off) return;
  end = max - scrollY < H * .3 || (foot && foot.getBoundingClientRect().top < H * .5);
  let now = 'side', [x, y] = corners()[corner], live = false;

  // First screen: in line with the hero's own buttons, when there is room beside them.
  const go = hero?.querySelector('.go'), g = go?.getBoundingClientRect(), tail = go?.lastElementChild.getBoundingClientRect();
  const limit = go ? Math.min(W - 8, go.parentElement.getBoundingClientRect().right + (phone.matches ? 12 : 90)) : 0;
  if (!end && g && g.top > 60 && g.bottom < H - (phone.matches ? 84 : 0) && tail.right + SIZE + 16 <= limit) {
    now = 'hero'; x = tail.right + 16; y = tail.top + (tail.height - SIZE) / 2; live = true;
  } else if (!end && !phone.matches && hero && scrollY < 40 && !go) {
    const mid = [(W - SIZE) / 2, H - SIZE - 18]; if (!cost(...mid)) { now = 'hero'; [x, y] = mid; }
  }
  // Beside a row that scrolls sideways: sit under it and point along it until its end.
  row = null;
  if (now === 'side') for (const r of rails) {
    const b = r.getBoundingClientRect();
    // On phones the button keeps its seat in the bar and only turns, while the row fills the middle of the screen.
    if (phone.matches) { if (b.top > -40 && b.top < H * .45 && b.bottom > H * .6 && r.scrollLeft + r.clientWidth < r.scrollWidth - 8) row = r; }
    else if (b.top > 40 && b.bottom < H - SIZE - 8 && r.scrollLeft + r.clientWidth < r.scrollWidth - 8) { row = r; now = 'row'; x = (W - SIZE) / 2; y = b.bottom + 22; live = true; }
  }
  // Phones: the bar tightens up and the button takes the seat it frees.
  const docked = phone.matches && now !== 'hero' && max >= 160;
  dock.classList.toggle('roomy', docked);
  if (docked) { const r = slot.getBoundingClientRect(); now = 'dock'; x = r.right - SIZE + 2; y = r.top + (r.height - SIZE) / 2; }
  cue.classList.toggle('docked', docked); cue.classList.toggle('tip-up', phone.matches);

  ring.style.strokeDashoffset = C * (1 - (max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0));
  const t = performance.now(), seat = now + (now === 'side' ? corner : '');
  if (spot && seat !== cue.dataset.at) { hop = calm ? null : { x: px, y: py, t }; until = Math.max(until, t + 700); flourish(); }
  spot = now; cue.dataset.at = seat;
  const k = hop ? Math.min((t - hop.t) / 550, 1) : 1;
  px = hop ? hop.x + (x - hop.x) * cubic(k) : x; py = hop ? hop.y + (y - hop.y) * cubic(k) : y;
  if (k === 1) hop = null;
  // Resting on page content: live in the page, so both scroll together without lag.
  const pinned = live && !hop;
  cue.style.position = pinned ? 'absolute' : '';
  cue.style.translate = `${px.toFixed(1)}px ${(pinned ? py + scrollY : py).toFixed(1)}px`;

  next = stops.find((s) => landing(s) > H * .3) ?? null;
  cue.classList.toggle('up', end); cue.classList.toggle('along', !!row); cue.classList.toggle('left-tip', px > W / 2);
  const text = row ? 'More this way' : end ? 'Back to top' : scrollY < 40 ? hello : next ? nameOf(next) : 'Keep going';
  cue.ariaLabel = row ? 'Show more in this row' : end ? 'Back to top' : `Scroll to ${next ? nameOf(next) : 'the end'}`;
  say(text); cue.classList.add('placed');
}
const tick = () => { place(); loop = performance.now() < until || hop ? requestAnimationFrame(tick) : 0; };
const ask = () => { until = performance.now() + 700; loop ||= requestAnimationFrame(tick); clearTimeout(lookT); lookT = setTimeout(look, 220); };

/* Launch: crouch, shoot off the top while the page rushes back up, then drop in again. */
function launch() {
  if (calm) return scrollTo({ top: 0, behavior: 'instant' });
  flying = true; cue.style.position = ''; cue.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
  const from = scrollY, dur = Math.min(1400, Math.max(650, from / 4)), t0 = performance.now();
  body.animate([{ transform: 'none' }, { transform: 'scale(1.2,.75)', offset: .1 }, { transform: `translateY(${-innerHeight - 90}px) scale(.85,1.25)` }], { duration: dur + 130, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' });
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i'), dx = (Math.random() - .5) * 130; s.className = 'cue__spark'; s.style.cssText = `left:${px + 24}px;top:${py + 40}px`; document.body.append(s);
    s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .6}px,${20 + Math.random() * 50}px)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${150 + Math.random() * 150}px) scale(.2)`, opacity: 0 }], { duration: 650 + Math.random() * 450, delay: Math.random() * 150 }).onfinish = () => s.remove();
  }
  let stop = false; const quit = () => { stop = true; };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, quit, { once: true, passive: true }));
  const step = (t) => {
    const k = Math.min(Math.max(t - t0 - 130, 0) / dur, 1);
    if (!stop) scrollTo({ top: from * (1 - cubic(k)), behavior: 'instant' });
    if (k < 1 && !stop) return requestAnimationFrame(step);
    flying = false; corner = 0; cue.dataset.at = 'away'; py = -90; body.getAnimations().forEach((a) => a.cancel()); ask();
  };
  requestAnimationFrame(step);
}
cue.addEventListener('click', () => {
  if (end) return launch();
  if (row) return row.dispatchEvent(new Event('glide'));
  const H = innerHeight, max = document.documentElement.scrollHeight - H;
  let to = max;
  if (next) {
    // A section taller than the screen is read to its end first. Every tap moves at least a third of a screen.
    const tail = next.getBoundingClientRect().top - H;
    to = scrollY + (tail > H * .3 + 64 ? Math.min(H * .8, tail) : landing(next));
  } else if (foot) to = Math.min(max, scrollY + Math.max(foot.getBoundingClientRect().top - H * .2, H * .8));
  if (max - to < H * .3) to = max;
  scrollTo({ top: to, behavior: calm ? 'instant' : 'smooth' });
});
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
new ResizeObserver(ask).observe(document.body);
document.fonts?.ready.then(ask); place(); ask();
