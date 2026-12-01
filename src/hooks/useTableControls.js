import { useMemo, useState } from 'react';

// Rebuilt from the original single-file JSX's inline `useTableControls`.
// Client-side search + pagination over an already-fetched `data` array.
export function useTableControls(data, searchKeys, perPage = 6) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter((row) =>
      searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(q))
    );
  }, [data, query, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return { query, setQuery, page: safePage, setPage, totalPages, paged, total: filtered.length };
}
