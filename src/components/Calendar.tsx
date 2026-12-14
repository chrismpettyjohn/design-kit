import {Icon} from './icons';
import {PillButton} from './Button';
import {cx, vars} from '../utils/cx';
import {useSwipe} from '../utils/gesture';
import {useMemo, useState, type KeyboardEvent} from 'react';
import {addDays, addMonths, daysInMonth, dayKey, isFuture, longDay, midnight, monthOf, weekday, weekOf} from '../utils/date';

const MAX_DOTS = 3;
const STEP: Record<string, number> = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7};
const MONTH = new Intl.DateTimeFormat(undefined, {month: 'long'});
const MONTH_YEAR = new Intl.DateTimeFormat(undefined, {month: 'long', year: 'numeric'});

export type DayPickerProps = {
  selected: Date;
  onSelect: (d: Date) => void;
  dots?: (d: Date) => string[];
  describe?: (d: Date) => string;
  allowFuture?: boolean;
};

const blocked = (p: DayPickerProps, d: Date) => !p.allowFuture && isFuture(d);

/** Direction the visible page last moved in: -1, 0 or 1. */
function useSlide(page: number) {
  const [prev, setPrev] = useState(page);
  const [dir, setDir] = useState(0);
  if (page !== prev) {
    setPrev(page);
    setDir(Math.sign(page - prev));
  }
  return dir;
}

const arrowKeys = (p: DayPickerProps) => (e: KeyboardEvent<HTMLElement>) => {
  const n = STEP[e.key];
  if (!n) return;
  e.preventDefault();
  const next = addDays(p.selected, n);
  if (blocked(p, next)) return;
  const group = e.currentTarget;
  p.onSelect(next);
  setTimeout(() => group.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
};

function DayCell(p: {picker: DayPickerProps; day: Date; picked: boolean; dow?: boolean}) {
  const extra = p.picker.describe?.(p.day);
  const label = longDay(p.day);
  return (
    <button
      type="button"
      role="radio"
      className={cx('dk-cal-day', dayKey(p.day) === dayKey(new Date()) && 'today')}
      aria-checked={p.picked}
      aria-label={extra ? `${label}, ${extra}` : label}
      tabIndex={p.picked ? 0 : -1}
      disabled={blocked(p.picker, p.day)}
      onClick={() => p.picker.onSelect(p.day)}
    >
      {p.dow && <span className="dk-cal-dow">{weekday(p.day)}</span>}
      <span className="dk-cal-num">{p.day.getDate()}</span>
      <span className="dk-cal-dots">
        {p.picker.dots?.(p.day).slice(0, MAX_DOTS).map((c, i) => <i key={i} style={{background: c}} />)}
      </span>
    </button>
  );
}

function Days(p: {picker: DayPickerProps; days: Date[]; dow?: boolean}) {
  const picked = dayKey(p.picker.selected);
  return (
    <>
      {p.days.map(d => (
        <DayCell key={d.getTime()} picker={p.picker} day={d} picked={dayKey(d) === picked} dow={p.dow} />
      ))}
    </>
  );
}

function NavButton(p: {unit: string; next?: boolean; disabled?: boolean; onClick: () => void}) {
  return (
    <button
      type="button"
      className={cx('dk-cal-nav', p.next && 'next')}
      aria-label={`${p.next ? 'Next' : 'Previous'} ${p.unit}`}
      disabled={p.disabled}
      onClick={() => p.onClick()}
    >
      {Icon.chevron()}
    </button>
  );
}

export function WeekStrip(p: DayPickerProps) {
  const weekTime = weekOf(p.selected).getTime();
  const days = useMemo(() => Array.from({length: 7}, (_, i) => addDays(new Date(weekTime), i)), [weekTime]);
  const week = days[0];
  const dir = useSlide(weekTime);
  const atLatest = blocked(p, addDays(week, 7));
  const shift = (n: number) => {
    if (n > 0 && atLatest) return;
    const next = addDays(p.selected, 7 * n);
    p.onSelect(blocked(p, next) ? midnight(new Date()) : next);
  };
  const swipe = useSwipe(shift);
  return (
    <div className="dk-week" {...swipe}>
      <NavButton unit="week" onClick={() => shift(-1)} />
      <div className="dk-week-days" role="radiogroup" aria-label="Day" style={vars({'--dk-dir': dir})} onKeyDown={arrowKeys(p)}>
        <Days picker={p} days={days} dow />
      </div>
      <NavButton unit="week" next disabled={atLatest} onClick={() => shift(1)} />
    </div>
  );
}

const HEADER = () => Array.from({length: 7}, (_, i) => weekday(addDays(weekOf(new Date()), i)));

export function MonthCalendar(p: DayPickerProps & {todayLabel?: string}) {
  const monthTime = monthOf(p.selected).getTime();
  const month = useMemo(() => new Date(monthTime), [monthTime]);
  const days = useMemo(() => Array.from({length: daysInMonth(month)}, (_, i) => addDays(month, i)), [month]);
  const [header] = useState(HEADER);
  const dir = useSlide(monthTime);
  const thisMonth = monthTime === monthOf(new Date()).getTime();
  const title = (month.getFullYear() === new Date().getFullYear() ? MONTH : MONTH_YEAR).format(month);
  const today = () => p.onSelect(midnight(new Date()));
  const shift = (n: number) => {
    if (n > 0 && !p.allowFuture && thisMonth) return;
    const next = addMonths(month, n);
    if (next.getTime() === monthOf(new Date()).getTime()) today();
    else p.onSelect(next);
  };
  const swipe = useSwipe(shift);
  return (
    <div className="dk-month" {...swipe}>
      <div className="dk-month-head">
        <span className="dk-month-title" aria-live="polite">
          {title}
        </span>
        <PillButton hidden={thisMonth} onClick={today}>
          {p.todayLabel ?? 'Today'}
        </PillButton>
        <NavButton unit="month" onClick={() => shift(-1)} />
        <NavButton unit="month" next disabled={!p.allowFuture && thisMonth} onClick={() => shift(1)} />
      </div>
      <div className="dk-month-grid" aria-hidden="true">
        {header.map((d, i) => (
          <span key={i} className="dk-cal-dow">
            {d}
          </span>
        ))}
      </div>
      <div
        className="dk-month-grid"
        role="radiogroup"
        aria-label="Day"
        style={vars({'--dk-dir': dir, '--dk-lead': month.getDay()})}
        onKeyDown={arrowKeys(p)}
      >
        <Days picker={p} days={days} />
      </div>
    </div>
  );
}
