import {useRef, type MouseEvent, type PointerEvent} from 'react';

export const DRAG_PX = 5;
export const SWIPE_PX = 50;

export function createClickSwallow() {
  let armed = false;
  return {
    arm: () => (armed = true),
    reset: () => (armed = false),
    listener: {
      handleEvent(e: Event) {
        if (!armed) return;
        armed = false;
        e.stopPropagation();
        e.preventDefault();
      },
    },
  };
}

export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const state = useRef<{x: number | null; armed: boolean}>({x: null, armed: false});
  const s = state.current;
  return {
    onPointerDown: (e: PointerEvent) => {
      s.x = e.clientX;
      s.armed = false;
    },
    onPointerUp: (e: PointerEvent) => {
      if (s.x == null) return;
      const dx = e.clientX - s.x;
      s.x = null;
      if (Math.abs(dx) < SWIPE_PX) return;
      s.armed = true;
      onSwipe(dx > 0 ? -1 : 1);
    },
    onPointerCancel: () => {
      s.x = null;
    },
    onClickCapture: (e: MouseEvent) => {
      if (!s.armed) return;
      s.armed = false;
      e.stopPropagation();
      e.preventDefault();
    },
  };
}
