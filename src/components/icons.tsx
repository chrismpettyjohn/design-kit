import type {ReactNode} from 'react';

export function svgIcon(paths: ReactNode, opts: {width?: number; className?: string} = {}) {
  return (
    <svg
      className={opts.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={opts.width ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}

const ui = (d: ReactNode) => svgIcon(d, {width: 1.9});

export const Icon = {
  chevron: () => svgIcon(<path d="m9 6 6 6-6 6" />, {width: 2.5, className: 'dk-chev'}),
  check: () => svgIcon(<path d="m5 12 5 5 9-10" />, {width: 2.5, className: 'dk-check'}),
  plus: () => ui(<path d="M12 5v14M5 12h14" />),
  close: () => ui(<path d="M6 6l12 12M18 6 6 18" />),
  more: () =>
    ui(
      <>
        <circle cx="5" cy="12" r="1" fill="currentColor" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
        <circle cx="19" cy="12" r="1" fill="currentColor" />
      </>,
    ),
  grid: () =>
    ui(
      <>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </>,
    ),
  rows: () =>
    ui(
      <>
        <rect x="4" y="4" width="16" height="7" rx="1.5" />
        <rect x="4" y="13" width="16" height="7" rx="1.5" />
      </>,
    ),
  clock: () =>
    ui(
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l2.5 2.5" />
      </>,
    ),
  rotate: () =>
    ui(
      <>
        <path d="M20 11a8 8 0 1 0-2.3 5.7" />
        <path d="M20 4v7h-7" />
      </>,
    ),
  search: () =>
    ui(
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.4-4.4" />
      </>,
    ),
  download: () =>
    svgIcon(
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M12 11v6" />
        <path d="m9 14 3 3 3-3" />
      </>,
    ),
  external: () =>
    ui(
      <>
        <path d="M14 4h6v6M20 4l-9 9" />
        <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </>,
    ),
  alert: () =>
    ui(
      <>
        <path d="M12 4 2.5 20h19z" />
        <path d="M12 10v4M12 17h.01" />
      </>,
    ),
  thermostat: () =>
    svgIcon(
      <>
        <path d="M10 13.5V5a2 2 0 1 1 4 0v8.5a4 4 0 1 1-4 0z" />
        <path d="M12 9v6" />
      </>,
    ),
  droplet: () => svgIcon(<path d="M12 3.5s-6 6.6-6 10.5a6 6 0 0 0 12 0c0-3.9-6-10.5-6-10.5z" />),
  cloud: () => svgIcon(<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 11.2 3.5 3.5 0 0 0 7 18z" />),
  snowflake: () => svgIcon(<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5" />),
  bulb: () =>
    svgIcon(
      <>
        <path d="M9 18h6M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3Z" />
      </>,
    ),
  people: () =>
    svgIcon(
      <>
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M16.5 14c2.4.2 4 1.7 4.5 4.5" />
      </>,
    ),
  house: () =>
    svgIcon(
      <>
        <path d="M4 11 12 4l8 7" />
        <path d="M6 10v9h12v-9" />
      </>,
    ),
  plug: () =>
    svgIcon(
      <>
        <path d="M9 3v5M15 3v5" />
        <path d="M6 8h12v3a6 6 0 0 1-12 0z" />
        <path d="M12 17v4" />
      </>,
    ),
  bell: () =>
    svgIcon(
      <>
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </>,
    ),
  wave: () =>
    svgIcon(
      <>
        <path d="M5 12a7 7 0 0 1 14 0" />
        <path d="M8.5 12a3.5 3.5 0 0 1 7 0" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </>,
    ),
  shield: () =>
    svgIcon(
      <>
        <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6z" />
        <path d="M12 9v6M9 12h6" />
      </>,
    ),
  monitor: () =>
    svgIcon(
      <>
        <rect x="4" y="4" width="16" height="11" rx="1.5" />
        <path d="M9 20h6M12 15v5" />
      </>,
    ),
  building: () =>
    svgIcon(
      <>
        <rect x="5" y="3.5" width="14" height="17" rx="1" />
        <path d="M9 7.5h1.5M13.5 7.5H15M9 11.5h1.5M13.5 11.5H15M10.5 20.5v-4h3v4" />
      </>,
    ),
} satisfies Record<string, () => ReactNode>;

export type IconName = keyof typeof Icon;
