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
    label: 'Chờ duyệt',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    icon: Clock,
    description: 'Yêu cầu đang chờ lễ tân xác nhận và xếp bàn',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    icon: CheckCircle,
    description: 'Đã duyệt và phân bổ bàn thành công',
  },
  CHECKED_IN: {
    label: 'Đã check-in',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    icon: UserCheck,
    description: 'Khách đã có mặt tại nhà hàng',
  },
  SEATED: {
    label: 'Đang dùng bữa',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    icon: Utensils,
    description: 'Khách đã vào bàn phục vụ',
  },
  COMPLETED: {
    label: 'Hoàn tất',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: CheckCircle2,
    description: 'Bữa ăn đã kết thúc',
  },
  CANCELLED: {
    label: 'Đã hủy',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300',
    icon: XCircle,
    description: 'Đặt bàn đã được hủy hợp lệ',
  },
  REJECTED: {
    label: 'Từ chối',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: AlertOctagon,
    description: 'Lễ tân từ chối vì hết bàn hoặc không phù hợp',
  },
  NO_SHOW: {
    label: 'Không đến (No-show)',
    bg: 'bg-stone-100',
    text: 'text-stone-700',
    border: 'border-stone-300',
    icon: UserX,
    description: 'Khách quá giờ chờ và không có mặt',
  },
};

export const StateBadge: React.FC<StateBadgeProps> = ({
  state,
  size = 'md',
  showIcon = true,
}) => {
  if (!state || !STATE_CONFIG[state]) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
        <Clock className="w-3.5 h-3.5 animate-pulse" />
        Đang xử lý (QUEUED)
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
      className={`inline-flex items-center font-medium rounded-full border transition-all ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]}`}
      title={config.description}
    >
      {showIcon && <IconComponent className={iconSizes[size]} />}
      <span>{config.label}</span>
    </span>
  );
};

