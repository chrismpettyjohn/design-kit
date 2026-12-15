import {useEffect, useLayoutEffect, useRef, type RefObject} from 'react';

export function useDismiss(root: RefObject<HTMLElement | null>, close: () => void, active = true) {
  const closeRef = useRef(close);
  useLayoutEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    if (!active) return;
    const onPress = (e: Event) => {
      const el = root.current;
      if (el && !el.contains(e.target as Node)) closeRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [root, active]);
}
