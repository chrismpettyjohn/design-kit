import {Cell} from './List';
import {Button} from './Button';
import {EmptyState} from './Badge';
import {Component, type ReactNode} from 'react';

/** Shows a "something went wrong" page with a Reload button when anything inside it crashes. Give it a `key` (e.g. the path) to reset it. */
export class CrashGuard extends Component<{message?: ReactNode; children: ReactNode}, {crashed: boolean}> {
  state = {crashed: false};

  static getDerivedStateFromError() {
    return {crashed: true};
  }

  render() {
    if (!this.state.crashed) return this.props.children;
    return (
      <div role="alert">
        <EmptyState title="Something went wrong" action={<Button onClick={() => window.location.reload()}>Reload</Button>}>
          {this.props.message ?? 'Reload to keep going.'}
        </EmptyState>
      </div>
    );
  }
}

/** A page that couldn't load, with Try Again. `children` replaces the default hint. */
export function LoadError(props: {title: ReactNode; busy?: boolean; onRetry: () => unknown; children?: ReactNode}) {
  return (
    <div role="alert">
      <EmptyState
        title={props.title}
        action={
          <Button disabled={props.busy} onClick={() => void props.onRetry()}>
            Try Again
          </Button>
        }
      >
        {props.children ?? 'Check your connection, then try again.'}
      </EmptyState>
    </div>
  );
}

/** Stands in for a list's rows while they load, or when they couldn't: "Couldn't load {what}". */
export function LoadCell(props: {what: string; error: unknown; onRetry: () => unknown}) {
  if (!props.error) return <Cell title={<span className="dk-quiet">Loading…</span>} />;
  return (
    <Cell
      title={
        <span className="dk-quiet" role="alert">
          Couldn’t load {props.what}
        </span>
      }
      trailing={
        <Button variant="plain" onClick={() => void props.onRetry()}>
          Try Again
        </Button>
      }
    />
  );
}
