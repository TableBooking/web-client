import { apiClient } from './client';
import type {
  Reservation,
  Table,
  Area,
  SlotConfig,
  StatsSummary,
  PaginatedResponse,
  TransitionAction,
  TransitionInput,
  TransitionResult,
  BookingState,
} from '../types';

function normalizeReservation(raw: any): Reservation {
  if (!raw) return raw;
  return {
    bookingId: raw.bookingId || raw.id,
    customerId: raw.customerId || raw.customer_id,
    slotId: raw.slotId || raw.slot_id,
    partySize: raw.partySize ?? raw.party_size,
    note: raw.note || '',
    contactPhone: raw.contactPhone || raw.contact_phone || raw.email,
    state: raw.state as BookingState,
    version: raw.version ?? 1,
    tableId: raw.tableId !== undefined ? raw.tableId : raw.table_id,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.updated_at || raw.createdAt || new Date().toISOString(),
  };
}

function normalizeTable(raw: any): Table {
  if (!raw) return raw;
  return {
    id: raw.id,
    areaId: raw.areaId || raw.area || 'main',
    name: raw.name || raw.id,
    capacity: raw.capacity ?? 4,
    active: raw.active !== false,
  };
}

export const operationsApi = {
  async getReservations(params?: {
    state?: BookingState;
    slotId?: string;
    date?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Reservation>> {
    const res = await apiClient.get('/operations/reservations', { params });
    const raw = res.data;
    if (Array.isArray(raw)) {
      let list = raw.map(normalizeReservation);
      if (params?.date) {
        list = list.filter((r) => r.slotId?.startsWith(params.date!));
      }
      if (params?.slotId) {
        list = list.filter((r) => r.slotId === params.slotId);
      }
      if (params?.state) {
        list = list.filter((r) => r.state === params.state);
      }
      return {
        data: list,
        meta: {
          page: params?.page || 1,
          limit: params?.limit || list.length || 20,
          total: list.length,
          totalPages: Math.ceil(list.length / (params?.limit || 20)) || 1,
        },
      };
    }
    return {
      ...raw,
      data: (raw.data || []).map(normalizeReservation),
    };
  },

  async getReservation(id: string): Promise<Reservation> {
    const res = await apiClient.get(`/operations/reservations/${id}`);
    return normalizeReservation(res.data);
  },

  async executeAction(
    id: string,
    action: TransitionAction,
    payload: TransitionInput
  ): Promise<TransitionResult> {
    const res = await apiClient.post<TransitionResult>(
      `/operations/reservations/${id}/${action}`,
      payload
    );
    return {
      bookingId: res.data.bookingId || (res.data as any).id || id,
      state: res.data.state,
      version: res.data.version,
      tableId: res.data.tableId !== undefined ? res.data.tableId : (res.data as any).table_id,
    };
  },

  async getTables(): Promise<Table[]> {
    const res = await apiClient.get('/operations/tables');
    const raw = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return raw.map(normalizeTable);
  },

  async createTable(data: {
    id: string;
    areaId: string;
    name?: string;
    capacity: number;
  }): Promise<Table> {
    const res = await apiClient.post('/operations/tables', {
      id: data.id,
      area: data.areaId,
      areaId: data.areaId,
      name: data.name || data.id,
      capacity: data.capacity,
    });
    return normalizeTable(res.data);
  },

  async updateTable(
    id: string,
    data: {
      name?: string;
      capacity?: number;
      areaId?: string;
      active?: boolean;
    }
  ): Promise<Table> {
    const res = await apiClient.patch(`/operations/tables/${id}`, {
      ...data,
      area: data.areaId,
    });
    return normalizeTable(res.data);
  },

  async getAreas(): Promise<Area[]> {
    try {
      const res = await apiClient.get('/operations/areas');
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    } catch {
      // Fallback: derive areas from tables or provide default areas
      try {
        const tables = await operationsApi.getTables();
        const areaMap = new Map<string, Area>();
        areaMap.set('main', { id: 'main', name: 'Sảnh chính', active: true });
        areaMap.set('garden', { id: 'garden', name: 'Sân vườn', active: true });
        for (const t of tables) {
          if (!areaMap.has(t.areaId)) {
            areaMap.set(t.areaId, { id: t.areaId, name: t.areaId.toUpperCase(), active: true });
          }
        }
        return Array.from(areaMap.values());
      } catch {
        return [
          { id: 'main', name: 'Sảnh chính', active: true },
          { id: 'garden', name: 'Sân vườn', active: true },
        ];
      }
    }
  },

  async createArea(data: { id: string; name: string; active?: boolean }): Promise<Area> {
    const res = await apiClient.post('/operations/areas', data);
    return res.data;
  },

  async updateArea(
    id: string,
    data: { name?: string; active?: boolean }
  ): Promise<Area> {
    const res = await apiClient.patch(`/operations/areas/${id}`, data);
    return res.data;
  },

  async getSlotConfigs(): Promise<SlotConfig[]> {
    try {
      const res = await apiClient.get('/operations/slot-configs');
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    } catch {
      return [
        { code: 'lunch', startsAtLocal: '11:30', endsAtLocal: '13:00', active: true },
        { code: 'dinner', startsAtLocal: '18:00', endsAtLocal: '19:30', active: true },
      ];
    }
  },

  async createSlotConfig(data: {
    code: string;
    startsAtLocal: string;
    endsAtLocal: string;
    active?: boolean;
  }): Promise<SlotConfig> {
    const res = await apiClient.post('/operations/slot-configs', data);
    return res.data;
  },

  async updateSlotConfig(
    code: string,
    data: {
      startsAtLocal?: string;
      endsAtLocal?: string;
      active?: boolean;
    }
  ): Promise<SlotConfig> {
    const res = await apiClient.patch(`/operations/slot-configs/${code}`, data);
    return res.data;
  },

  async getStatsSummary(date?: string): Promise<StatsSummary> {
    try {
      const res = await apiClient.get<StatsSummary>('/operations/stats/summary', {
        params: date ? { date } : {},
      });
      return res.data;
    } catch {
      // Graceful fallback: calculate from reservations list
      const reservationsRes = await operationsApi.getReservations(date ? { date } : undefined);
      const list = reservationsRes.data;
      const count = (s: BookingState) => list.filter((x) => x.state === s).length;
      return {
        date: date || 'ALL',
        total: list.length,
        requested: count('REQUESTED'),
        confirmed: count('CONFIRMED'),
        checkedIn: count('CHECKED_IN'),
        seated: count('SEATED'),
        completed: count('COMPLETED'),
        cancelled: count('CANCELLED'),
        noShow: count('NO_SHOW'),
      };
    }
  },
};
