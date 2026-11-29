import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
}) => {
  return (
    <div className="app-panel flex flex-col items-center justify-center px-6 py-12 text-center my-4">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="app-section-title text-ink-900">{title}</h3>
      {description && <p className="text-ink-600 max-w-sm mt-2">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

