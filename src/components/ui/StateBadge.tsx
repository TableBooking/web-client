import React from 'react';
import type { BookingState } from '../../types';
import {
  Clock,
  CheckCircle,
  UserCheck,
  Utensils,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  UserX,
} from 'lucide-react';

interface StateBadgeProps {
  state: BookingState | null | undefined;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const STATE_CONFIG: Record<
  BookingState,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
  }
> = {
  REQUESTED: {
    label: "Pending confirmation",
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    icon: Clock,
    description: "Your request is waiting for the restaurant to confirm a table.",
  },
  CONFIRMED: {
    label: "Confirmed",
    bg: 'bg-brand-50',
    text: 'text-brand-700',
    border: 'border-brand-200',
    icon: CheckCircle,
    description: "Your reservation is confirmed and a table has been assigned.",
  },
  CHECKED_IN: {
    label: "Checked in",
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    icon: UserCheck,
    description: "The guests have arrived at the restaurant.",
  },
  SEATED: {
    label: "Seated",
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    icon: Utensils,
    description: "The guests are seated and their meal is in progress.",
  },
  COMPLETED: {
    label: "Completed",
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: CheckCircle2,
    description: "The meal is complete.",
  },
  CANCELLED: {
    label: "Cancelled",
    bg: 'bg-ink-100',
    text: 'text-ink-700',
    border: 'border-ink-300',
    icon: XCircle,
    description: "The reservation has been cancelled.",
  },
  REJECTED: {
    label: "Declined",
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: AlertOctagon,
    description: "The restaurant could not accept this reservation request.",
  },
  NO_SHOW: {
    label: "No-show",
    bg: 'bg-stone-100',
    text: 'text-stone-700',
    border: 'border-stone-300',
    icon: UserX,
    description: "The guests did not arrive within the check-in window.",
  },
};

export const StateBadge: React.FC<StateBadgeProps> = ({
  state,
  size = 'md',
  showIcon = true,
}) => {
  if (!state || !STATE_CONFIG[state]) {
    return (
      <span className="app-status inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ink-100 text-ink-600 border border-ink-200">
        <Clock className="w-3.5 h-3.5 animate-pulse" />
        Processing request
      </span>
    );
  }

  const config = STATE_CONFIG[state];
  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`app-status inline-flex items-center rounded-full border transition-colors ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]}`}
      title={config.description}
    >
      {showIcon && <IconComponent className={iconSizes[size]} />}
      <span>{config.label}</span>
    </span>
  );
};

