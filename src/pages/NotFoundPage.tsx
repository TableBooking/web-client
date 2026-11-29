import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="site-container app-content min-h-[70vh] flex items-center justify-center">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
          <UtensilsCrossed className="w-8 h-8" />
        </div>
        <div>
          <h1 className="app-page-title">Page not found</h1>
          <p className="app-meta text-ink-600 mt-3">Error 404</p>
          <p className="text-ink-600 mt-3">
            This page may have moved, or the address may be incorrect.
          </p>
        </div>
        <div>
          <Link
            to="/"
            className="site-button site-button-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
};
