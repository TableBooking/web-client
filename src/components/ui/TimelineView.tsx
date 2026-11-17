import React from 'react';
import type { Timeline } from '../../types';
import { StateBadge, STATE_CONFIG } from './StateBadge';
import { History, AlertTriangle, ArrowRight } from 'lucide-react';

interface TimelineViewProps {
  timeline?: Timeline | null;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ timeline }) => {
  if (!timeline) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-xs text-gray-400">
        Chưa có dữ liệu vết sự kiện (Timeline).
      </div>
    );
  }

  const { events, gapDetected, currentState, version } = timeline;

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Lịch sử sự kiện (Event-Driven Timeline)</h3>
            <p className="text-xs text-gray-500">Tracking Service Projection • aggregateVersion: {version}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {gapDetected && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              Phát hiện thiếu phiên bản (gapDetected)
            </span>
          )}
          <StateBadge state={currentState} size="sm" />
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">Chưa có sự kiện nào được ghi nhận.</div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gray-100">
          {events.map((evt) => {
            const config = STATE_CONFIG[evt.state];
            const Icon = config ? config.icon : History;

            return (
              <div key={evt.eventId} className="relative group">
                {/* Node icon on line */}
                <div
                  className={`absolute -left-6 top-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white shadow-sm ring-2 ring-gray-100 ${
                    evt.state === 'COMPLETED'
                      ? 'bg-emerald-500'
                      : evt.state === 'CANCELLED' || evt.state === 'REJECTED'
                      ? 'bg-rose-500'
                      : evt.state === 'CONFIRMED'
                      ? 'bg-blue-500'
                      : 'bg-amber-500'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                </div>

                <div className="bg-gray-50/70 hover:bg-gray-50 border border-gray-100 rounded-xl p-4 transition">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        v{evt.aggregateVersion}
                      </span>
                      {evt.previousState ? (
                        <div className="flex items-center gap-1.5">
                          <StateBadge state={evt.previousState} size="sm" showIcon={false} />
                          <ArrowRight className="w-3 h-3 text-gray-400" />
                          <StateBadge state={evt.state} size="sm" />
                        </div>
                      ) : (
                        <StateBadge state={evt.state} size="sm" />
                      )}
                    </div>
                    <span className="text-xs text-gray-400 font-mono">
                      {formatDate(evt.occurredAt)}
                    </span>
                  </div>

                  {evt.reason && (
                    <p className="text-sm text-gray-700 mt-1">
                      <span className="font-medium text-gray-900">Lý do/Ghi chú:</span> {evt.reason}
                    </p>
                  )}

                  <div className="mt-2 text-xs text-gray-400 flex items-center gap-3 font-mono">
                    <span>Actor: {evt.actorId || 'system'}</span>
                    <span>•</span>
                    <span className="truncate max-w-[200px]" title={evt.eventId}>
                      eventId: {evt.eventId.slice(0, 8)}...
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

