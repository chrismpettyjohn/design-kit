import {Cell} from './List';
import {Icon} from './icons';
import {PillButton} from './Button';
import {cx, vars} from '../utils/cx';
import {useState, type KeyboardEvent} from 'react';
import {addDays, addMonths, daysInMonth, isFuture, midnight, monthOf, onDay, sameDay, toLocalInput, weekday, weekOf} from '../utils/date';

export type DateCellView = 'days' | 'months' | 'years';

const YEARS = 12;
const yearStart = (y: number) => new Date(y, 0, 1);
const firstYear = (d: Date) => Math.floor(d.getFullYear() / YEARS) * YEARS;
const format = (options: Intl.DateTimeFormatOptions) => (d: Date) => d.toLocaleDateString(undefined, options);
const fullDay = format({weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'});
const shortDay = format({month: 'short', day: 'numeric', year: 'numeric'});
const monthYear = format({month: 'long', year: 'numeric'});
const longMonth = format({month: 'long'});
const shortMonth = format({month: 'short'});
const parse = (v: string) => new Date(v.includes('T') ? v : `${v}T00:00`);
const latest = (d: Date) => (isFuture(d) ? midnight(new Date()) : d);

const VIEWS = {
  days: {
    unit: 'month',
    columns: 7,
    up: 'months',
    title: monthYear,
    step: addDays,
    page: addMonths,
    start: monthOf,
    items: (d: Date) => Array.from({length: daysInMonth(d)}, (_, i) => addDays(monthOf(d), i)),
    same: sameDay,
    text: (d: Date) => d.getDate(),
    label: fullDay,
  },
  months: {
    unit: 'year',
    columns: 3,
    up: 'years',
    title: (d: Date) => String(d.getFullYear()),
    step: addMonths,
    page: (d: Date, n: number) => addMonths(d, n * 12),
    start: (d: Date) => yearStart(d.getFullYear()),
    items: (d: Date) => Array.from({length: 12}, (_, i) => new Date(d.getFullYear(), i, 1)),
    same: (a: Date, b: Date) => sameDay(monthOf(a), monthOf(b)),
    text: shortMonth,
    label: longMonth,
  },
  years: {
    unit: '12 years',
    columns: 3,
    up: null,
    title: (d: Date) => `${firstYear(d)} – ${firstYear(d) + YEARS - 1}`,
    step: (d: Date, n: number) => addMonths(d, n * 12),
    page: (d: Date, n: number) => addMonths(d, n * 12 * YEARS),
    start: (d: Date) => yearStart(firstYear(d)),
    items: (d: Date) => Array.from({length: YEARS}, (_, i) => yearStart(firstYear(d) + i)),
    same: (a: Date, b: Date) => a.getFullYear() === b.getFullYear(),
    text: (d: Date) => d.getFullYear(),
    label: (d: Date) => String(d.getFullYear()),
  },
} as const;

const reveal = (el: HTMLElement | null) => el?.scrollIntoView({block: 'nearest'});

const focusCursor = (panel: Element | null) => setTimeout(() => panel?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus());

function Calendar(p: {selected: Date | null; startView?: DateCellView; onSelect: (d: Date) => void}) {
  const [cursor, setCursor] = useState(() => midnight(p.selected ?? new Date()));
  const [view, setView] = useState<DateCellView>(p.startView ?? 'days');
  const v = VIEWS[view];
  const {up} = v;
  const now = new Date();
  const nextPage = v.page(v.start(cursor), 1);
  const title = v.title(cursor);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const steps: Record<string, number> = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -v.columns, ArrowDown: v.columns};
    const n = steps[e.key];
    if (!n) return;
    e.preventDefault();
    const next = v.step(cursor, n);
    if (isFuture(next)) return;
    setCursor(next);
    focusCursor(e.currentTarget.closest('.dk-date-panel'));
  };

  return (
    <>
      <div className="dk-month-head">
        {up ? (
          <button type="button" className="dk-date-title" aria-label={`${title}, choose ${v.unit}`} onClick={() => setView(up)}>
            <span aria-live="polite">{title}</span>
            {Icon.chevron()}
          </button>
        ) : (
          <span className="dk-date-title" aria-live="polite">
            {title}
          </span>
        )}
        <PillButton
          hidden={view === 'days' && sameDay(monthOf(cursor), monthOf(now))}
          onClick={() => {
            setCursor(midnight(now));
            setView('days');
          }}
        >
          Today
        </PillButton>
        <button type="button" className="dk-cal-nav" aria-label={`Previous ${v.unit}`} onClick={() => setCursor(v.page(cursor, -1))}>
          {Icon.chevron()}
        </button>
        <button
          type="button"
          className="dk-cal-nav next"
          aria-label={`Next ${v.unit}`}
          disabled={isFuture(nextPage)}
          onClick={() => setCursor(latest(v.page(cursor, 1)))}
        >
          {Icon.chevron()}
        </button>
      </div>
      {view === 'days' && (
        <div className="dk-month-grid" aria-hidden="true">
          {Array.from({length: 7}, (_, i) => (
            <span key={i} className="dk-cal-dow">
              {weekday(addDays(weekOf(now), i))}
            </span>
          ))}
        </div>
      )}
      <div
        key={`${view}:${title}`}
        className={view === 'days' ? 'dk-month-grid dk-date-days' : 'dk-date-options'}
        role="radiogroup"
        aria-label={title}
        style={vars({'--dk-lead': monthOf(cursor).getDay()})}
        onKeyDown={onKeyDown}
      >
        {v.items(cursor).map(d => (
          <button
            key={d.getTime()}
            type="button"
            role="radio"
            className={cx(view === 'days' ? 'dk-cal-day' : 'dk-date-option', v.same(d, now) && 'today')}
            aria-label={v.label(d)}
            aria-checked={!!p.selected && v.same(d, p.selected)}
            tabIndex={v.same(d, cursor) ? 0 : -1}
            disabled={isFuture(d)}
            onClick={e => {
              if (view === 'days') {
                setCursor(d);
                return p.onSelect(d);
              }
              setCursor(latest(view === 'years' ? new Date(d.getFullYear(), cursor.getMonth(), 1) : d));
              setView(view === 'years' ? 'months' : 'days');
              focusCursor(e.currentTarget.closest('.dk-date-panel'));
            }}
          >
            <span className={view === 'days' ? 'dk-cal-num' : undefined}>{v.text(d)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function valueText(d: Date, time?: boolean) {
  const day = sameDay(d, new Date()) ? 'Today' : shortDay(d);
  return time ? `${day}, ${d.toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'})}` : day;
}

/**
 * A list row that opens a calendar for picking a past day (or day and time) by day, month or year.
 * Render it in a `Group` or `ListSection`; the parent holds `open`, so only one need be open at a time.
 */
export function DateCell(p: {
  title: string;
  /** `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `time`; empty when not set. */
  value: string;
  open: boolean;
  time?: boolean;
  clearable?: boolean;
  /** Where the calendar starts, e.g. `years` for a birthday. */
  startView?: DateCellView;
  onToggle: (open: boolean) => void;
  onChange: (v: string) => void;
}) {
  const {open} = p;
  const selected = p.value ? parse(p.value) : null;

  const close = (from: Element) => {
    from.closest('.dk-date-panel')?.parentElement?.querySelector<HTMLElement>('.dk-date-cell')?.focus();
    p.onToggle(false);
  };

  return (
    <div className="dk-date-field">
      <Cell
        className="dk-date-cell"
        aria-expanded={open}
        onClick={() => p.onToggle(!open)}
        title={p.title}
        trailing={<span className={selected ? 'dk-date-value' : 'dk-quiet'}>{selected ? valueText(selected, p.time) : 'Not set'}</span>}
      />
      {open && (
        <div
          ref={reveal}
          className="dk-date-panel"
          role="group"
          aria-label={p.title}
          onKeyDown={e => {
            if (e.key !== 'Escape') return;
            e.preventDefault();
            e.stopPropagation();
            close(e.currentTarget);
          }}
          onClick={e => {
            const day = (e.target as Element).closest('.dk-cal-day');
            if (day && !p.time) close(day);
          }}
        >
          <Calendar
            selected={selected}
            startView={p.startView}
            onSelect={d => {
              const next = toLocalInput(p.time ? onDay(d, selected ?? undefined) : d);
              p.onChange(p.time ? next : next.slice(0, 10));
            }}
          />
          {p.time && selected && (
            <label className="dk-date-foot">
              <span>Time</span>
              <input
                type="time"
                value={p.value.slice(11, 16)}
                onChange={e => e.currentTarget.value && p.onChange(`${p.value.slice(0, 10)}T${e.currentTarget.value}`)}
              />
            </label>
          )}
          {p.clearable && selected && (
            <div className="dk-date-foot">
              <button
                type="button"
                className="dk-date-clear"
                onClick={e => {
                  p.onChange('');
                  close(e.currentTarget);
                }}
              >
                Clear {p.title.toLowerCase()}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
