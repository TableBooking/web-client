import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  label,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  if (size === 'sm' && !label) {
    return <span role="status" aria-label="Loading" className={`inline-flex items-center justify-center text-brand-600 ${className}`}>
      <Loader2 aria-hidden="true" className={`${sizeMap.sm} animate-spin`} />
    </span>;
  }

  return (
    <div role="status" aria-label={label || 'Loading'} className={`flex flex-col items-center justify-center gap-3 p-6 text-ink-500 ${className}`}>
      <Loader2 aria-hidden="true" className={`${sizeMap[size]} animate-spin text-brand-600`} />
      {label && <p className="app-meta text-ink-600">{label}</p>}
    </div>
  );
};

