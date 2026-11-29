import React from 'react';
import type { Timeline } from '../../types';
import { StateBadge, STATE_CONFIG } from './StateBadge';
import { features } from '../../config';
import { History, AlertTriangle, ArrowRight } from 'lucide-react';

interface TimelineViewProps {
  timeline?: Timeline | null;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ timeline }) => {
  if (!timeline) {
    return (
      <div className="py-8 text-center text-ink-600">
        {features.tracking ? "No updates yet." : "Reservation history is unavailable. Your current status still updates automatically above."}
      </div>
    );
  }

  const { events, gapDetected, currentState, version } = timeline;

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('en-GB', {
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-4">
        {features.mock && <p className="app-meta mr-auto text-ink-600">Tracking service projection, version {version}</p>}
        <div className="flex flex-wrap items-center gap-2">
          {gapDetected && (
            <span className="app-status inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              Some updates are still syncing
            </span>
          )}
          <StateBadge state={currentState} size="sm" />
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8 text-ink-600">No updates have been recorded yet.</div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-ink-100">
          {events.map((evt) => {
            const config = STATE_CONFIG[evt.state];
            const Icon = config ? config.icon : History;

            return (
              <div key={evt.eventId} className="relative">
                {/* Node icon on line */}
                <div
                  className={`absolute -left-6 top-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white shadow-sm ring-2 ring-ink-100 ${
                    evt.state === 'COMPLETED'
                      ? 'bg-emerald-500'
                      : evt.state === 'CANCELLED' || evt.state === 'REJECTED'
                      ? 'bg-rose-500'
                      : evt.state === 'CONFIRMED'
                      ? 'bg-brand-500'
                      : 'bg-amber-500'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                </div>

                <div className="pl-3 pb-5 border-b border-ink-100">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="app-label font-semibold text-ink-900">{config?.label || 'Reservation updated'}</p>
                    <time dateTime={evt.occurredAt} className="app-meta text-ink-600">
                      {formatDate(evt.occurredAt)}
                    </time>
                  </div>

                  {evt.reason && (
                    <p className="mt-2 text-ink-700 break-words">
                      <span className="app-label font-semibold text-ink-900">Reason or note:</span> {evt.reason}
                    </p>
                  )}

                  {features.mock && (
                    <div className="mt-3 space-y-2 text-ink-600">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="app-meta">Version {evt.aggregateVersion}</span>
                        {evt.previousState ? (
                          <div className="flex items-center gap-1.5">
                            <StateBadge state={evt.previousState} size="sm" showIcon={false} />
                            <ArrowRight className="w-3 h-3 text-ink-400" />
                            <StateBadge state={evt.state} size="sm" />
                          </div>
                        ) : (
                          <StateBadge state={evt.state} size="sm" />
                        )}
                      </div>
                      <div className="app-meta flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>Actor: {evt.actorId || 'system'}</span>
                        <span className="truncate max-w-[200px]" title={evt.eventId}>
                          eventId: {evt.eventId.slice(0, 8)}...
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

