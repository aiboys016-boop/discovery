import { useEffect, useState } from 'react';
/** Explain longer requests without claiming that incomplete results are empty. */
export function useSlowLoading(loading, delay = 4000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!loading) return undefined;
    const timer = setTimeout(() => setSlow(true), delay);
    return () => clearTimeout(timer);
  }, [loading, delay]);
  return loading && slow;
}
