import {useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type AriaRole, type TextareaHTMLAttributes} from 'react';
import {cx, has, vars} from '../utils/cx';
import {dragScroll} from '../utils/dragScroll';

export function Segmented<T extends string>(props: {
  value: T;
  options: readonly T[] | readonly {value: T; label: ReactNode}[];
  onChange: (v: T) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const opts = props.options.map(o => (typeof o === 'string' ? {value: o, label: o as ReactNode} : o));
  return (
    <div className={cx('dk-segmented', props.className)} role="radiogroup" aria-label={props.label} aria-disabled={props.disabled || undefined}>
      {opts.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          className="dk-segment"
          aria-checked={props.value === o.value}
          disabled={props.disabled}
          onClick={() => props.value !== o.value && props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle(props: {checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean}) {
  return (
    <button
      type="button"
      role="switch"
      className="dk-toggle"
      aria-checked={props.checked}
      aria-label={props.label}
      disabled={props.disabled}
      onClick={() => props.onChange(!props.checked)}
    />
  );
}

type FieldOwn = {label?: ReactNode; outline?: boolean};
export type FieldProps =
  | (FieldOwn & {multiline?: false} & InputHTMLAttributes<HTMLInputElement>)
  | (FieldOwn & {multiline: true} & TextareaHTMLAttributes<HTMLTextAreaElement>);

export function Field({label, outline, multiline, className, ...rest}: FieldProps) {
  const cls = cx('dk-field', outline && 'outline', className);
  const control = multiline ? (
    <textarea {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} className={cls} />
  ) : (
    <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} className={cls} />
  );
  if (!has(label)) return control;
  return (
    <label className="dk-field-label">
      {label}
      {control}
    </label>
  );
}

export function SearchField(props: {value: string; onInput: (v: string) => void; placeholder?: string; label?: string}) {
  return (
    <input
      className="dk-search"
      type="search"
      autoComplete="off"
      placeholder={props.placeholder ?? 'Search'}
      aria-label={props.label ?? props.placeholder ?? 'Search'}
      value={props.value}
      onChange={e => props.onInput(e.currentTarget.value)}
    />
  );
}

const EDGE_PX = 2;

export function Scroller(props: {className?: string; label?: string; role?: AriaRole; children: ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  const [prev, setPrev] = useState(false);
  const [next, setNext] = useState(false);
  const frame = useRef(0);
  const measure = () => {
    const track = ref.current;
    if (frame.current || !track) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      setPrev(track.scrollLeft > EDGE_PX);
      setNext(track.scrollLeft + track.clientWidth < track.scrollWidth - EDGE_PX);
    });
  };
  useEffect(() => {
    const track = ref.current!;
    const undrag = dragScroll(track);
    const picked = track.querySelector<HTMLElement>('[aria-checked="true"]');
    if (picked) {
      const t = track.getBoundingClientRect();
      const r = picked.getBoundingClientRect();
      track.scrollLeft += r.left - t.left - (t.width - r.width) / 2;
    }
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => {
      undrag();
      ro.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);
  return (
    <div
      ref={ref}
      className={cx('dk-scroller', props.className, prev && 'fade-l', next && 'fade-r')}
      role={props.role ?? 'radiogroup'}
      aria-label={props.label}
      onScroll={measure}
    >
      {props.children}
    </div>
  );
}

export function SwatchPicker<T extends string>(props: {value: T; options: readonly {value: T; color: string; label: string}[]; onChange: (v: T) => void; label?: string}) {
  return (
    <Scroller className="dk-swatches" label={props.label ?? 'Color'}>
      {props.options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          className="dk-swatch"
          aria-checked={props.value === o.value}
          aria-label={o.label}
          title={o.label}
          style={{background: o.color}}
          onClick={() => props.onChange(o.value)}
        />
      ))}
    </Scroller>
  );
}

export function GlyphPicker<T extends string>(props: {
  value: T;
  options: readonly {value: T; glyph: () => ReactNode; label: string}[];
  onChange: (v: T) => void;
  color?: string;
  label?: string;
}) {
  return (
    <Scroller className="dk-glyphs" label={props.label ?? 'Icon'}>
      {props.options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          className="dk-glyph"
          aria-checked={props.value === o.value}
          style={vars({'--dk-glyph-on': props.color})}
          onClick={() => props.onChange(o.value)}
        >
          <span className="dk-glyph-ic">{o.glyph()}</span>
          <span className="dk-glyph-label">{o.label}</span>
        </button>
      ))}
    </Scroller>
  );
}
