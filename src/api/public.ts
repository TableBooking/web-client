import { apiClient } from './client';
import { operationsApi } from './operations';
import type { Restaurant, Area, Slot, Availability } from '../types';

export const publicApi = {
  async getRestaurant(): Promise<Restaurant> {
    try {
      const res = await apiClient.get<Restaurant>('/restaurants/current');
      return res.data;
    } catch {
      return {
        id: 'rest-001',
        name: 'GourmetTable Restaurant',
        timezone: 'Asia/Ho_Chi_Minh',
        address: 'Hải Châu, TP. Đà Nẵng',
        phone: '0236 000 000',
        cancelBeforeMinutes: 120,
        noShowAfterMinutes: 15,
        checkinEarlyMinutes: 30,
      };
    }
  },

  async getAreas(): Promise<Area[]> {
    try {
      const res = await apiClient.get<Area[]>('/restaurants/current/areas');
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return operationsApi.getAreas();
    }
  },

  async getSlots(date: string): Promise<Slot[]> {
    try {
      const res = await apiClient.get<Slot[]>('/slots', {
        params: { date },
      });
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [
        {
          code: 'lunch',
          date,
          startsAt: `${date}T11:30:00+07:00`,
          endsAt: `${date}T13:00:00+07:00`,
          bookingOpen: true,
        },
        {
          code: 'dinner',
          date,
          startsAt: `${date}T18:00:00+07:00`,
          endsAt: `${date}T19:30:00+07:00`,
          bookingOpen: true,
        },
      ];
    }
  },

  async checkAvailability(
    date: string,
    slotCode: string,
    partySize: number
  ): Promise<Availability> {
    try {
      const res = await apiClient.get<Availability>('/availability', {
        params: { date, slotCode, partySize },
      });
      return res.data;
    } catch {
      // Fallback: estimate from tables
      try {
        const tables = await operationsApi.getTables();
        const availableCount = tables.filter(
          (t) => t.active && t.capacity >= partySize
        ).length;
        return {
          date,
          slotCode,
          partySize,
          available: availableCount > 0,
          availableTableCount: availableCount,
          note: 'Dữ liệu sơ bộ theo năng lực bàn thực tế',
        };
      } catch {
        return {
          date,
          slotCode,
          partySize,
          available: partySize <= 6,
          availableTableCount: partySize <= 2 ? 4 : partySize <= 4 ? 3 : 1,
          note: 'Dữ liệu sơ bộ',
        };
      }
    }
  },
};
