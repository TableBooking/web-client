import { apiClient, generateIdempotencyKey } from './client';
import type {
  Booking,
  BookingInput,
  BookingReceipt,
  CancellationReceipt,
  CancellationCommand,
  PaginatedResponse,
  BookingState,
} from '../types';

function normalizeBooking(raw: any): Booking {
  if (!raw) return raw;
  return {
    bookingId: raw.bookingId || raw.id,
    customerId: raw.customerId || raw.customer_id,
    slotId: raw.slotId || raw.slot_id,
    partySize: raw.partySize ?? raw.party_size,
    depositRequired: raw.depositRequired ?? raw.deposit_required ?? false,
    note: raw.note || '',
    contactPhone: raw.contactPhone || raw.contact_phone,
    state: (raw.state === 'QUEUED' ? null : raw.state) as BookingState | null,
    version: raw.version ?? 0,
    tableId: raw.tableId !== undefined ? raw.tableId : raw.table_id,
    tableIds: raw.tableIds ?? raw.table_ids ?? (raw.tableId ? [raw.tableId] : []),
    requestedTableIds: raw.requestedTableIds ?? raw.requested_table_ids ?? [],
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.updated_at || raw.createdAt || new Date().toISOString(),
  };
}

function normalizeCommand(raw: any): CancellationCommand {
  if (!raw) return raw;
  return {
    commandId: raw.commandId || raw.command_id,
    bookingId: raw.bookingId || raw.booking_id,
    customerId: raw.customerId || raw.customer_id,
    status: raw.status,
    reason: raw.reason || null,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    resolvedAt: raw.resolvedAt || raw.resolved_at || null,
  };
}

export const bookingApi = {
  async createBooking(
    input: BookingInput,
    idempotencyKey?: string
  ): Promise<BookingReceipt> {
    const key = idempotencyKey || generateIdempotencyKey();
    const res = await apiClient.post<BookingReceipt>('/bookings', input, {
      headers: {
        'Idempotency-Key': key,
      },
    });
    return res.data;
  },

  async getMyBookings(params?: {
    state?: BookingState;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Booking>> {
    const res = await apiClient.get('/bookings/mine', {
      params,
    });
    const raw = res.data;
    if (Array.isArray(raw)) {
      let list = raw.map(normalizeBooking);
      if (params?.state) {
        list = list.filter((b) => b.state === params.state);
      }
      return {
        data: list,
        meta: {
          page: params?.page || 1,
          limit: params?.limit || list.length || 10,
          total: list.length,
          totalPages: Math.ceil(list.length / (params?.limit || 10)) || 1,
        },
      };
    }
    return {
      ...raw,
      data: (raw.data || []).map(normalizeBooking),
    };
  },

  async getBooking(id: string): Promise<Booking> {
    const res = await apiClient.get(`/bookings/${id}`);
    return normalizeBooking(res.data);
  },

  async requestCancellation(
    id: string,
    reason?: string
  ): Promise<CancellationReceipt> {
    const res = await apiClient.post<CancellationReceipt>(
      `/bookings/${id}/cancellation-requests`,
      { reason }
    );
    return res.data;
  },

  async getCommandStatus(commandId: string): Promise<CancellationCommand> {
    const res = await apiClient.get(`/bookings/commands/${commandId}`);
    return normalizeCommand(res.data);
  },
};
