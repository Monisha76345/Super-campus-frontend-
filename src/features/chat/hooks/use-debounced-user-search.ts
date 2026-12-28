import { useEffect, useState } from 'react';

import { useUserSearch } from '@/features/chat/hooks/use-user-search';
import type { SearchUser } from '@/features/chat/types/chat.types';

const SEARCH_DEBOUNCE_MS = 250;

/** Live member search by name or USN; results for an empty query are empty. */
export function useDebouncedUserSearch(query: string): { results: SearchUser[]; isSearching: boolean } {
  const { mutate } = useUserSearch();
  const [settled, setSettled] = useState<{ query: string; results: SearchUser[] }>({ query: '', results: [] });
  const clean = query.trim();

  useEffect(() => {
    if (!clean) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      mutate(clean)
        .then((results) => {
          if (!cancelled) setSettled({ query: clean, results });
        })
        .catch(() => {
          if (!cancelled) setSettled({ query: clean, results: [] });
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [clean, mutate]);

  if (!clean) return { results: [], isSearching: false };
  return { results: settled.query === clean ? settled.results : [], isSearching: settled.query !== clean };
}
