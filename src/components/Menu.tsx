import {Icon} from './icons';
import {cx, has, px} from '../utils/cx';
import {useDismiss} from '../utils/dismiss';
import {IconButton} from './Button';
import {createContext, useContext, useLayoutEffect, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode, type SyntheticEvent} from 'react';

const MenuContext = createContext<{close: () => void} | undefined>(undefined);

const EDGE_PX = 8;

/** The open menu. Opens upwards when there's no room below, and scrolls itself into view. */
function MenuPop(props: {align: 'start' | 'end'; minWidth?: number; children: ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  const [fitted, setFitted] = useState({up: false});
  useLayoutEffect(() => {
    const pop = ref.current!;
    const fit = () => {
      const {top, bottom} = pop.parentElement!.getBoundingClientRect();
      const need = pop.offsetHeight + EDGE_PX * 2;
      setFitted({up: window.innerHeight - bottom < need && top >= need});
    };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(pop);
    return () => seen.disconnect();
  }, []);
  useLayoutEffect(() => {
    ref.current!.scrollIntoView({block: 'nearest'});
  }, [fitted]);
  return (
    <div ref={ref} className={cx('dk-menu-pop', props.align, fitted.up && 'up')} role="menu" style={{minWidth: px(props.minWidth)}}>
      {props.children}
    </div>
  );
}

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
          <MenuPop align={props.align ?? 'end'} minWidth={props.minWidth}>
            {props.children}
          </MenuPop>
        )}
      </div>
    </MenuContext.Provider>
  );
}

const contain = (e: SyntheticEvent) => {
  e.preventDefault();
  e.stopPropagation();
};

/** A "…" button with a menu of actions. Safe inside a clickable row or `<summary>`: taps don't reach it. */
export function OptionsMenu(props: {label: string; minWidth?: number; children: ReactNode}) {
  return (
    <span className="dk-options-menu" role="presentation" onClick={contain} onKeyDown={e => e.stopPropagation()}>
      <Menu
        minWidth={props.minWidth}
        trigger={t => (
          <IconButton label={props.label} aria-haspopup="menu" aria-expanded={t.open} onClick={t.toggle}>
            {Icon.more()}
          </IconButton>
        )}
      >
        {props.children}
      </Menu>
    </span>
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
