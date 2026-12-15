import {Icon} from './icons';
import {Cell, Group, ListSection} from './List';
import {cx, has, px, vars} from '../utils/cx';
import {useAction} from '../utils/action';
import {create} from 'zustand';
import {Fragment, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';

type StackEntry = {close: () => void};

type SheetStackState = {entries: StackEntry[]; push: (e: StackEntry) => void; remove: (e: StackEntry) => void};

/** Every open sheet, bottom to top. Nested sheets read their depth from here. */
export const useSheetStack = create<SheetStackState>(set => ({
  entries: [],
  push: e => set(s => (s.entries.includes(e) ? s : {entries: [...s.entries, e]})),
  remove: e => set(s => (s.entries.includes(e) ? {entries: s.entries.filter(x => x !== e)} : s)),
}));
const sheetStack = useSheetStack.getState();

export type SheetProps = {
  open: boolean;
  onClose: () => void;
  onCancel?: () => void;
  title?: ReactNode;
  done?: ReactNode;
  closeButton?: boolean;
  closeLabel?: string;
  cancelLabel?: string;
  backLabel?: string;
  width?: number;
  locked?: boolean;
  children: ReactNode;
};

export function Sheet(props: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(props.onClose);
  useLayoutEffect(() => {
    onCloseRef.current = props.onClose;
  });
  const [entry] = useState<StackEntry>(() => ({close: () => onCloseRef.current()}));
  const stack = useSheetStack(s => s.entries);
  const depth = props.open ? stack.indexOf(entry) : -1;
  const nested = depth > 0;
  const covered = depth >= 0 && depth < stack.length - 1;

  const [wasCovered, setWasCovered] = useState(covered);
  const [popped, setPopped] = useState(false);
  if (wasCovered !== covered) {
    setWasCovered(covered);
    if (wasCovered && !covered) setPopped(true);
  }

  useEffect(() => {
    const el = ref.current!;
    if (!props.open) {
      if (el.open) el.close();
      return;
    }
    let live = true;
    const show = () => {
      if (!live) return;
      sheetStack.push(entry);
      if (!el.open) el.showModal();
      [...el.querySelectorAll<HTMLElement>('[data-autofocus]')].find(f => f.closest('dialog') === el)?.focus();
    };
    const parent = el.parentElement?.closest('dialog');
    if (parent && !parent.open) queueMicrotask(show);
    else show();
    return () => {
      live = false;
      sheetStack.remove(entry);
    };
  }, [props.open, entry]);

  const dismissAll = () => [...useSheetStack.getState().entries].reverse().forEach(e => e.close());
  const cancel = () => (props.onCancel ?? props.onClose)();
  return (
    <dialog
      ref={ref}
      className={cx('dk-sheet', nested && 'nested', covered && 'covered', popped && 'popped')}
      style={vars({'--dk-sheet-width': px(props.width)})}
      onAnimationEnd={e => e.target === ref.current && setPopped(false)}
      onKeyDown={e => e.key === 'Escape' && props.locked && e.preventDefault()}
      onCancel={e => props.locked && e.preventDefault()}
      onClose={() => props.open && props.onClose()}
      onClick={e => e.target === ref.current && !props.locked && dismissAll()}
    >
      {props.open && (
        <>
          <header className="dk-sheet-bar">
            {nested ? (
              <button type="button" className="dk-sheet-back" onClick={cancel}>
                {Icon.chevron()}
                {props.backLabel ?? 'Back'}
              </button>
            ) : props.closeButton !== false ? (
              <button type="button" onClick={cancel}>
                {props.done ? (props.cancelLabel ?? 'Cancel') : (props.closeLabel ?? 'Close')}
              </button>
            ) : (
              <div />
            )}
            <h2>{props.title}</h2>
            <div>{props.done}</div>
          </header>
          <div className="dk-sheet-body">{props.children}</div>
        </>
      )}
    </dialog>
  );
}

export function SheetHero(props: {art?: ReactNode; title: ReactNode; sub?: ReactNode; children?: ReactNode}) {
  return (
    <div className="dk-sheet-hero">
      {props.art}
      <h1>{props.title}</h1>
      {has(props.sub) && <p>{props.sub}</p>}
      {props.children}
    </div>
  );
}

export type SheetAction = {label: string; danger?: boolean} & ({run: () => void; expand?: never} | {expand: () => ReactNode; run?: never});

export function ActionSheet(props: {open: boolean; onClose: () => void; title?: ReactNode; actions: SheetAction[]}) {
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  if (!props.open && openLabel !== null) setOpenLabel(null);
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.title} closeButton={false}>
      <Group>
        {props.actions.map(a => (
          <Fragment key={a.label}>
            <Cell
              action={!a.danger}
              danger={a.danger}
              aria-expanded={a.expand ? openLabel === a.label : undefined}
              onClick={() => {
                if (a.expand) setOpenLabel(openLabel === a.label ? null : a.label);
                else {
                  props.onClose();
                  a.run();
                }
              }}
            >
              {a.label}
            </Cell>
            {a.expand && openLabel === a.label && a.expand()}
          </Fragment>
        ))}
      </Group>
    </Sheet>
  );
}

/** Reads a trimmed form field from a submit event. Safe to call after an `await`. */
export const formValue = (e: {target: EventTarget | null}, name: string) => String(new FormData(e.target as HTMLFormElement).get(name) ?? '').trim();

export function FormSheet(props: {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => Promise<unknown>;
  doneLabel?: string;
  foot?: ReactNode;
  before?: ReactNode;
  after?: ReactNode;
  children: ReactNode;
}) {
  const {busy, error, setError, run} = useAction();
  const form = useRef<HTMLFormElement>(null);
  return (
    <Sheet
      open={props.open}
      title={props.title}
      onClose={() => {
        setError('');
        props.onClose();
      }}
      done={
        <button type="button" disabled={busy} onClick={() => form.current?.requestSubmit()}>
          {props.doneLabel ?? 'Done'}
        </button>
      }
    >
      <form
        ref={form}
        onSubmit={e => {
          e.preventDefault();
          void run(() => props.onSubmit(e));
        }}
      >
        {props.before}
        <ListSection foot={error ? <span className="dk-error">{error}</span> : props.foot}>{props.children}</ListSection>
        <button hidden />
      </form>
      {props.after}
    </Sheet>
  );
}
