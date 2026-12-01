import { useCallback, useEffect, useRef, useState } from 'react';

const PAGE_SIZE = 20;

// Drives a table backed by real backend pagination (?page=&limit=&search=)
// instead of fetching everything and slicing it in the browser. Pass a
// `fetcher(params)` that calls the paginated service function and returns
// { items, total, page }. Search is debounced 300ms so every keystroke
// doesn't fire a request, and changing the search term always resets back
// to page 1 so the user isn't left staring at an out-of-range page.
export function useServerTable(fetcher, extraParams = {}) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const debounceRef = useRef(null);
  const extraParamsKey = JSON.stringify(extraParams);

  const load = useCallback(
    async (targetPage) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetcher({ page: targetPage, limit: PAGE_SIZE, search: query || undefined, ...extraParams });
        setItems(res.items);
        setTotal(res.total ?? res.items.length);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fetcher, query, extraParamsKey]
  );

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, query, extraParamsKey]);

  const setSearch = (value) => {
    setQuery(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setPage(1), 300);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return { items, total, page, setPage, query, setQuery: setSearch, totalPages, loading, error, reload: () => load(page) };
}
