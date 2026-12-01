import React from 'react';
import Button from './Button.jsx';

export default function Pagination({ page, totalPages, setPage }) {
  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-titan-border">
      <p className="text-xs text-titan-sub">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-1.5">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
