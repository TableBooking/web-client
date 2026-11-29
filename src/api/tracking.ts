import { apiClient } from './client';
import { features } from '../config';
import type { Timeline, TimelineEntry, Reservation } from '../types';

export const trackingApi = {
  async getTimeline(bookingId: string): Promise<Timeline | null> {
    if (!features.tracking) return null;
    const res = await apiClient.get(`/tracking/bookings/${bookingId}/timeline`);
    const data = res.data;
    const rawList = data.events || data.timeline || [];

    const normalizedEvents: TimelineEntry[] = rawList.map((e: any, idx: number) => ({
      eventId: e.eventId || e.event_id || `evt-${bookingId}-${e.version || idx}`,
      bookingId: e.bookingId || data.bookingId,
      previousState: e.previousState ?? e.previous_state ?? null,
      state: e.state,
      aggregateVersion: e.aggregateVersion ?? e.version ?? (idx + 1),
      actorId: e.actorId || e.actor_id || 'system',
      reason: e.reason || null,
      occurredAt: e.occurredAt || e.occurred_at || new Date().toISOString(),
    }));

    const gap =
      data.gapDetected === true ||
      (Array.isArray(data.missingVersions) && data.missingVersions.length > 0);

    return {
      bookingId: data.bookingId,
      currentState: data.currentState || data.state,
      version: data.version ?? (normalizedEvents[normalizedEvents.length - 1]?.aggregateVersion || 1),
      gapDetected: gap,
      missingVersions: data.missingVersions,
      events: normalizedEvents,
    };
  },

  async getStatus(bookingId: string): Promise<Reservation> {
    const res = await apiClient.get(`/tracking/bookings/${bookingId}/status`);
    return res.data;
  },
};
