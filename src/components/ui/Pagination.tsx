import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageMeta } from '../../types';

interface PaginationProps {
  meta: PageMeta;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ meta, onPageChange }) => {
  if (meta.totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 bg-white border-t border-ink-100 rounded-b-2xl sm:px-6">
      <div className="app-meta text-ink-600">
        Page <span className="font-semibold text-ink-900">{meta.page}</span> /{' '}
        <span className="font-semibold text-ink-900">{meta.totalPages}</span> (Total:{' '}
        <span className="font-semibold text-ink-900">{meta.total}</span> results)
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(meta.page - 1)}
          disabled={meta.page <= 1}
          className="site-button site-button-secondary site-button-compact"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <span className="app-label px-2 text-ink-600" aria-current="page">
          {meta.page}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(meta.page + 1)}
          disabled={meta.page >= meta.totalPages}
          className="site-button site-button-secondary site-button-compact"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

