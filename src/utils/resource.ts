import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {sameKey} from './sameKey';

export type Resource<T> = {
  /** Latest loaded value; kept while a refetch is in flight. */
  data: T | undefined;
  loading: boolean;
  error: unknown;
  /** Re-runs the fetcher. Resolves once the new value (or error) is in. */
  refetch: () => Promise<T | undefined>;
  /** Replaces the value locally without fetching. */
  mutate: (v: T | undefined | ((prev: T | undefined) => T | undefined)) => void;
};

const NONE = Symbol('none');

/**
 * Fetches on mount and whenever `source` changes (objects and arrays are compared by value). A source of `false`, `null`
 * or `undefined` skips fetching (and clears the value), like Solid's createResource.
 */
export function useResource<T>(fetcher: () => Promise<T>): Resource<T>;
export function useResource<T, S>(source: S | false | null | undefined, fetcher: (source: S) => Promise<T>): Resource<T>;
export function useResource<T, S>(a: unknown, b?: (source: S) => Promise<T>): Resource<T> {
  const source = (b ? a : NONE) as S | typeof NONE | false | null | undefined;
  const fetcher = (b ?? a) as (source: S) => Promise<T>;
  const fetcherRef = useRef(fetcher);
  const sourceRef = useRef(source);
  useLayoutEffect(() => {
    fetcherRef.current = fetcher;
    sourceRef.current = source;
  });
  const [key, setKey] = useState(source);
  if (!sameKey(key, source)) setKey(source);
  const run = useRef(0);
  const enabled = source !== false && source != null;
  const [state, setState] = useState<{data: T | undefined; loading: boolean; error: unknown}>({data: undefined, loading: enabled, error: undefined});

  const load = useCallback(async () => {
    const s = sourceRef.current;
    if (s === false || s == null) return undefined;
    const token = ++run.current;
    setState(prev => ({...prev, loading: true}));
    try {
      const data = await fetcherRef.current(s as S);
      if (token === run.current) setState({data, loading: false, error: undefined});
      return data;
    } catch (error) {
      if (token === run.current) setState(prev => ({...prev, loading: false, error}));
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (enabled) void load();
    else {
      run.current++;
      setState({data: undefined, loading: false, error: undefined});
    }
  }, [key, enabled, load]);

  const mutate = useCallback<Resource<T>['mutate']>(v => {
    run.current++;
    setState(prev => ({
      data: typeof v === 'function' ? (v as (p: T | undefined) => T | undefined)(prev.data) : v,
      loading: false,
      error: undefined,
    }));
  }, []);

  return {...state, refetch: load, mutate};
}
