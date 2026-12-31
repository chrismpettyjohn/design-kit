import {Icon} from './icons';
import type {AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode} from 'react';
import {cx, px, vars} from '../utils/cx';

export type ButtonVariant = 'primary' | 'ink' | 'secondary' | 'gray' | 'tinted' | 'danger' | 'plain';
export type ButtonSize = 'sm' | 'md' | 'lg';

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  round?: boolean;
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export type ButtonProps = Common &
  (({href?: undefined} & ButtonHTMLAttributes<HTMLButtonElement>) | ({href: string} & AnchorHTMLAttributes<HTMLAnchorElement>));

export function Button({variant, size, block, round, icon, className, children, ...rest}: ButtonProps) {
  const cls = cx('dk-btn', variant !== 'primary' && variant, size !== 'md' && size, block && 'block', round && 'round', className);
  if (rest.href !== undefined)
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {icon}
        {children}
      </a>
    );
  return (
    <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>
      {icon}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  tinted,
  spinning,
  size,
  className,
  children,
  style,
  ...rest
}: {label: string; tinted?: boolean; spinning?: boolean; size?: number; children: ReactNode} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx('dk-icon-btn', tinted && 'tinted', spinning && 'spin', className)}
      style={{...style, ...vars({'--dk-icon-btn-size': px(size)})}}
    >
      {children}
    </button>
  );
}

/** A pill that opens a filter menu or sheet. `on` tints it; `clear` shows a cross, for a tap that removes the filter. */
export function FilterButton({
  on,
  clear,
  className,
  children,
  ...rest
}: {on?: boolean; clear?: boolean; children: ReactNode} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return (
    <button type="button" {...rest} className={cx('dk-filter-btn', on && 'on', className)}>
      {children}
      {clear ? Icon.close() : Icon.chevron()}
    </button>
  );
}

export function PillButton(props: {hidden?: boolean; onClick: () => void; children: ReactNode}) {
  return (
    <button type="button" className="dk-pill-btn" disabled={props.hidden} aria-hidden={props.hidden} onClick={() => props.onClick()}>
      {props.children}
    </button>
  );
}
