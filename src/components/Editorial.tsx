import type {ReactNode} from 'react';
import {cx, has, px, vars} from '../utils/cx';

export type PostSummary = {href: string; title: string; description?: string; date?: Date};

const POST_DATE = new Intl.DateTimeFormat('en-US', {year: 'numeric', month: 'long', day: 'numeric'});
const formatDate = (d: Date) => POST_DATE.format(d);

export function PostList(props: {posts: readonly PostSummary[]; headingLevel?: 2 | 3; format?: (d: Date) => string}) {
  const H = props.headingLevel === 2 ? 'h2' : 'h3';
  return (
    <ul className="dk-post-list">
      {props.posts.map(post => (
        <li key={post.href}>
          <a href={post.href}>
            {post.date && (
              <time className="dk-meta" dateTime={post.date.toISOString()}>
                {(props.format ?? formatDate)(post.date)}
              </time>
            )}
            <H>{post.title}</H>
            {post.description && <p>{post.description}</p>}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Timeline(props: {children: ReactNode}) {
  return <ol className="dk-timeline">{props.children}</ol>;
}

export function TimelineItem(props: {logo?: ReactNode; title: ReactNode; meta?: ReactNode; children?: ReactNode}) {
  return (
    <li className="dk-timeline-item">
      {props.logo ?? <span />}
      <div className="dk-timeline-head">
        <h3>{props.title}</h3>
        {has(props.meta) && <p className="dk-meta">{props.meta}</p>}
      </div>
      <div className="dk-timeline-body">{props.children}</div>
    </li>
  );
}

export function SpecGrid(props: {children: ReactNode}) {
  return <dl className="dk-spec-grid">{props.children}</dl>;
}

export function Spec(props: {term: ReactNode; description?: ReactNode; children?: ReactNode}) {
  return (
    <div>
      <dt>{props.term}</dt>
      {has(props.description) && <dd>{props.description}</dd>}
      {has(props.children) && <dd>{props.children}</dd>}
    </div>
  );
}

export function Marquee<T>(props: {
  items: readonly T[];
  children: (item: T, copy: boolean) => ReactNode;
  slot?: number;
  duration?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cx('dk-marquee', props.className)}
      role="region"
      aria-label={props.label}
      style={vars({'--dk-marquee-slot': px(props.slot), '--dk-marquee-duration': props.duration ? `${props.duration}s` : undefined})}
    >
      <div className="dk-marquee-track">
        {[false, true].map(copy => (
          <ul key={String(copy)} aria-hidden={copy ? 'true' : undefined}>
            {props.items.map((item, i) => (
              <li key={i}>{props.children(item, copy)}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
