/* Brings the portrait to life: it blinks, watches the cursor, glances around when left alone, and smiles for a moment. */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const between = (a, b) => a + Math.random() * (b - a);
const clamp = (n) => Math.max(-1, Math.min(1, n));

export const gaze = (dx, dy, size) => { // where the eyes go for a cursor this far from them
  if (Math.hypot(dx, dy) < size * .3) return '';
  if (dy > 0 && dy > Math.abs(dx) * 1.1) return 'down';
  return Math.abs(dx) > size * .3 ? (dx < 0 ? 'left' : 'right') : '';
};

function live(face) {
  const layer = (kind) => Object.fromEntries([...face.querySelectorAll(`[data-${kind}]`)].map((n) => [n.dataset[kind], n]));
  const eyes = layer('eyes'), mouth = layer('mouth');
  const show = (set, name) => { for (const k in set) set[k].classList.toggle('on', k === name); };
  let look = '', seen = false, blinking = false, smiling = false, moved = 0, inside = false;
  const awake = () => seen && !document.hidden;

  const turn = (to) => { if (to === look) return; look = to; if (!blinking) show(eyes, look); };
  const blink = async () => {
    if (blinking) return; blinking = true;
    for (const [frame, ms] of [['down', 35], ['shut', between(70, 110)], ['down', 45]]) { show(eyes, frame); await wait(ms); }
    show(eyes, look); blinking = false;
  };
  const smile = async (hold = 1900) => {
    if (smiling) return; smiling = true;
    show(mouth, 'half'); await wait(110); mouth.smile.classList.add('on'); await wait(hold);
    while (inside) await wait(200);
    show(mouth, 'half'); await wait(130); show(mouth, ''); await wait(1200); smiling = false;
  };

  (async () => { for (;;) { await wait(between(2200, 5600)); if (awake()) { await blink(); if (Math.random() < .18) { await wait(110); await blink(); } } } })();
  (async () => { // nobody moving: look around, then back at you
    for (;;) {
      await wait(between(2600, 5200));
      if (!awake() || performance.now() - moved < 2400) continue;
      const to = look ? '' : ['left', 'right', 'down'][Math.floor(Math.random() * 3)];
      if (Math.random() < .4) blink();
      turn(to); if (to) { await wait(between(600, 1300)); if (performance.now() - moved > 1200) turn(''); }
      else if (Math.random() < .35) smile();
    }
  })();

  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      if (!awake()) return;
      const r = face.getBoundingClientRect(), dx = e.clientX - (r.left + r.width * .49), dy = e.clientY - (r.top + r.height * .41);
      moved = performance.now();
      const next = gaze(dx, dy, r.width * .5);
      if (next !== look && Math.random() < .2) blink();
      turn(next);
      inside = Math.abs(dx) < r.width * .2 && Math.abs(dy) < r.height * .32; if (inside) smile();
      face.style.transform = `perspective(1100px) rotateY(${(clamp(dx / innerWidth * 1.6) * 3.2).toFixed(2)}deg) rotateX(${(clamp(-dy / innerHeight * 1.4) * 1.6).toFixed(2)}deg)`;
    }, { passive: true });
  }
  const hero = face.closest('section, header');
  hero?.querySelectorAll('.btn').forEach((b) => ['pointerenter', 'focus'].forEach((t) => b.addEventListener(t, () => smile())));
  hero?.addEventListener('click', (e) => { const r = face.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { blink(); smile(); } });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .25 }).observe(face);
  setTimeout(() => { if (awake()) smile(2200); }, 1500);
}

if (typeof document !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.querySelectorAll('[data-face]').forEach(async (face) => {
    await Promise.all([...face.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); // no flash on the first blink
    face.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1)'; live(face);
  });
