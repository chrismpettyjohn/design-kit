import {useCallback, useLayoutEffect, useRef, useState} from 'react';

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function useAction(onError?: (msg: string) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setErrorState] = useState('');
  const onErrorRef = useRef(onError);
  useLayoutEffect(() => {
    onErrorRef.current = onError;
  });
  const setError = useCallback((msg: string) => {
    setErrorState(msg);
    onErrorRef.current?.(msg);
  }, []);
  const run = useCallback(
    async <T>(fn: () => Promise<T>): Promise<T | undefined> => {
      setBusy(true);
      setError('');
      try {
        return await fn();
      } catch (e) {
        setError(errorText(e));
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [setError],
  );
  return {busy, error, setError, run};
}
