import {createClickSwallow, DRAG_PX} from './gesture';

/** Lets a mouse drag scroll `el` horizontally. Returns a cleanup function. */
export function dragScroll(el: HTMLElement): () => void {
  let start: {x: number; left: number} | null = null;
  const swallow = createClickSwallow();
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    start = {x: e.clientX, left: el.scrollLeft};
    swallow.reset();
  };
  const move = (e: PointerEvent) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (!el.classList.contains('dragging')) {
      if (Math.abs(dx) < DRAG_PX) return;
      swallow.arm();
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
    }
    el.scrollLeft = start.left - dx;
  };
  const end = () => {
    start = null;
    el.classList.remove('dragging');
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('click', swallow.listener, true);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
    el.removeEventListener('click', swallow.listener, true);
  };
}
