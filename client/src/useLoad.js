import { useEffect, useState } from 'react';

export function useLoad(load, deps) {
  const [state, setState] = useState({ data: null, error: '' });

  useEffect(() => {
    let current = true;
    setState({ data: null, error: '' });
    load().then(
      (data) => current && setState({ data, error: '' }),
      (error) => current && setState({ data: null, error: error.message })
    );
    return () => {
      current = false;
    };
  }, deps);

  return state;
}
