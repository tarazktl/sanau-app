import { useMemo } from 'react';

export const useSearchParams = () => {
  const searchParams = useMemo(() => {
    const url = new URL(window.location.href);

    return Object.fromEntries(url.searchParams);
  }, [window.location.href]);

  return searchParams;
};
