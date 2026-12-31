import type {HTMLAttributes, ReactNode} from 'react';
import {cx, has} from '../utils/cx';

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral';

export function Badge(props: {tone?: Tone; className?: string; children: ReactNode}) {
  return <span className={cx('dk-badge', props.tone !== 'neutral' && props.tone, props.className)}>{props.children}</span>;
}

export function Chip(props: {pressed?: boolean; onClick?: () => void; children: ReactNode}) {
  if (props.onClick)
    return (
      <button type="button" className="dk-chip" aria-pressed={props.pressed} onClick={() => props.onClick?.()}>
        {props.children}
      </button>
    );
  return <span className="dk-chip">{props.children}</span>;
}

export function Chips(props: {items: readonly string[]; className?: string}) {
  return (
    <ul className={cx('dk-chips', props.className)}>
      {props.items.map((item, i) => (
        <li key={i} className="dk-chip">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A small red count. With `on`, it sits on that element's corner, e.g. unread notifications on an avatar. */
export function CountBadge(props: {label: string; on?: ReactNode; children: ReactNode}) {
  const badge = (
    <span className={cx('dk-count-badge', has(props.on) && 'corner')} role="img" aria-label={props.label}>
      {props.children}
    </span>
  );
  if (!has(props.on)) return badge;
  return (
    <span className="dk-count-anchor">
      {props.on}
      {badge}
    </span>
  );
}

export function StatusDot(props: {tone?: 'ok' | 'warn' | 'bad' | 'idle'; size?: 'sm' | 'lg'; corner?: boolean; label?: string}) {
  return (
    <span
      className={cx('dk-status-dot', props.tone, props.size === 'lg' && 'lg', props.corner && 'corner')}
      role={props.label ? 'img' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : true}
    />
  );
}

export function Alert({
  tone,
  icon,
  children,
  className,
  ...rest
}: {tone?: 'bad' | 'warn' | 'ok' | 'info'; icon?: ReactNode; children: ReactNode} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div role="status" {...rest} className={cx('dk-alert', tone, className)}>
      {has(icon) && <span className="dk-alert-icon">{icon}</span>}
      <div className="dk-alert-body">{children}</div>
    </div>
  );
}

export function EmptyState(props: {art?: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode}) {
  return (
    <div className="dk-empty">
      {has(props.art) && <div className="dk-empty-art">{props.art}</div>}
      <h2>{props.title}</h2>
      {has(props.children) && <p>{props.children}</p>}
      {props.action}
    </div>
  );
}
