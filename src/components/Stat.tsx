import type {ReactNode} from 'react';
import {cx, has, vars} from '../utils/cx';

export function StatGrid(props: {columns?: number; className?: string; children: ReactNode}) {
  return (
    <div className={cx('dk-stats', props.className)} style={vars({'--dk-stats-cols': props.columns})}>
      {props.children}
    </div>
  );
}

export type StatState = 'alert' | 'stale' | 'empty';

export function Stat(props: {
  icon?: ReactNode;
  color?: string;
  value?: ReactNode;
  unit?: ReactNode;
  label: ReactNode;
  sub?: ReactNode;
  progress?: number;
  tone?: 'ok' | 'warn' | 'bad';
  state?: StatState;
  softIcon?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const Tag = props.onClick ? 'button' : 'div';
  return (
    <Tag
      {...(props.onClick ? {type: 'button' as const, onClick: () => props.onClick?.()} : {})}
      className={cx('dk-stat', props.tone, props.state, props.softIcon && 'soft', props.className)}
      style={vars({'--dk-stat-c': props.color})}
    >
      <div className="dk-stat-top">
        {has(props.icon) && <span className="dk-stat-icon">{props.icon}</span>}
        {props.value != null && (
          <span className="dk-stat-value">
            {props.value}
            {has(props.unit) && <small>{props.unit}</small>}
          </span>
        )}
      </div>
      {props.progress != null && <Meter value={props.progress} />}
      <div className="dk-stat-text">
        <span className="dk-stat-label">{props.label}</span>
        {has(props.sub) && <span className="dk-stat-sub">{props.sub}</span>}
      </div>
    </Tag>
  );
}

export function Meter(props: {value: number; color?: string; label?: string}) {
  const v = Math.max(0, Math.min(1, props.value));
  return (
    <div
      className="dk-meter"
      role="meter"
      aria-label={props.label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      style={vars({'--dk-meter-c': props.color})}
    >
      <span style={vars({'--dk-meter-v': v})} />
    </div>
  );
}
