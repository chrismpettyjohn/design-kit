import {create, type StoreApi, type UseBoundStore} from 'zustand';
import {sameKey} from './sameKey';

export type ResourceState<T> = {data: T | undefined; loading: boolean; error: unknown};

export type ResourceStore<T> = UseBoundStore<StoreApi<ResourceState<T>>> & {
  /** Fetches now. Resolves with the new value, or undefined on error. */
  load: () => Promise<T | undefined>;
  /** Replaces the value locally without fetching. */
  mutate: (v: T | undefined | ((prev: T | undefined) => T | undefined)) => void;
  /** Clears the value and drops any fetch in flight. */
  reset: () => void;
};

type Watchable = {subscribe: (listener: () => void) => () => void};

/**
 * A global async resource kept in a zustand store.
 *
 * With `key`, it fetches whenever the key changes to a truthy value and resets when it turns falsy,
 * re-checking the key whenever any store in `watch` changes (like Solid's createResource(source, fetcher)).
 * Without `key`, call `load()` yourself.
 */
export function createResourceStore<T>(fetcher: () => Promise<T>, opts: {key?: () => unknown; watch?: Watchable[]} = {}): ResourceStore<T> {
  let run = 0;
  const useStore = create<ResourceState<T>>(() => ({data: undefined, loading: false, error: undefined}));

  const load = async () => {
    const token = ++run;
    useStore.setState({loading: true});
    try {
      const data = await fetcher();
      if (token === run) useStore.setState({data, loading: false, error: undefined});
      return data;
    } catch (error) {
      if (token === run) useStore.setState({loading: false, error});
      return undefined;
    }
  };
  const mutate: ResourceStore<T>['mutate'] = v => {
    run++;
    useStore.setState(s => ({data: typeof v === 'function' ? (v as (p: T | undefined) => T | undefined)(s.data) : v, loading: false, error: undefined}));
  };
  const reset = () => {
    run++;
    useStore.setState({data: undefined, loading: false, error: undefined});
  };

  if (opts.key) {
    const key = opts.key;
    let last: unknown = Symbol('unset');
    const check = () => {
      const k = key();
      if (sameKey(k, last)) return;
      last = k;
      if (k) void load();
      else reset();
    };
    for (const s of opts.watch ?? []) s.subscribe(check);
    check();
  }

  return Object.assign(useStore, {load, mutate, reset});
}
