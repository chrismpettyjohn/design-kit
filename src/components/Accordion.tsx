import {flushSync} from 'react-dom';
import {CellContent} from './List';
import {cx} from '../utils/cx';
import {createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';

type AccordionItem = {el: HTMLDetailsElement | null; body: () => HTMLElement | null; isOpen: () => boolean; close: (ms?: number) => void};
type AccordionLink = Set<AccordionItem>;
const AccordionLinkContext = createContext<AccordionLink | undefined>(undefined);

const ACC_MS = 380;
const ACC_MS_MAX = 700;
const ACC_GAP = 12;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined;
const duration = (px: number) => (reducedMotion?.matches ? 0 : Math.min(ACC_MS_MAX, ACC_MS + Math.sqrt(Math.max(0, px - 100)) * 10));

function tween(ms: number, frame: (k: number, t: number) => void, done?: () => void) {
  if (ms <= 0) {
    frame(1, 1);
    done?.();
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    frame(easeOut(t), t);
    if (t < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

const othersOpen = (link: AccordionLink | undefined, el: HTMLDetailsElement) =>
  link ? [...link].filter(o => o.el && o.el !== el && o.isOpen() && !o.el.contains(el)) : [];

function scroller(el: HTMLElement) {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const y = getComputedStyle(n).overflowY;
    if ((y === 'auto' || y === 'scroll') && n.scrollHeight > n.clientHeight) return n;
  }
  return document.scrollingElement as HTMLElement;
}

function scrollAlongside(el: HTMLElement, closed: {el: HTMLElement; height: number}[], ms: number) {
  const before = closed.filter(
    c => c.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && !closed.some(o => o !== c && o.el.contains(c.el)),
  );
  const shrink = before.reduce((sum, c) => sum + c.height, 0);
  const sc = scroller(el);
  const top = sc === document.scrollingElement ? 0 : sc.getBoundingClientRect().top;
  const from = sc.scrollTop;
  const to = Math.max(0, from + el.getBoundingClientRect().top - top - shrink - ACC_GAP);
  if (Math.abs(to - from) < 1) return;
  tween(ms, k => (sc.scrollTop = from + (to - from) * k));
}

export function Accordion(props: {label: ReactNode; value?: ReactNode; open?: boolean; onToggle?: (open: boolean) => void; children: ReactNode}) {
  const link = useContext(AccordionLinkContext);
  const elRef = useRef<HTMLDetailsElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const onToggleProp = useRef(props.onToggle);
  useLayoutEffect(() => {
    onToggleProp.current = props.onToggle;
  });
  const [shown, setShownState] = useState(!!props.open);
  const [target, setTargetState] = useState(!!props.open);
  const shownRef = useRef(shown);
  const targetRef = useRef(target);
  const setShown = (v: boolean, sync = false) => {
    shownRef.current = v;
    if (sync) flushSync(() => setShownState(v));
    else setShownState(v);
  };
  const setTarget = (v: boolean) => {
    targetRef.current = v;
    setTargetState(v);
  };

  const prepareOpen = () => {
    const el = elRef.current!;
    if (!shownRef.current) {
      el.open = true;
      setShown(true, true);
      const body = bodyRef.current;
      if (!body?.isConnected) return 0;
      body.style.height = '0px';
      body.style.overflow = 'hidden';
      body.style.opacity = '0';
    }
    const body = bodyRef.current;
    return body?.isConnected ? body.scrollHeight - body.offsetHeight : 0;
  };

  const animate = (open: boolean, ms?: number) => {
    if (open === targetRef.current) return;
    const token = ++run.current;
    setTarget(open);
    onToggleProp.current?.(open);
    if (open) prepareOpen();
    const b = bodyRef.current;
    if (!b?.isConnected) return;
    const from = b.offsetHeight;
    const to = open ? b.scrollHeight : 0;
    const fadeFrom = Number(b.style.opacity || (open ? 0 : 1));
    const fadeTo = open ? 1 : 0;
    b.style.height = `${from}px`;
    b.style.overflow = 'hidden';
    tween(
      ms ?? duration(Math.abs(to - from)),
      (k, t) => {
        if (token !== run.current) return;
        b.style.height = `${from + (to - from) * k}px`;
        b.style.opacity = String(fadeFrom + (fadeTo - fadeFrom) * (open ? t : k));
      },
      () => {
        if (token !== run.current) return;
        b.style.height = '';
        b.style.overflow = '';
        b.style.opacity = '';
        if (!open) {
          if (elRef.current) elRef.current.open = false;
          setShown(false);
        }
      },
    );
  };

  const item = useRef<AccordionItem>(null!);
  item.current ??= {el: null, body: () => bodyRef.current, isOpen: () => targetRef.current, close: () => {}};
  useLayoutEffect(() => {
    item.current.close = ms => animate(false, ms);
  });
  useEffect(() => {
    const it = item.current;
    it.el = elRef.current;
    link?.add(it);
    return () => void link?.delete(it);
  }, [link]);

  const onClick = (e: MouseEvent) => {
    e.preventDefault();
    const el = elRef.current!;
    if (targetRef.current) return animate(false);
    const others = othersOpen(link, el);
    const closed = others.map(o => ({el: o.el!, height: o.body()?.offsetHeight ?? 0}));
    const ms = duration(Math.max(prepareOpen(), ...closed.map(c => c.height)));
    others.forEach(o => o.close(ms));
    animate(true, ms);
    scrollAlongside(el, closed, ms);
  };
  const onToggle = () => {
    const el = elRef.current!;
    if (!el.open) return;
    othersOpen(link, el).forEach(o => o.close());
    if (!targetRef.current) {
      setTarget(true);
      setShown(true);
      onToggleProp.current?.(true);
    }
  };
  return (
    <details ref={elRef} className={cx('dk-acc', !target && 'closing')} open={props.open} onToggle={onToggle}>
      <summary className="dk-cell" onClick={onClick}>
        <CellContent title={props.label} value={props.value} chevron />
      </summary>
      {shown && (
        <div ref={bodyRef} className="dk-acc-body">
          {props.children}
        </div>
      )}
    </details>
  );
}

export function AccordionGroup(props: {children: ReactNode}) {
  const outer = useContext(AccordionLinkContext);
  const [own] = useState(() => new Set<AccordionItem>());
  return <AccordionLinkContext.Provider value={outer ?? own}>{props.children}</AccordionLinkContext.Provider>;
}
