/* Keeps the portrait calm: a soft blink now and then, and a slight turn toward the cursor. The smile is the photo's own. */
const between = (a, b) => a + Math.random() * (b - a);
const clamp = (n) => Math.max(-1, Math.min(1, n));

function live(face) {
  const lids = face.querySelector('.lids');
  let seen = false;
  const awake = () => seen && !document.hidden;
  // The closed-eye patch is uncovered from the top, so lids slide down over the eyes. The edge slopes because the head is tilted.
  // They fall fast, rest for a moment, and open slower.
  const edge = (y) => `polygon(0 0, 100% 0, 100% ${y - 24}%, 0 ${y}%)`, up = edge(46), down = edge(112);
  const blink = () => lids.animate({ opacity: [1, 1, 1, 1], clipPath: [up, down, down, up], offset: [0, .3, .45, 1], easing: ['ease-in', 'linear', 'ease-out'] }, 280);
  const next = () => setTimeout(() => { if (awake()) blink(); next(); }, between(3500, 7000));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .25 }).observe(face);
  next();

  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => {
    if (!awake()) return;
    const r = face.getBoundingClientRect(), x = clamp((e.clientX - r.left - r.width * .49) / innerWidth * 1.6), y = clamp((e.clientY - r.top - r.height * .41) / innerHeight * 1.4);
    face.style.transform = `perspective(1100px) rotateY(${(x * 2.4).toFixed(2)}deg) rotateX(${(-y * 1.2).toFixed(2)}deg)`;
  }, { passive: true });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.querySelectorAll('[data-face]').forEach(async (face) => {
    await face.querySelector('.lids').decode().catch(() => {}); // no flash on the first blink
    live(face);
  });
