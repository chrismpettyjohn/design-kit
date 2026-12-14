import type {HTMLAttributes, ReactNode} from 'react';
import {cx, has, px, vars} from '../utils/cx';

export function Container(props: {narrow?: boolean; as?: 'main' | 'div' | 'section'; className?: string; children: ReactNode}) {
  const Tag = props.as ?? 'main';
  return <Tag className={cx('dk-container', props.narrow && 'narrow', props.className)}>{props.children}</Tag>;
}

export function Navbar(props: {brand: ReactNode; tone?: 'plain' | 'tinted' | 'blur'; tint?: string; sticky?: boolean; children?: ReactNode}) {
  return (
    <header
      className={cx('dk-navbar', props.tone !== 'plain' && props.tone, props.sticky === false && 'static')}
      style={vars({'--dk-navbar-tint': props.tint})}
    >
      <div className="dk-navbar-inner">
        {props.brand}
        {has(props.children) && <div className="dk-navbar-end">{props.children}</div>}
      </div>
    </header>
  );
}

export function Brand(props: {href?: string; mark?: ReactNode; badge?: boolean; large?: boolean; name: ReactNode; nameAs?: 'span' | 'h1'}) {
  const Tag = props.href ? 'a' : 'span';
  const Name = props.nameAs ?? 'span';
  return (
    <Tag href={props.href} className={cx('dk-brand', props.large && 'large')}>
      {has(props.mark) && (props.badge !== false ? <span className="dk-brand-badge">{props.mark}</span> : props.mark)}
      <Name style={props.nameAs === 'h1' ? {font: 'inherit', letterSpacing: 'inherit'} : undefined}>{props.name}</Name>
    </Tag>
  );
}

export type FooterLink = {label: string; href: string; rel?: string};

export function Footer(props: {start?: ReactNode; links?: FooterLink[]; children?: ReactNode}) {
  return (
    <footer className="dk-footer">
      <div className="dk-footer-inner">
        <span>{props.start}</span>
        {!!props.links?.length && (
          <ul>
            {props.links.map(l => (
              <li key={l.href}>
                <a href={l.href} rel={l.rel}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        {props.children}
      </div>
    </footer>
  );
}

export function PageHead(props: {title?: ReactNode; sub?: ReactNode; lead?: ReactNode; small?: boolean; children?: ReactNode}) {
  const text = (
    <div className="dk-page-head-text">
      {has(props.title) && <h1>{props.title}</h1>}
      {has(props.sub) && <p>{props.sub}</p>}
    </div>
  );
  return (
    <header className={cx('dk-page-head', props.small && 'small')}>
      {has(props.lead) ? (
        <div className="dk-page-head-text dk-page-head-lead">
          <span className="dk-lead">{props.lead}</span>
          {text}
        </div>
      ) : (
        text
      )}
      {props.children}
    </header>
  );
}

export function Hero(props: {eyebrow?: ReactNode; title?: ReactNode; lede?: ReactNode; actions?: ReactNode; children?: ReactNode}) {
  return (
    <header className="dk-hero">
      {has(props.eyebrow) && <span className="dk-hero-eyebrow dk-meta">{props.eyebrow}</span>}
      {has(props.title) && <h1>{props.title}</h1>}
      {has(props.actions) && <Actions>{props.actions}</Actions>}
      {has(props.lede) && <Lede>{props.lede}</Lede>}
      {props.children}
    </header>
  );
}

export function Section({
  heading,
  lede,
  aside,
  children,
  className,
  ...rest
}: {heading?: ReactNode; lede?: ReactNode; aside?: ReactNode; children?: ReactNode} & HTMLAttributes<HTMLElement>) {
  return (
    <section {...rest} className={cx('dk-section', className)}>
      {(has(heading) || has(aside)) && (
        <div className="dk-section-head">
          <div className="dk-section-heading">
            {has(heading) && <h2>{heading}</h2>}
            {has(lede) && <p className="dk-section-lede">{lede}</p>}
          </div>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export const Lede = (props: {children: ReactNode}) => <p className="dk-lede">{props.children}</p>;

export function Meta(props: {as?: 'p' | 'span' | 'time'; dateTime?: string; children: ReactNode}) {
  const Tag = props.as ?? 'span';
  return (
    <Tag className="dk-meta" {...(Tag === 'time' ? {dateTime: props.dateTime} : {})}>
      {props.children}
    </Tag>
  );
}

export const Actions = (props: {children: ReactNode}) => <div className="dk-actions">{props.children}</div>;

export const Prose = (props: {html?: string; children?: ReactNode; className?: string}) =>
  props.html !== undefined ? (
    <div className={cx('dk-prose', props.className)} dangerouslySetInnerHTML={{__html: props.html}} />
  ) : (
    <div className={cx('dk-prose', props.className)}>{props.children}</div>
  );

export const Stack = (props: {gap?: number; className?: string; children: ReactNode}) => (
  <div className={cx('dk-stack', props.className)} style={vars({'--dk-stack-gap': px(props.gap)})}>
    {props.children}
  </div>
);

export const Row = (props: {gap?: number; className?: string; children: ReactNode}) => (
  <div className={cx('dk-row', props.className)} style={vars({'--dk-row-gap': px(props.gap)})}>
    {props.children}
  </div>
);

export function AuthCard(props: {logo?: ReactNode; title: ReactNode; lede?: ReactNode; error?: ReactNode; children?: ReactNode}) {
  return (
    <div className="dk-auth">
      <div className="dk-auth-card">
        {has(props.logo) && <span className="dk-auth-logo">{props.logo}</span>}
        <h1>{props.title}</h1>
        {has(props.lede) && <p>{props.lede}</p>}
        {has(props.error) && <p className="dk-error">{props.error}</p>}
        {props.children}
      </div>
    </div>
  );
}
