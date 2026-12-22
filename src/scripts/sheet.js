/* Drag a bottom sheet down by its grab bar or header to close it. */
export function dragDown(dlg, close, when = () => true) {
  let from = null;
  dlg.addEventListener('pointerdown', (e) => {
    if (!when() || !e.target.closest('.grab, header') || e.target.closest('button, a')) return;
    from = { y: e.clientY, t: e.timeStamp }; dlg.setPointerCapture(e.pointerId); dlg.style.transition = 'none';
  });
  dlg.addEventListener('pointermove', (e) => { if (from) dlg.style.translate = `0 ${Math.max(0, e.clientY - from.y)}px`; });
  const drop = (e) => {
    if (!from) return;
    const dy = e.clientY - from.y, fast = dy / (e.timeStamp - from.t) > .5;
    from = null; dlg.style.removeProperty('transition'); dlg.style.removeProperty('translate');
    if (e.type === 'pointerup' && (dy > 140 || (fast && dy > 30))) close();
  };
  dlg.addEventListener('pointerup', drop); dlg.addEventListener('pointercancel', drop);
}
