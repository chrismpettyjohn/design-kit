import type {ReactNode} from 'react';
import {cx, px, vars} from '../utils/cx';

export const COLOR_NAMES = ['orange', 'cyan', 'green', 'indigo', 'graphite', 'red', 'blue', 'teal', 'yellow', 'pink', 'purple', 'gray'] as const;

export type GradientName = (typeof COLOR_NAMES)[number];

const isName = (c: string): c is GradientName => (COLOR_NAMES as readonly string[]).includes(c);

export const gradient = (c: GradientName | (string & {})) => (isName(c) ? `var(--dk-grad-${c})` : c);

export const solidColor = (c: GradientName | (string & {})) => (isName(c) ? `var(--dk-${c === 'graphite' ? 'gray' : c})` : c);

export function IconTile(props: {color?: GradientName | (string & {}); size?: number; round?: boolean; soft?: boolean; muted?: boolean; children: ReactNode}) {
  return (
    <span
      className={cx('dk-icon-tile', props.round && 'round', props.soft && 'soft', props.muted && 'muted')}
      style={vars({
        '--dk-tile-c': props.soft && props.color ? solidColor(props.color) : undefined,
        background: !props.soft && props.color ? gradient(props.color) : undefined,
        '--dk-tile-size': px(props.size),
      })}
    >
      {props.children}
    </span>
  );
}

const hue = (name: string) => [...name].reduce((h, ch) => h + ch.charCodeAt(0) * 37, 0) % 360;

export function Avatar(props: {name: string; src?: string | null; size?: number}) {
  return (
    <span
      className="dk-avatar"
      role="img"
      aria-label={props.name}
      style={vars({background: `hsl(${hue(props.name)} 70% 60%)`, '--dk-avatar-size': px(props.size)})}
    >
      {props.src ? <img src={props.src} alt="" /> : props.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Portrait(props: {src: string; alt?: string; size?: number; href?: string}) {
  const Tag = props.href ? 'a' : 'span';
  return (
    <Tag href={props.href} className="dk-portrait" style={vars({'--dk-portrait-size': px(props.size)})}>
      <img src={props.src} alt={props.alt ?? ''} width={props.size ?? 96} height={props.size ?? 96} />
    </Tag>
  );
}

export function LogoTile(props: {src?: string; initials?: string; background?: string; fit?: 'contain' | 'cover' | 'fill'}) {
  return (
    <div className={cx('dk-logo-tile', props.fit !== 'contain' && props.fit)} style={{backgroundColor: props.background}} aria-hidden="true">
      {props.src ? <img src={props.src} alt="" loading="lazy" /> : <span>{props.initials}</span>}
    </div>
  );
}
