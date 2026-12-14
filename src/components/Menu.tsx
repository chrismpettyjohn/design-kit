import {Icon} from './icons';
import {cx, has, px} from '../utils/cx';
import {useDismiss} from '../utils/dismiss';
import {createContext, useContext, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode} from 'react';

const MenuContext = createContext<{close: () => void} | undefined>(undefined);

export function Menu(props: {
  trigger: (p: {open: boolean; toggle: () => void}) => ReactNode;
  align?: 'start' | 'end';
  minWidth?: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useDismiss(root, close, open);
  return (
    <MenuContext.Provider value={{close}}>
      <div className="dk-menu" ref={root}>
        {props.trigger({open, toggle: () => setOpen(o => !o)})}
        {open && (
          <div className={cx('dk-menu-pop', props.align ?? 'end')} role="menu" style={{minWidth: px(props.minWidth)}}>
            {props.children}
          </div>
        )}
      </div>
    </MenuContext.Provider>
  );
}

export function MenuTrigger(props: {open: boolean; toggle: () => void; avatar?: ReactNode; label?: ReactNode}) {
  return (
    <button type="button" className="dk-menu-trigger" aria-haspopup="menu" aria-expanded={props.open} onClick={() => props.toggle()}>
      {props.avatar}
      {has(props.label) && <span className="dk-menu-trigger-label">{props.label}</span>}
    </button>
  );
}

export function MenuItem({
  icon,
  checked,
  danger,
  active,
  href,
  keepOpen,
  disabled,
  onSelect,
  children,
  className,
  ...rest
}: {
  icon?: ReactNode;
  checked?: boolean;
  danger?: boolean;
  active?: boolean;
  href?: string;
  keepOpen?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'onSelect'>) {
  const ctx = useContext(MenuContext);
  const select = (e: MouseEvent) => {
    if (disabled) return e.preventDefault();
    onSelect?.();
    if (!keepOpen) ctx?.close();
  };
  const Tag = href ? 'a' : 'button';
  const tagProps = href ? {href, 'aria-disabled': disabled ? true : undefined} : {type: 'button' as const, disabled};
  return (
    <Tag
      role={checked === undefined ? 'menuitem' : 'menuitemradio'}
      aria-checked={checked}
      {...tagProps}
      {...rest}
      className={cx('dk-menu-item', danger && 'danger', active && 'active', className)}
      onClick={select}
    >
      {has(icon) && <span className="dk-menu-item-icon">{icon}</span>}
      <span className="dk-menu-item-text">{children}</span>
      {checked && Icon.check()}
    </Tag>
  );
}

export const MenuHeader = (props: {title: ReactNode; detail?: ReactNode}) => (
  <div className="dk-menu-head">
    <span>{props.title}</span>
    {has(props.detail) && <span>{props.detail}</span>}
  </div>
);

export const MenuLabel = (props: {children: ReactNode}) => <div className="dk-menu-label">{props.children}</div>;

export const MenuSeparator = () => <div className="dk-menu-sep" role="separator" />;
