import { apiClient } from './client';

export interface DepositPolicy { enabled: boolean; currency: 'VND'; perGuestVnd: number; ttlMinutes: number }
export interface Deposit {
  bookingId: string; currency: 'VND'; partySize: number; perGuestVnd: number; amountVnd: number;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED'; resolution: 'NONE' | 'REVIEW_REQUIRED' | 'REFUND_REQUIRED';
  transferContent: string; expiresAt: string; paidAt: string | null; version: number;
  bankName: string; accountNumber: string; accountName: string; qrDataUrl: string | null;
  transferReady?: boolean;
}
export const paymentApi = {
  policy: async () => (await apiClient.get<DepositPolicy>('/payments/policy')).data,
  deposit: async (id: string) => (await apiClient.get<Deposit>(`/payments/bookings/${id}/deposit`)).data,
};

export const formatVnd = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
