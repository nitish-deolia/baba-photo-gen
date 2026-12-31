import { useEffect, useState } from 'react';

export const pages = ['home', 'studio', 'story'];

function currentPage() {
  const hash = window.location.hash.slice(1);
  return pages.includes(hash) ? hash : 'home';
}

export function usePageNavigation(onNavigate) {
  const [page, setPage] = useState(currentPage);

  useEffect(() => {
    function onChange() {
      setPage(currentPage());
      onNavigate('');
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, [onNavigate]);

  function openPage(destination) {
    if (pages.includes(destination)) window.location.hash = destination;
  }

  return { page, openPage };
}
