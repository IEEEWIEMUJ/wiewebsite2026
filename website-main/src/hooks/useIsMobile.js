import { useSyncExternalStore } from 'react';

// Matches Tailwind's `md` breakpoint: below 768px is mobile.
const query = window.matchMedia('(max-width: 767px)');

const subscribe = (onChange) => {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

// Correct on the very first render, so phones never mount the desktop layout first.
export const useIsMobile = () => useSyncExternalStore(subscribe, () => query.matches);
