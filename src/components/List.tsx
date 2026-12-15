import {useEffect, useRef, useState, type HTMLAttributes, type MouseEvent, type PointerEvent, type ReactNode} from 'react';
import {Icon} from './icons';
import {cx, has} from '../utils/cx';
import {storage} from '../utils/storage';
import {copyText} from '../utils/clipboard';

export function ListSection(props: {title?: ReactNode; foot?: ReactNode; collapse?: string; className?: string; children: ReactNode}) {
  const key = props.collapse ? `dk-section:${props.collapse}` : '';
  const [initiallyOpen] = useState(() => !key || storage.get(key) !== 'closed');
  const foot = has(props.foot) && <p className="dk-list-foot">{props.foot}</p>;
  if (key) {
    const onToggle = (e: {currentTarget: HTMLDetailsElement}) => {
      const closed = !e.currentTarget.open;
      if (closed !== (storage.get(key) === 'closed')) storage.set(key, closed ? 'closed' : null);
    };
    return (
      <details className={cx('dk-list-section', props.className)} open={initiallyOpen} onToggle={onToggle}>
        <summary className="dk-list-title">
          <span className="dk-list-title-text">{props.title}</span>
          {Icon.chevron()}
        </summary>
        <div className="dk-group">{props.children}</div>
        {foot}
      </details>
    );
  }
  return (
    <section className={cx('dk-list-section', props.className)}>
      {has(props.title) && <div className="dk-list-title">{props.title}</div>}
      <div className="dk-group">{props.children}</div>
      {foot}
    </section>
  );
}

export const Group = (props: {className?: string; children: ReactNode}) => <div className={cx('dk-group', props.className)}>{props.children}</div>;

export type CellContentProps = {
  lead?: ReactNode;
  title?: ReactNode;
  detail?: ReactNode;
  label?: ReactNode;
  value?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  checked?: boolean;
  children?: ReactNode;
};

export function CellContent(props: CellContentProps) {
  return (
    <>
      {has(props.lead) && <span className="dk-cell-lead">{props.lead}</span>}
      {has(props.label) && <span className="dk-cell-label">{props.label}</span>}
      {(has(props.title) || has(props.detail)) && (
        <span className="dk-cell-body">
          <span className="dk-cell-title">{props.title}</span>
          {has(props.detail) && <span className="dk-cell-detail">{props.detail}</span>}
        </span>
      )}
      {props.children}
      {has(props.value) && <span className="dk-cell-value">{props.value}</span>}
      {props.trailing}
      {props.checked && Icon.check()}
      {props.chevron && Icon.chevron()}
    </>
  );
}

export type CellProps = CellContentProps & {
  indent?: boolean;
  action?: boolean;
  danger?: boolean;
  parent?: boolean;
  child?: boolean;
  stack?: boolean;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'title' | 'onClick' | 'children'>;

export function Cell({
  lead,
  title,
  detail,
  label,
  value,
  trailing,
  chevron,
  checked,
  children,
  indent,
  action,
  danger,
  parent,
  child,
  stack,
  href,
  onClick,
  disabled,
  className,
  ...rest
}: CellProps) {
  const Tag = href ? 'a' : onClick ? 'button' : 'div';
  const tagProps = Tag === 'a' ? {href} : Tag === 'button' ? {type: 'button' as const, disabled} : {};
  return (
    <Tag
      {...rest}
      {...tagProps}
      onClick={onClick}
      className={cx(
        'dk-cell',
        has(lead) && 'lead',
        indent && 'indent',
        action && 'action',
        danger && 'danger',
        parent && 'parent',
        child && 'child',
        stack && 'stack',
        className,
      )}
    >
      <CellContent lead={lead} title={title} detail={detail} label={label} value={value} trailing={trailing} chevron={chevron} checked={checked}>
        {children}
      </CellContent>
    </Tag>
  );
}

export function CopyCell(props: {label: ReactNode; value: string; copyLabel?: string; copiedLabel?: string; extra?: ReactNode}) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <div className="dk-cell dk-copy-cell">
      <button
        type="button"
        className="dk-copy-hit"
        onClick={async e => {
          if (await copyText(props.value, e.currentTarget)) setDone(true);
        }}
      >
        <CellContent
          title={props.label}
          detail={<span className="dk-mono">{props.value}</span>}
          value={<span aria-live="polite">{done ? (props.copiedLabel ?? 'Copied') : (props.copyLabel ?? 'Copy')}</span>}
        />
      </button>
      {props.extra}
    </div>
  );
}

const SWIPE_REVEAL = 80;
const SWIPE_SLOP = 8;

export function SwipeRow(props: {
  open: boolean;
  onOpen: (open: boolean) => void;
  onAction: () => void;
  actionLabel?: string;
  busy?: boolean;
  children: ReactNode;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  const g = useRef<{start: {x: number; y: number; base: number} | null; horizontal: boolean; drag: number | null}>({
    start: null,
    horizontal: false,
    drag: null,
  });

  const offset = drag ?? (props.open ? -SWIPE_REVEAL : 0);
  const update = (d: number | null) => {
    g.current.drag = d;
    setDrag(d);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    g.current.start = {x: e.clientX, y: e.clientY, base: props.open ? -SWIPE_REVEAL : 0};
    g.current.horizontal = false;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const start = g.current.start;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!g.current.horizontal) {
      if (Math.abs(dy) > SWIPE_SLOP && Math.abs(dy) > Math.abs(dx)) return void (g.current.start = null);
      if (Math.abs(dx) < SWIPE_SLOP) return;
      g.current.horizontal = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const x = start.base + dx;
    update(x < -SWIPE_REVEAL ? -SWIPE_REVEAL + (x + SWIPE_REVEAL) / 3 : Math.min(0, x));
  };
  const up = () => {
    const d = g.current.drag;
    if (g.current.start && !g.current.horizontal && props.open) props.onOpen(false);
    else if (d != null) props.onOpen(d < -SWIPE_REVEAL / 2);
    g.current.start = null;
    g.current.horizontal = false;
    update(null);
  };

  return (
    <div className="dk-cell dk-swipe">
      <button type="button" className="dk-swipe-action" tabIndex={props.open ? 0 : -1} disabled={props.busy} onClick={() => props.onAction()}>
        {props.actionLabel ?? 'Delete'}
      </button>
      <div
        className={cx('dk-swipe-content', drag != null && 'dragging')}
        style={{transform: `translateX(${offset}px)`}}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {props.children}
      </div>
    </div>
  );
}
