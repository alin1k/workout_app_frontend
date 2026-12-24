import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

// GET `path` on mount. `status` is loading | error | ready; `reload` retries.
export function useFetch(path) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  // Guards against a stale response landing after a retry or a path change.
  const reqRef = useRef(0);

  const reload = useCallback(async () => {
    const id = ++reqRef.current;
    setState({ status: 'loading', data: null, error: null });
    const { data, error } = await api.get(path);
    if (id !== reqRef.current) return;
    setState({ status: error ? 'error' : 'ready', data, error });
  }, [path]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return { ...state, reload };
}
