import type {CSSProperties, ReactNode} from 'react';

export const cx = (...values: (string | false | null | undefined)[]) => values.filter(Boolean).join(' ');

export const px = (n: number | undefined) => (n == null ? undefined : `${n}px`);

/** Style object that may carry CSS custom properties (`--dk-*`). */
export const vars = (s: Record<string, string | number | undefined>) => s as CSSProperties;

/** True when a slot has something to render (not null, undefined, false or ''). */
export const has = (n: ReactNode): boolean => n != null && n !== false && n !== '';
